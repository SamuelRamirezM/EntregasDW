// Menú desplegable para pantallas pequeñas.

export function initNavigation() {
    const toggle = document.getElementById('nav-toggle');
    const list = document.getElementById('site-nav-list');

    function setOpen(isOpen) {
        toggle.setAttribute('aria-expanded', String(isOpen));
        list.classList.toggle('is-open', isOpen);
    }

    toggle.addEventListener('click', () => {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    list.addEventListener('click', (event) => {
        if (event.target.closest('a')) {
            setOpen(false);
        }
    });
}
