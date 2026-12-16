// Fotografías verificadas de cada festival (la API no incluye imágenes).

import { IMAGES_DATA_URL, GENERIC_IMAGE } from '../config.js';

let catalog = { generic: GENERIC_IMAGE, festivals: {} };

export async function loadImageCatalog() {
    try {
        const response = await fetch(IMAGES_DATA_URL);
        if (response.ok) {
            catalog = await response.json();
        }
    } catch (error) {
        console.warn('No se pudo cargar el catálogo de imágenes; se usará la imagen genérica.', error);
    }
}

export function getFestivalImage(festivalId) {
    return catalog.festivals[festivalId] ?? catalog.generic;
}

// Festivales del carrusel de destacados (marcados con "featured" en el JSON).
export function isFeatured(festivalId) {
    return Boolean(catalog.festivals[festivalId]?.featured);
}
