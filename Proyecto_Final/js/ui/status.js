// Estados del catálogo: cargando, error y sin resultados.

const states = {
    loading: document.getElementById('loading-state'),
    error: document.getElementById('error-state'),
    empty: document.getElementById('empty-state')
};
const errorMessage = document.getElementById('error-message');
const summary = document.getElementById('results-summary');

export function showStatus(name, message) {
    Object.entries(states).forEach(([key, element]) => {
        element.hidden = key !== name;
    });

    if (name === 'error' && message) {
        errorMessage.textContent = message;
    }
}

export function hideStatus() {
    showStatus(null);
}

export function updateSummary(text) {
    summary.textContent = text;
}
