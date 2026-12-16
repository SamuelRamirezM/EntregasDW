// Configuración general de la aplicación.

export const API_BASE_URL = 'https://api-colombia.com/api/v1';
export const FESTIVALS_URL = `${API_BASE_URL}/TraditionalFairAndFestival`;
export const CITIES_URL = `${API_BASE_URL}/City`;

export const PAGE_SIZE = 12;

export const IMAGES_DATA_URL = 'assets/data/festival-images.json';
export const GENERIC_IMAGE = {
    path: 'assets/images/festivals/generic-festival.svg',
    isGeneric: true
};

export const CAROUSEL_INTERVAL_MS = 6000;

export const MONTHS = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];
