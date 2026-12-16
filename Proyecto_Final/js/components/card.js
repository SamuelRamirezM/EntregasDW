// Construye una tarjeta de festival a partir de #festival-card-template.

import { getFestivalImage, getImageKind, getImageAlt, IMAGE_KINDS } from '../services/images.js';
import { cleanText, getNextCelebration } from '../utils/festivals.js';

const template = document.getElementById('festival-card-template');

// Texto del año estimado. Con withLabel = false devuelve solo el año (para el detalle).
export function formatNextCelebration(month, withLabel = true) {
    const next = getNextCelebration(month);

    if (!next) {
        return 'Fecha no disponible';
    }

    if (next.isThisMonth) {
        return withLabel ? `Este mes · ${next.year}` : `${next.year} (este mes)`;
    }

    return withLabel ? `Próxima: ${next.year}` : String(next.year);
}

export function createFestivalCard(festival) {
    const card = template.content.firstElementChild.cloneNode(true);
    const name = cleanText(festival.name);
    const image = getFestivalImage(festival.id);

    card.dataset.festivalId = festival.id;
    card.querySelector('.festival-card__title').textContent = name;
    card.querySelector('.festival-card__city').textContent = cleanText(festival.city?.name) || 'Ubicación no disponible';

    const img = card.querySelector('.festival-card__image');
    img.src = image.path;
    img.alt = getImageAlt(image, name);
    const kind = getImageKind(image);
    const badge = card.querySelector('.festival-card__badge');
    badge.textContent = IMAGE_KINDS[kind].badge;
    badge.classList.add(`festival-card__badge--${kind}`);
    badge.hidden = false;

    card.querySelector('.festival-card__description').textContent =
        cleanText(festival.description) || 'Sin descripción disponible.';
    card.querySelector('.festival-card__month').textContent = cleanText(festival.month);
    const next = getNextCelebration(festival.month);
    card.querySelector('.festival-card__year').textContent = next ? `${formatNextCelebration(festival.month)} (estimado)` : 'Año no disponible';

    card.querySelector('.festival-card__button').setAttribute('aria-label', `Ver detalles de ${name}`);

    return card;
}

export function renderCards(container, festivals) {
    const fragment = document.createDocumentFragment();
    festivals.forEach((festival) => fragment.append(createFestivalCard(festival)));
    container.replaceChildren(fragment);
}
