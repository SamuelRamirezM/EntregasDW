// Punto de entrada: conecta la API, los componentes y los eventos de la interfaz.

import { PAGE_SIZE } from './config.js';
import { fetchFestivalPage, searchFestivals, fetchAllFestivals } from './services/api.js';
import { loadImageCatalog, hasVerifiedPhoto } from './services/images.js';
import { filterFestivals, getUniqueCities, paginate } from './utils/festivals.js';
import { renderCards } from './components/card.js';
import { renderPagination, hidePagination, onPageChange } from './components/pagination.js';
import { renderCarousel, initCarousel } from './components/carousel.js';
import { openDetail, initDetail } from './components/detail.js';
import { showStatus, hideStatus, updateSummary } from './ui/status.js';
import { initNavigation } from './ui/navigation.js';

const grid = document.getElementById('festival-grid');
const form = document.getElementById('catalog-filters');
const searchInput = document.getElementById('search-input');
const monthFilter = document.getElementById('month-filter');
const cityFilter = document.getElementById('city-filter');
const retryButton = document.getElementById('retry-button');
const carouselTrack = document.getElementById('carousel-track');
const catalogSection = document.getElementById('catalogo');

const state = {
    page: 1,
    totalPages: 1,
    filters: { keyword: '', month: '', cityId: '' },
    filteredResults: null // resultados de búsqueda/filtros ya descargados
};

// Festivales mostrados en pantalla, para abrir su detalle por id.
const visibleFestivals = new Map();
let requestCounter = 0;

function hasActiveFilters() {
    const { keyword, month, cityId } = state.filters;
    return Boolean(keyword || month || cityId);
}

function rememberFestivals(festivals) {
    festivals.forEach((festival) => visibleFestivals.set(String(festival.id), festival));
}

// Sin filtros: paginación real del servidor (pagedList).
async function getServerPage(page) {
    const response = await fetchFestivalPage(page, PAGE_SIZE);
    return { items: response.data, totalPages: response.pageCount, totalRecords: response.totalRecords };
}

// Con filtros: se consulta la API (búsqueda o lista completa) y se pagina en el navegador.
async function getFilteredPage(page, filters, requestId) {
    let results = state.filteredResults;
    if (!results) {
        const source = filters.keyword ? await searchFestivals(filters.keyword) : await fetchAllFestivals();
        results = filterFestivals(source, filters);
        if (requestId === requestCounter) state.filteredResults = results;
    }
    return paginate(results, page, PAGE_SIZE);
}

async function loadCatalog() {
    const requestId = ++requestCounter;
    const page = state.page;
    const filters = { ...state.filters };

    hidePagination();
    showStatus('loading');
    grid.setAttribute('aria-busy', 'true');

    try {
        const result = hasActiveFilters() ? await getFilteredPage(page, filters, requestId) : await getServerPage(page);

        // Ignora respuestas antiguas si el usuario ya pidió otra página.
        if (requestId !== requestCounter) {
            return;
        }

        state.totalPages = result.totalPages;
        rememberFestivals(result.items);
        renderCards(grid, result.items);

        if (result.items.length === 0) {
            showStatus('empty');
            hidePagination();
            updateSummary('');
            return;
        }

        hideStatus();
        renderPagination(state.page, state.totalPages);
        updateSummary(`Página ${state.page} de ${state.totalPages} · ${result.totalRecords} ${result.totalRecords === 1 ? "festival" : "festivales"}`);
    } catch (error) {
        if (requestId !== requestCounter) {
            return;
        }
        grid.replaceChildren();
        hidePagination();
        updateSummary('');
        showStatus('error', error.message);
    } finally {
        if (requestId === requestCounter) grid.removeAttribute('aria-busy');
    }
}

function goToPage(target) {
    const page = target === 'prev' ? state.page - 1 : target === 'next' ? state.page + 1 : target;

    if (page < 1 || page > state.totalPages || page === state.page) {
        return;
    }

    state.page = page;
    catalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    loadCatalog();
}

function applyFilters() {
    state.filters = {
        keyword: searchInput.value.trim(),
        month: monthFilter.value,
        cityId: cityFilter.value
    };
    state.filteredResults = null;
    state.page = 1;
    loadCatalog();
}

function fillCityFilter(festivals) {
    const options = getUniqueCities(festivals).map(({ id, name }) => new Option(name, id));
    cityFilter.replaceChildren(cityFilter.options[0], ...options);
}

function updateStats(festivals) {
    document.getElementById('stat-total-festivals').textContent = festivals.length;
    document.getElementById('stat-total-cities').textContent = getUniqueCities(festivals).length;
}

// Carrusel, estadísticas y ciudades usan la lista completa; si falla, el catálogo sigue funcionando.
async function loadOverview() {
    try {
        const festivals = await fetchAllFestivals();
        rememberFestivals(festivals);
        updateStats(festivals);
        fillCityFilter(festivals);
        renderCarousel(festivals.filter((festival) => hasVerifiedPhoto(festival.id)));
    } catch (error) {
        console.warn('No se pudo cargar el resumen de festivales.', error);
        renderCarousel([]);
    }
}

function handleDetailClick(event) {
    const button = event.target.closest('[data-action="open-detail"]');
    if (!button) {
        return;
    }

    const id = button.closest('[data-festival-id]').dataset.festivalId;
    const festival = visibleFestivals.get(id);
    if (festival) {
        openDetail(festival);
    }
}

function initEvents() {
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        applyFilters();
    });

    // El botón Limpiar restablece el formulario; luego se recarga el catálogo.
    form.addEventListener('reset', () => setTimeout(applyFilters));

    monthFilter.addEventListener('change', applyFilters);
    cityFilter.addEventListener('change', applyFilters);

    retryButton.addEventListener('click', () => {
        loadCatalog();
        if (!cityFilter.options[1]) {
            loadOverview();
        }
    });

    grid.addEventListener('click', handleDetailClick);
    carouselTrack.addEventListener('click', handleDetailClick);
    onPageChange(goToPage);
}

async function init() {
    initNavigation();
    initCarousel();
    initDetail();
    initEvents();

    await loadImageCatalog();
    loadCatalog();
    loadOverview();
}

init();
