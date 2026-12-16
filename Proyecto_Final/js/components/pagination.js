// Dibuja los controles de paginación: anterior, números de página y siguiente.

const nav = document.getElementById('pagination');
const list = document.getElementById('pagination-list');
const prevButton = document.getElementById('pagination-prev');
const nextButton = document.getElementById('pagination-next');
const itemTemplate = document.getElementById('pagination-item-template');

// Siempre muestra la primera y la última página, y dos vecinas de la actual.
export function getPageNumbers(currentPage, totalPages) {
    const pages = [];

    for (let page = 1; page <= totalPages; page++) {
        const isEdge = page === 1 || page === totalPages;
        const isNear = Math.abs(page - currentPage) <= 1;

        if (isEdge || isNear) {
            pages.push(page);
        } else if (pages.at(-1) !== '…') {
            pages.push('…');
        }
    }

    return pages;
}

export function renderPagination(currentPage, totalPages) {
    nav.hidden = totalPages <= 1;
    prevButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= totalPages;

    const fragment = document.createDocumentFragment();

    getPageNumbers(currentPage, totalPages).forEach((page) => {
        if (page === '…') {
            const ellipsis = document.createElement('li');
            ellipsis.className = 'pagination__ellipsis';
            ellipsis.setAttribute('aria-hidden', 'true');
            ellipsis.textContent = '…';
            fragment.append(ellipsis);
            return;
        }

        const item = itemTemplate.content.firstElementChild.cloneNode(true);
        const button = item.querySelector('.pagination__page');
        button.textContent = page;
        button.dataset.page = page;
        button.setAttribute('aria-label', `Página ${page}`);

        if (page === currentPage) {
            button.setAttribute('aria-current', 'page');
        }

        fragment.append(item);
    });

    list.replaceChildren(fragment);
}

export function hidePagination() {
    nav.hidden = true;
}

// Avisa a main.js qué página se eligió.
export function onPageChange(callback) {
    prevButton.addEventListener('click', () => callback('prev'));
    nextButton.addEventListener('click', () => callback('next'));
    list.addEventListener('click', (event) => {
        const button = event.target.closest('[data-page]');
        if (button) {
            callback(Number(button.dataset.page));
        }
    });
}
