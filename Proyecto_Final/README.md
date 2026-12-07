# Fiestas de Colombia: catálogo de fiestas y festivales

Proyecto final de Desarrollo Web 1. Catálogo de fiestas y festivales tradicionales de Colombia que consume la API pública de API Colombia mediante `fetch()` con `async`/`await`.

## Estructura del proyecto

```
Proyecto_Final/
├── index.html                       Estructura HTML (sin tarjetas escritas a mano)
├── css/styles.css                   Pendiente: estilos (CSS o Tailwind)
├── js/main.js                       Pendiente: lógica en JavaScript Vanilla (módulo ES)
└── assets/
    ├── data/festival-images.json    Relación id del festival → fotografía, fuente, autor y licencia
    └── images/festivals/            Fotografías optimizadas e imagen genérica
```

`index.html` ya enlaza `css/styles.css` y `js/main.js` (`type="module"`), que aún no existen.

## Ejecución

Abrir `index.html` con un servidor local (por ejemplo, la extensión Live Server de VS Code). Los módulos ES y la lectura de `festival-images.json` con `fetch()` no funcionan si se abre el archivo con doble clic (`file://`).

## API utilizada

Base: `https://api-colombia.com/api/v1`

| Endpoint | Uso |
| --- | --- |
| `GET /TraditionalFairAndFestival` | Lista completa (160 registros) |
| `GET /TraditionalFairAndFestival/pagedList?Page=1&PageSize=12` | Paginación del servidor. Devuelve `page`, `pageSize`, `totalRecords`, `pageCount` y `data` |
| `GET /TraditionalFairAndFestival/search/{keyword}` | Búsqueda por palabra clave |
| `GET /TraditionalFairAndFestival/{id}` | Detalle de un festival |
| `GET /City/{id}` | Ciudad con su `department.name` |

Campos de cada festival: `id`, `name`, `description`, `month`, `cityId`, `city` (`name`, `departmentId`, ...). En la lista, `city.department` llega en `null`. El nombre del departamento se obtiene con `/City/{id}` o `/Department/{id}`.

### Limitaciones frente al enunciado

- **Sin imagen.** La API no entrega fotografías. Por eso se agregó `assets/data/festival-images.json` con fotografías libres de Wikimedia Commons. Los festivales sin una fotografía verificada usan `generic-festival.svg`, rotulada como «Imagen genérica».
- **Sin año de publicación.** La API solo trae el **mes** de celebración (`month`). Las tarjetas muestran el mes y no se inventa un año.
- `month` puede llegar con espacios al final (`"Diciembre "`) y algunos `name` también: hay que aplicar `trim()` antes de filtrar o comparar.
- La búsqueda y la paginación del servidor no se pueden combinar con los filtros de mes y ciudad. Para filtrar, conviene descargar la lista completa (160 registros) y paginar en el cliente.
- Hay registros que parecen duplicados (por ejemplo, ids 85 y 91, «Festival de la Migración Pacífico», en ciudades distintas).

## Guía de integración (HTML → CSS / JS)

| Selector | Elemento | Uso previsto |
| --- | --- | --- |
| `#nav-toggle`, `#site-nav-list` | Menú | Abrir y cerrar el menú en móvil (`aria-expanded`) |
| `#stat-total-festivals`, `#stat-total-cities` | Cifras del hero | Rellenar con totales calculados |
| `#carousel-track` | `<ul>` del carrusel | Insertar copias de `#carousel-slide-template` |
| `#carousel-prev`, `#carousel-next`, `#carousel-indicators` | Controles | Mover el carrusel; indicadores desde `#carousel-indicator-template` |
| `#catalog-filters` | `<form role="search">` | Escuchar `submit` y `reset` |
| `#search-input`, `#month-filter`, `#city-filter` | Campos | `#city-filter` se llena con las ciudades de la API |
| `#results-summary` | Texto | Ej.: «Mostrando 12 de 160 festivales» |
| `#loading-state`, `#error-state`, `#empty-state` | Estados | Mostrar u ocultar con el atributo `hidden` |
| `#error-message`, `#retry-button` | Error | Mensaje y reintento |
| `#festival-grid` | `<ul>` de tarjetas | Insertar copias de `#festival-card-template` |
| `#pagination-prev`, `#pagination-next`, `#pagination-list` | Paginación | Números desde `#pagination-item-template` (`data-page`, `aria-current="page"`) |
| `#festival-detail` | `<dialog>` | `showModal()` / `close()` con `#detail-close` |
| `#detail-title`, `#detail-image`, `#detail-credit`, `#detail-month`, `#detail-city`, `#detail-department`, `#detail-description` | Detalle | Contenido del festival seleccionado |

Dentro de las plantillas:

- `data-festival-id` en `.festival-card` y `.carousel__slide`: guardar el `id` de la API.
- `data-action="open-detail"` en los botones: permite delegar el evento `click` en `#festival-grid` y `#carousel-track`.
- Clases de la tarjeta: `.festival-card__image`, `__title`, `__month`, `__city`.
- El `alt` de cada imagen debe asignarse desde JavaScript (por ejemplo, `alt` = nombre del festival). Si se usa la imagen genérica, el `alt` debe decirlo.

Las clases siguen la convención BEM (`bloque__elemento--modificador`) y sirven tanto para CSS propio como para añadir utilidades de Tailwind.

## Fotografías

`assets/data/festival-images.json` tiene esta forma:

```json
{
  "generic": { "path": "assets/images/festivals/generic-festival.svg", "isGeneric": true, ... },
  "festivals": {
    "18": { "path": "...", "isGeneric": false, "title": "...", "author": "...", "license": "...", "licenseUrl": "...", "source": "..." }
  }
}
```

Si un `id` no aparece en `festivals`, se usa `generic`. Las licencias CC BY y CC BY-SA exigen mostrar autor y licencia (por ejemplo, en `#detail-credit`).
