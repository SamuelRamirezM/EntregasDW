// Ventana modal con el detalle de un festival.

import { fetchCity } from '../services/api.js';
import { getFestivalImage, getImageKind, getImageAlt } from '../services/images.js';
import { cleanText } from '../utils/festivals.js';
import { formatNextCelebration } from './card.js';

const dialog = document.getElementById('festival-detail');
const closeButton = document.getElementById('detail-close');

const fields = {
    title: document.getElementById('detail-title'),
    image: document.getElementById('detail-image'),
    credit: document.getElementById('detail-credit'),
    month: document.getElementById('detail-month'),
    next: document.getElementById('detail-next'),
    city: document.getElementById('detail-city'),
    department: document.getElementById('detail-department'),
    description: document.getElementById('detail-description')
};

function createLink(text, href) {
    const link = document.createElement('a');
    link.textContent = text;
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
}

function renderCredit(image) {
    const kind = getImageKind(image);
    if (kind === 'generic') {
        fields.credit.textContent = 'Imagen genérica: no hay una fotografía verificada de este festival.';
        return;
    }

    const license = image.licenseUrl ? createLink(image.license, image.licenseUrl) : image.license;
    const intro = kind === 'representative'
        ? `Foto representativa, no es del festival: ${image.representative}. `
        : '';
    fields.credit.replaceChildren(
        `${intro}Foto: ${image.author} · `,
        license,
        ' · ',
        createLink(image.sourceName ?? 'Wikimedia Commons', image.source)
    );
}

let detailRequestId = 0;

async function renderDepartment(cityId) {
    const requestId = ++detailRequestId;
    fields.department.textContent = 'Cargando...';

    try {
        const city = await fetchCity(cityId);
        if (requestId === detailRequestId) fields.department.textContent = cleanText(city.department?.name) || 'No disponible';
    } catch (error) {
        if (requestId === detailRequestId) fields.department.textContent = 'No disponible';
    }
}

export function openDetail(festival) {
    const name = cleanText(festival.name);
    const image = getFestivalImage(festival.id);

    fields.title.textContent = name;
    fields.image.src = image.path;
    fields.image.alt = getImageAlt(image, name);
    renderCredit(image);

    fields.month.textContent = cleanText(festival.month);
    fields.next.textContent = formatNextCelebration(festival.month, false);
    fields.city.textContent = cleanText(festival.city?.name) || 'No disponible';
    fields.description.textContent = cleanText(festival.description) || 'Sin descripción disponible.';

    dialog.showModal();
    renderDepartment(festival.cityId);
}

export function initDetail() {
    closeButton.addEventListener('click', () => dialog.close());

    // Cierra al hacer clic fuera del contenido.
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}
