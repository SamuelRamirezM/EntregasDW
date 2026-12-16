// Consumo de la API REST de API Colombia mediante fetch() con async/await.

import { FESTIVALS_URL, CITIES_URL } from '../config.js';

async function getJson(url) {
    let response;

    try {
        response = await fetch(url, { method: 'GET' });
    } catch (error) {
        throw new Error('No hay conexión con la API. Revisa tu conexión a internet.');
    }

    if (!response.ok) {
        throw new Error(`La API respondió con el código ${response.status}.`);
    }

    return response.json();
}

// Paginación del servidor: devuelve { page, pageSize, totalRecords, pageCount, data }.
export function fetchFestivalPage(page, pageSize) {
    const params = new URLSearchParams({ Page: page, PageSize: pageSize });
    return getJson(`${FESTIVALS_URL}/pagedList?${params}`);
}

// Búsqueda por palabra clave (nombre, descripción o ciudad).
export function searchFestivals(keyword) {
    return getJson(`${FESTIVALS_URL}/search/${encodeURIComponent(keyword)}`);
}

// Lista completa: se pide una sola vez y se reutiliza (filtros, carrusel y estadísticas).
let allFestivalsRequest = null;

export function fetchAllFestivals() {
    if (!allFestivalsRequest) {
        allFestivalsRequest = getJson(FESTIVALS_URL).catch((error) => {
            allFestivalsRequest = null;
            throw error;
        });
    }
    return allFestivalsRequest;
}

// Ciudad con su departamento (la lista de festivales trae department en null).
export function fetchCity(cityId) {
    return getJson(`${CITIES_URL}/${cityId}`);
}
