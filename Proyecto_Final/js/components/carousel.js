// Carrusel de festivales destacados (solo los que tienen fotografía verificada).

import { CAROUSEL_INTERVAL_MS } from '../config.js';
import { getFestivalImage } from '../services/images.js';
import { cleanText } from '../utils/festivals.js';

const carousel = document.getElementById('featured-carousel');
const track = document.getElementById('carousel-track');
const indicators = document.getElementById('carousel-indicators');
const prevButton = document.getElementById('carousel-prev');
const nextButton = document.getElementById('carousel-next');
const slideTemplate = document.getElementById('carousel-slide-template');
const indicatorTemplate = document.getElementById('carousel-indicator-template');

let currentIndex = 0;
let totalSlides = 0;
let timerId = null;

function createSlide(festival, position, total) {
    const slide = slideTemplate.content.firstElementChild.cloneNode(true);
    const name = cleanText(festival.name);
    const image = getFestivalImage(festival.id);

    slide.dataset.festivalId = festival.id;
    slide.setAttribute('aria-label', `${position} de ${total}`);

    const img = slide.querySelector('.carousel__image');
    img.src = image.path;
    img.alt = `Fotografía de ${name}`;

    slide.querySelector('.carousel__title').textContent = name;
    slide.querySelector('.carousel__meta').textContent =
        `${cleanText(festival.city?.name)} · ${cleanText(festival.month)}`;
    slide.querySelector('.carousel__detail-button').setAttribute('aria-label', `Ver detalles de ${name}`);

    return slide;
}

function goTo(index) {
    if (totalSlides === 0) {
        currentIndex = 0;
        track.style.transform = '';
        return;
    }
    currentIndex = (index + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    [...track.children].forEach((slide, i) => {
        slide.setAttribute('aria-hidden', String(i !== currentIndex));
        slide.querySelector('button').tabIndex = i === currentIndex ? 0 : -1;
    });

    [...indicators.children].forEach((dot, i) => {
        dot.setAttribute('aria-current', String(i === currentIndex));
    });
}

function startAutoplay() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || totalSlides < 2) {
        return;
    }
    stopAutoplay();
    timerId = setInterval(() => goTo(currentIndex + 1), CAROUSEL_INTERVAL_MS);
}

function stopAutoplay() {
    clearInterval(timerId);
}

export function renderCarousel(festivals) {
    stopAutoplay();
    totalSlides = festivals.length;
    carousel.hidden = totalSlides === 0;

    track.replaceChildren(...festivals.map((festival, i) => createSlide(festival, i + 1, totalSlides)));

    indicators.replaceChildren(...festivals.map((festival, i) => {
        const dot = indicatorTemplate.content.firstElementChild.cloneNode(true);
        dot.dataset.slide = i;
        dot.setAttribute('aria-label', `Ir a ${cleanText(festival.name)}`);
        return dot;
    }));

    goTo(0);
    startAutoplay();
}

export function initCarousel() {
    prevButton.addEventListener('click', () => goTo(currentIndex - 1));
    nextButton.addEventListener('click', () => goTo(currentIndex + 1));
    indicators.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-slide]');
        if (dot) {
            goTo(Number(dot.dataset.slide));
        }
    });

    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);
    carousel.addEventListener('focusin', stopAutoplay);
    carousel.addEventListener('focusout', startAutoplay);
}
