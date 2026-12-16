// Funciones puras para preparar los datos de los festivales.

import { MONTHS } from '../config.js';

// La API devuelve textos con espacios sobrantes, por ejemplo "Diciembre ".
export function cleanText(text) {
    return (text ?? '').trim();
}

// Calcula el año de la próxima celebración a partir del mes y la fecha actual.
// Es una estimación: la API solo indica el mes, no fechas oficiales.
export function getNextCelebration(monthName, today = new Date()) {
    const monthIndex = MONTHS.indexOf(cleanText(monthName));

    if (monthIndex === -1) {
        return null;
    }

    const currentMonth = today.getMonth();
    const year = monthIndex < currentMonth ? today.getFullYear() + 1 : today.getFullYear();

    return { year, isThisMonth: monthIndex === currentMonth };
}

export function filterFestivals(festivals, { month, cityId }) {
    return festivals.filter((festival) => {
        const matchesMonth = !month || cleanText(festival.month) === month;
        const matchesCity = !cityId || String(festival.cityId) === cityId;
        return matchesMonth && matchesCity;
    });
}

export function getUniqueCities(festivals) {
    const cities = new Map();

    festivals.forEach((festival) => {
        if (festival.city) {
            cities.set(festival.cityId, cleanText(festival.city.name));
        }
    });

    return [...cities.entries()]
        .map(([id, name]) => ({ id, name }))
        .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

// Paginación en el navegador para los resultados filtrados.
export function paginate(items, page, pageSize) {
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const start = (page - 1) * pageSize;

    return {
        items: items.slice(start, start + pageSize),
        totalPages,
        totalRecords: items.length
    };
}
