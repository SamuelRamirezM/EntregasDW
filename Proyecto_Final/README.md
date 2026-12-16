# Colombia Fest: catálogo de fiestas y festivales de Colombia

Proyecto final de Desarrollo Web 1 (Universidad Nacional de Colombia, 2026-02).

**Colombia Fest** es una aplicación web para descubrir fiestas, ferias y festivales tradicionales de Colombia. La información se obtiene en tiempo real de la API REST pública [API Colombia](https://api-colombia.com/) con `fetch()`, `async` y `await`. Las tarjetas se construyen dinámicamente con JavaScript Vanilla.

**Integrantes:** Jaime Luis Osorio Gómez y Samuel Ramírez Muñoz.

## Funcionalidades

- Catálogo de festivales (160 registros observados al 16/12/2026; el total puede cambiar) en tarjetas generadas con JavaScript (imagen, título, ciudad, mes, año estimado, descripción y botón de detalles).
- **Paginación real del servidor** con anterior, siguiente, números de página, primera y última.
- Buscador por palabra clave (usa el endpoint de búsqueda de la API).
- Filtros por mes y por ciudad, combinables con la búsqueda.
- Carrusel con 19 festivales destacados (marcados con `"featured": true` en `festival-images.json`).
- Ventana de detalle con fotografía, créditos, mes, ciudad, departamento y descripción.
- Estados de carga, error con botón «Reintentar» y «sin resultados».
- Diseño responsive (escritorio, tableta y móvil) con menú desplegable.

## Tecnologías

- HTML5 semántico.
- CSS3 (`css/styles.css`), tipografía Plus Jakarta Sans (Google Fonts). El estilo visual (paleta ámbar y pizarra, portada con degradado, filtros en píldora y mes sobre la foto) se adaptó de la propuesta de Samuel Ramírez en la rama `prueba-interfaz`.
- JavaScript Vanilla con módulos ES (`import`/`export`).
- Tailwind CSS v4 (`src/output.css`), configurado por el equipo; hoy aporta el reset base de estilos.

No se usan frameworks (React, Vue, Angular), backend ni base de datos.

## Estructura del proyecto

```
Proyecto_Final/
├── index.html                      Estructura de la página y plantillas <template>
├── css/
│   └── styles.css                  Identidad visual y diseño responsive
├── src/
│   ├── input.css                   Entrada de Tailwind
│   └── output.css                  CSS compilado por Tailwind (reset base)
├── js/
│   ├── main.js                     Punto de entrada: estado, eventos y orquestación
│   ├── config.js                   URLs de la API, tamaño de página, meses
│   ├── services/
│   │   ├── api.js                  Peticiones GET a la API (fetch + async/await + try/catch)
│   │   └── images.js               Fotografías verificadas por festival
│   ├── utils/
│   │   └── festivals.js            Funciones puras: limpiar texto, año estimado, filtros, paginar
│   ├── components/
│   │   ├── card.js                 Construye las tarjetas desde #festival-card-template
│   │   ├── pagination.js           Controles de paginación
│   │   ├── carousel.js             Carrusel de destacados
│   │   └── detail.js               Ventana de detalle (<dialog>)
│   └── ui/
│       ├── status.js               Estados de carga, error y sin resultados
│       └── navigation.js           Menú móvil
├── assets/
│   ├── data/festival-images.json   Id del festival → fotografía, autor, licencia y fuente
│   └── images/festivals/           Fotografías optimizadas e imagen genérica
├── tests/logic.test.js              Pruebas automatizadas de lógica y peticiones
├── package.json                    Dependencias de desarrollo (Tailwind)
└── README.md
```

## Cómo ejecutarlo

Los módulos de JavaScript necesitan un servidor local; no funcionan abriendo `index.html` con doble clic (`file://`).

**Opción 1: Live Server (VS Code).** Abrir la carpeta `Proyecto_Final` y pulsar «Go Live».

**Opción 2: Python.** Desde la carpeta `Proyecto_Final`:

```bash
python -m http.server 5500
```

Luego abrir <http://localhost:5500>.

Se necesita conexión a internet para consultar la API. El CSS compilado se incluye en el proyecto, por lo que no es necesario instalar Node.js ni dependencias para ejecutarlo. Si el puerto 5500 está ocupado, elige otro puerto (por ejemplo, 5501).

**Tailwind (opcional).** Solo si se agregan clases de Tailwind al HTML hay que recompilar `src/output.css`:

```bash
npm install
npm run dev
```

## API utilizada

Base: `https://api-colombia.com/api/v1`

| Endpoint | Uso en la aplicación |
| --- | --- |
| `GET /TraditionalFairAndFestival/pagedList?Page={n}&PageSize=12` | Catálogo paginado (sin filtros) |
| `GET /TraditionalFairAndFestival/search/{palabra}` | Buscador |
| `GET /TraditionalFairAndFestival` | Lista completa: filtros por mes y ciudad, carrusel, lista de ciudades y estadísticas |
| `GET /City/{id}` | Departamento del festival en la ventana de detalle |

Cada festival trae `id`, `name`, `description`, `month`, `cityId` y `city`.

## Funcionamiento de la paginación

- **Sin búsqueda ni filtros:** la paginación la hace el **servidor**. Cada clic pide `pagedList?Page={n}&PageSize=12` y la API responde con los 12 festivales de esa página, más `pageCount` y `totalRecords` (14 páginas y 160 registros observados el 16/12/2026).
- **Con búsqueda o filtros:** la API no permite combinar `pagedList` con filtros. Por eso se consultan los resultados (búsqueda o lista completa), se filtran por mes y ciudad, y se dividen en páginas de 12 en el navegador (`paginate()` en `utils/festivals.js`).
- Los controles muestran siempre la primera y la última página, la actual y sus vecinas; «Anterior» y «Siguiente» se desactivan en los extremos.

## Limitaciones de los datos y adaptaciones

| Requisito | Limitación de la API | Adaptación |
| --- | --- | --- |
| Imagen en cada tarjeta | La API no incluye fotografías | 31 de los 160 festivales tienen una fotografía real del festival con créditos registrados (`assets/data/festival-images.json`), de Wikimedia Commons o Flickr. Solo se usa una foto cuando su título, descripción, categorías o etiquetas la vinculan con ese festival. Otros 20 muestran una fotografía cultural representativa (por ejemplo, la danza, el instrumento o la artesanía que celebran), rotulada «Foto representativa» porque no es del festival. Los 109 restantes muestran la imagen genérica ilustrada, rotulada «Imagen genérica». Las fotos del festival llevan la etiqueta «Foto del festival». |
| Año de publicación | La API solo indica el **mes** de celebración | Se muestra el **año estimado de la próxima celebración**, calculado con el mes y la fecha actual: si el mes ya pasó, es el año siguiente. Se indica como «(estimado)»; no es una fecha oficial. |
| Textos limpios | Algunos campos traen espacios sobrantes (`"Diciembre "`) | Se limpian con `trim()` antes de mostrar o filtrar. |
| Departamento | En la lista, `city.department` llega en `null` | Se consulta `/City/{id}` al abrir el detalle. |

El año estimado no es un año de publicación ni un dato oficial de la siguiente edición. Se conserva sin cambios el contenido descriptivo y la ubicación que proporciona API Colombia, incluso cuando la fuente puede contener inconsistencias. El enunciado exige imagen, título y año de publicación: la imagen genérica y el año estimado son adaptaciones, no un cumplimiento literal del requisito.

## Créditos de las imágenes

- **Fotografías de festivales:** Wikimedia Commons (24) y Flickr (7). El autor, la licencia y el enlace de cada una están en `assets/data/festival-images.json` y se muestran en la ventana de detalle de cada festival. Las licencias son CC0, dominio público, CC BY y CC BY-SA, y cuatro fotos de Flickr tienen licencia no comercial (CC BY-NC o CC BY-NC-SA), compatible con este proyecto académico sin fines de lucro; si el proyecto se usara comercialmente, habría que reemplazarlas. No se usan licencias ND. Las fotos se redujeron a 800 px de ancho como máximo.
- **Fotografías representativas:** no son del festival, sino de la tradición que celebra. La aplicación las rotula «Foto representativa» y su ventana de detalle indica qué muestran, junto con el autor, la licencia y la fuente. También se listan aquí:

| Id | Festival | Qué muestra | Autor | Licencia | Fuente |
| --- | --- | --- | --- | --- | --- |
| 7 | Festival Nacional del Caimán Cienaguero | Danza del Caimán Cienaguero en el Carnaval de Barranquilla | Aquos | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Caim%C3%A1n_Cienaguero_2.jpg |
| 9 | Fiesta de la Palma de Cera | Palmas de cera (Ceroxylon quindiuense) en el valle de Cocora, Salento | Diegotorquemada | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Ceroxylon_quindiuense_cocora.jpg |
| 17 | Festival de Verano Travesía Río Ariari | Río Ariari en Granada, Meta | Amujohca | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Granada_Colombia,_r%C3%ADo_Ariari.jpg |
| 23 | Sirenato de la Cumbia | Niños bailando cumbia en San Pelayo, Córdoba | Luis Pérez | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Bailando_Cumbia.jpg |
| 50 | Expo Ejecafé | Cultivo de café en Salamina, Caldas | Samacar | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Cafe_niguatero.JPG |
| 51 | Festival del Porro | Banda de porro en el Festival del Porro de San Pelayo, Córdoba | Lombana | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Banda_14_de_Septiembre.jpg |
| 60 | Encuentro Mundial de Músicas de Acordeón | Acordeonero Alex Reales, Rey del Festival Vallenato | Alex Reales | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Alex_Reales_-_Rey_Festival_Vallenato.jpg |
| 70 | Festival Nacional e Internacional del Dividivi | Tejedoras wayuu en el Camellón de Riohacha | Miller Sierra | Public domain | https://commons.wikimedia.org/wiki/File:CAMELLON_Y_MOCHILAS.JPG |
| 73 | Festival del Café y de la Mochila Arhuaca | Indígenas arhuacos con mochilas tradicionales | AteneaSGP | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Mochilas_arhuacas.jpg |
| 85 | Festival de la migracion pacifico | Ballena jorobada en el Pacífico colombiano | Jusezam | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Ballena_(169385131).jpeg |
| 86 | Festival del bambuco patiano | Violín del Patía, Cauca | Anfecaro | CC0 | https://commons.wikimedia.org/wiki/File:Violin_de_Pat%C3%ADa.jpg |
| 90 | Festival Nacional de la Cumbia | Bailadoras de cumbia en San Pelayo, Córdoba | Luis Pérez | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Bailadoras_de_Cumbia.jpg |
| 91 | Festival de la Migración Pacífico | Ballena jorobada en el Pacífico colombiano | Nathaly 1106 | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Ballena_jorobada_(Megaptera_novaeangliae).jpg |
| 95 | Festival Nacional de la Guabina y el Tiple | Cuatro generaciones de guabineros de Vélez, Santander | EsleyZollane | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Cuatro_generaciones_de_Guabineros.jpg |
| 105 | Festival de Aves del Tolima | Pato andino (Anas andium) fotografiado en Murillo, Tolima | Félix Uribe from Rionegro, Antioquia, Colombia | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Anas_andium_Garceta_barcina_Andean_Teal_(6545641749).jpg |
| 108 | Festival Nacional de Bullerengue | Bullerengue, tradición afrocaribeña | Jessica Cardona Bijalba | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Bullerengue.jpg |
| 120 | Fiesta de los Zócalos, el Turismo y el Embalse | Zócalos típicos de las fachadas de Guatapé | Alejandro Rojas (SajoR) | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Z%C3%B3calos_de_Guatap%C3%A9_3.jpg |
| 123 | Festival del Río Grande de la Magdalena | Barrancabermeja vista desde el río Magdalena | The original uploader was Mennonot at English Wikipedia. | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Barrancafromriver.jpg |
| 144 | Feria y Reinado Nacional del Sombrero Vueltiao | Sombrero vueltiao, artesanía zenú | lastquest | CC BY-SA 2.0 | https://www.flickr.com/photos/7631229@N02/2822905382 |
| 154 | Festival de Velas y Faroles | Día de las Velitas en Colombia | EEIM | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:D%C3%ADa_de_las_Velitas_Col.JPG |

- **Candidatas pendientes de autorización:** fotografías del festival en medios o sitios oficiales sin licencia libre; no se publican. Están en `FOTOS_PENDIENTES.md`.
- **Imagen genérica** (`generic-festival.svg`): creada para este proyecto.
- **Imagen de portada:** Feria de las Flores; Mariaalejandragallego, CC0. [Fuente](https://commons.wikimedia.org/wiki/File:Cuando_pasa_un_silletero,_es_medellin_el_que_pasa.jpg). La imagen también figura en el catálogo de créditos.
- **Imágenes aportadas por el equipo** (`hero.jpeg`, `hero1.jpeg`, `hero2.jpeg`): se conservan en el repositorio, pero la aplicación ya no las usa y no se incluyen en el ZIP de entrega porque su fuente y licencia no están confirmadas.

## Pruebas automatizadas (opcional)

Con Node.js instalado, ejecuta `npm test` desde la carpeta del proyecto. Las pruebas cubren normalización, año estimado, paginación, filtros, URL/GET con respuestas simuladas y rutas de las fotografías. No sustituyen la prueba en navegador con conexión a la API.
