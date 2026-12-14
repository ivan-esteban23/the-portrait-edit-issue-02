# Mejoras de diseño — revisión 2026-12-13

Rama: `mejoras-diseno` (desde `main` @ `ae1997b`). Solo investigación y propuesta:
**no se ha cambiado código, CSS ni contenido.**

## Alcance y método

1. **Lectura previa.** `src/pages/`, `src/components/` (incl. `reader/`, `ui/`), los
   cinco CSS (`styles.css` 5.734 líneas, `publication.css` 1.633, `editorial.css`
   1.185, `discovery.css` 863, `library.css` 524) y los informes
   `PHASE1_TYPOGRAPHY_REVIEW.md`, `PHASE2_HIERARCHY_REVIEW.md`,
   `PHASE3_MOTION_FEEDBACK_REVIEW.md`, `PHASE4_RESPONSIVE_REVIEW.md` y
   `RESPONSIVE_QA.md`.
2. **Navegador.** Playwright 1.64 + Chromium headless (Linux) contra el servidor de
   desarrollo `http://localhost:3000/the-portrait-edit-issue-02/`.
   - Páginas: home `/`, lector `/issues/the-prompt-issue/pages/12`, archivo
     `/prompts`, estudio `/prompts/issue-02-study-001`, about `/about`.
   - Escritorio 1440×900 y móvil 390×844 (táctil, DPR 2), tema claro y oscuro:
     20 combinaciones, captura de viewport y de página completa.
   - Mediciones automáticas por página: overflow horizontal, textos visibles por
     debajo de 12 px, objetivos táctiles por debajo de 44 px, imágenes sin `alt` o sin
     dimensiones, errores de consola y peticiones fallidas.
3. **Evaluación** por áreas (abajo) y **lista priorizada** al final.

### Qué ya estaba revisado (no se repite)

- Fase 1: escala tipográfica y tokens `--space-*`, `--type-*`; subió metadatos de 8–11
  px a 12 px en *algunos* roles.
- Fase 2: orden jerárquico en home, overview y estudio.
- Fase 3: movimiento, `prefers-reduced-motion` y feedback de copiado.
- Fase 4: sin overflow en 320–1440 px; Studio en horizontal corto.
- Deuda abierta conocida: **397 fallos de contraste suplementarios** en la barra del
  lector en tema claro (`--muted` sobre superficie translúcida, 4,39:1 frente a 4,5:1).

### Limitaciones

- Servidor **de desarrollo**. En DEV `responsiveImageProps()` no emite
  `srcset`/`sizes`, y los módulos van sin empaquetar (~230 peticiones, ~8 MB por
  página). Las cifras de peso y de carga **no** representan producción. FCP medido en
  DEV: 0,3–0,6 s (1,1 s en frío).
- Solo Chromium en Linux, viewports emulados. Sin Safari/iOS ni dispositivos físicos.
- En las capturas de página completa, las imágenes `loading="lazy"` fuera de pantalla
  salen vacías. Es un artefacto de la captura, pero deja ver que **no hay placeholder**
  (ver I-2).

## Capturas

Viewport inicial salvo indicación. WebP comprimido, 260 KB en total.

| Página | Escritorio | Móvil |
| --- | --- | --- |
| Home | [claro](screenshots/home-desktop-light.webp) · [página completa](screenshots/home-desktop-light-full.webp) | [oscuro](screenshots/home-mobile-dark.webp) |
| Archivo | [oscuro](screenshots/archive-desktop-dark.webp) | [claro](screenshots/archive-mobile-light.webp) |
| Estudio | [claro](screenshots/study-desktop-light.webp) | [oscuro](screenshots/study-mobile-dark.webp) |
| Lector | [oscuro](screenshots/reader-desktop-dark.webp) | [claro](screenshots/reader-mobile-light.webp) |
| About | [oscuro](screenshots/about-desktop-dark.webp) | — |

Resultados automáticos comunes a las 20 combinaciones: 0 errores de consola, 0
peticiones fallidas, 0 imágenes sin `alt` ni sin `width/height`, un solo `h1` por
página y ningún overflow horizontal.

## Hallazgos por área

### 1. Jerarquía tipográfica

- **T-1. El "02" del wordmark mide 4,56 px en móvil.** Es ilegible; en la captura
  móvil se ve como una mota junto a "edit". La causa es
  `.publication--editorial .masthead .wordmark-issue { font-size: 0.13em }`
  (`src/publication.css:56-63`) sobre un wordmark de `clamp(34px, 9vw, 65px)`
  (`:355-360`). En escritorio da unos 18 px y funciona.
  → [home-mobile-dark](screenshots/home-mobile-dark.webp)
- **T-2. Siguen quedando muchos textos de 10–11 px.** La Fase 1 subió algunos roles a
  12 px, pero `discovery.css`, `publication.css` y `library.css` vuelven a declarar
  `font-size: 11px`/`10px` en unas 30 reglas, más 13 `0.6875rem` en `styles.css`.
  - Medido en el archivo: 367 textos visibles a 11 px en escritorio, sobre todo
    `.tag-pill-count`, `.visual-count`, `legend`, `summary "More filters"`,
    `.editorial-selection-note` y `.action-tooltip`.
  - También a 10 px: `.selection-count` y `p.eyebrow` ("Your place, remembered").
  - Incluso hay un `font-size: 11px !important` (`discovery.css:303`).
- **T-3. Los tres desplegables del archivo no son coherentes.** En escritorio,
  "More filters" sale a 11 px y "Explore themes"/"Archive tools" a 13 px, siendo
  botones hermanos del mismo tamaño.
  → [archive-desktop-dark](screenshots/archive-desktop-dark.webp)
- **T-4. Los rótulos de tarjeta cambian de estilo en la home.**
  - "STUDIO / NATURAL LIGHT" van en serif versal espaciada.
  - "READ THE MAGAZINE / BROWSE 165 STUDIES" van en serif versal sin espaciar.
  - "Four studies. A way of seeing." va en serif en caja baja.
  
  Son tres voces display distintas en una sola página.
  → [home página completa](screenshots/home-desktop-light-full.webp)
- **T-5. El índice "Inside this study" del estudio no casa con el resto de la UI.**
  Va en serif de 13 px gris, mientras que el resto de la navegación es sans. Se lee
  como texto y no como navegación.

### 2. Espaciado y retícula

- **E-1. La home usa tres anchos de contenedor distintos.**
  - Hero: gutter de 85 px.
  - Banda "New to the publication?" y "Follow your curiosity": unos 53 px, más ancha.
  - "Selected studies" y "Make the issue yours": unos 117 px.
  
  Los bordes izquierdos saltan al hacer scroll. En CSS conviven al menos
  `max-width` 1440, 1320, 1180, 1120 y 1050 px (`editorial.css:41,880,996`,
  `publication.css:15,282`, `discovery.css:289`).
- **E-2. La cabecera del estudio en escritorio está desalineada.**
  - "Preview sharing card" cae unos 14 px por debajo de las otras tres acciones de la
    fila.
  - La fila mezcla dos grupos (lectura enfocada/compartir y volver/leer en el número)
    sin separación clara.
  - En móvil ocupa dos filas con mucho aire (y≈500 y ≈640).
  
  → [study-desktop-light](screenshots/study-desktop-light.webp),
  [study-mobile-dark](screenshots/study-mobile-dark.webp)
- **E-3. "Copy link" y "Save study" son acciones hermanas con estilos distintos.**
  "Copy link" va a 16 px, sin icono y con padding; "Save study" va a 13 px con icono.
- **E-4. La navegación de secuencia del estudio queda descompensada.** Muestra
  "Study 1 of 165" centrado y "Next→" sola a la derecha, sin hueco reservado para
  "Previous". En el estudio 1 parece una fila rota. El dato (1 de 165) es correcto;
  falta solo el equilibrio visual.
- **E-5. La masthead en página interior es demasiado alta.** En escritorio ocupa
  262 px de 900 en estudio, archivo y about. En el estudio a 1440×900 **la imagen de
  referencia empieza en y≈807**: el retrato, que es el protagonista, no se ve en la
  primera pantalla.

### 3. Color y contraste

- **C-1. El acento cambia de tono según la página y la capa.**
  - `styles.css` define `--accent` como `#e2c799` (dorado) en oscuro y `#765a30` en
    claro.
  - La UI editorial pinta el acento en óxido/rojo (claro) y coral (oscuro),
    sobrescrito en `editorial.css`/`publication.css`.
  - `publication.css` suma colores sueltos: `#d7a4a0`, `#9cc8d4`, `#b7add9`,
    `#acc79a`, `#e4c483`.
  
  Conviene un único juego de tokens semánticos (`--accent`, `--accent-strong`,
  `--tag-*`).
- **C-2. Sigue abierta la deuda de contraste de la barra del lector en claro**
  (4,39:1). Ya está documentada y no se repite aquí.
- **C-3. El lector tiene un marco permanente coral/rojo de 2 px** alrededor del lienzo
  de página. Parece un anillo de foco fijo, compite con la página impresa y en oscuro
  resulta estridente.
  → [reader-desktop-dark](screenshots/reader-desktop-dark.webp)
- **C-4.** En la home en claro, el botón secundario "Browse studies" tiene un borde
  casi invisible (`--border` al 8 %) y en escritorio apenas se distingue del fondo.

### 4. Tratamiento de imágenes y retratos

- **I-1. Las tarjetas del archivo y de "Selected studies" usan un marco fijo con
  `contain`.** Como las referencias tienen proporciones distintas, aparecen bandas
  laterales grises (escritorio) y bordes superiores desiguales entre tarjetas vecinas:
  en la captura del archivo en oscuro, la tercera imagen arranca 12 px más abajo que
  las otras.
  - Propuesta A: `object-fit: cover` con `object-position` hacia la cara (`center
    20%`) en las rejillas, manteniendo `contain` solo en la vista de detalle y el
    lightbox.
  - Propuesta B: un fondo neutro coherente por tema para las bandas.
- **I-2. Las imágenes diferidas no tienen placeholder.** Mientras cargan, la rejilla
  muestra cajas beige vacías (visible en la home completa). Bastaría el color
  dominante precalculado en `imageDimensions.json`, o un LQIP de 16 px, como fondo
  del `<img>`.
- **I-3. El retrato hero de la home no tiene pie visible en la primera pantalla de
  escritorio.** "STUDY 004 / Studio Ponytail Portrait" queda bajo el pliegue a
  1440×900. En móvil, el hero sale **después** de botones y cifras (y≈690 px CSS) y en
  la primera pantalla no hay ningún retrato.
- **I-4. En la home, "Follow your curiosity" (Studio/Natural light/Fashion/Fantasy)
  muestra miniatura solo en la primera tarjeta.** Las otras tres son cajas vacías
  hasta que cargan; ver I-2.

### 5. Navegación

- **N-1. La masthead del lector es otra.** Wordmark pequeño "the portrait edit02" sin
  separación, navegación en versalitas espaciadas y otra rejilla
  (`.publication:has(.reader)` en `editorial.css:67`). Parece otro sitio. Hay que
  unificar o, al menos, conservar tipografía y orden de enlaces.
  → [reader-desktop-dark](screenshots/reader-desktop-dark.webp) frente a
  [study-desktop-light](screenshots/study-desktop-light.webp)
- **N-2. En móvil, "About" no está en la barra superior.** Las cinco columnas son
  Home/Reader/Contents/Archive/Saved, y About solo aparece en el pie o el dock. Es
  aceptable, pero conviene confirmar que el dock lo expone y que el orden coincide con
  el de escritorio.
- **N-3. El enlace "Inside the issue" de la home parece texto.** Sale sin subrayado ni
  flecha bajo los dos botones, mientras que los demás enlaces terciarios del sitio sí
  llevan `↗`.
- **N-4. El selector de capítulo del lector trunca su etiqueta:** "Front matter (p.´".
  Además, la tira de capítulos no marca el capítulo actual cuando la página es *front
  matter*.

### 6. Lector

- **L-1. La vista imagen es poco útil en móvil.** El texto impreso de la página
  (índice, notas) queda a unos 5–6 px efectivos; el modo texto existe, pero no se
  sugiere. Propuesta: en móvil, abrir por defecto en modo texto las páginas de
  índice/contenido, u ofrecer un aviso "Read as text" sobre el lienzo.
  → [reader-mobile-light](screenshots/reader-mobile-light.webp)
- **L-2. La píldora "Swipe to turn pages" tapa la parte baja de la página** y queda
  pegada a la barra Previous/Next. Además, su `fadeIn` declarado **no tiene
  `@keyframes`** (ya lo señalaba la Fase 3). Propuesta: mostrarla una sola vez,
  integrarla en la barra inferior y crear la animación o quitarla.
- **L-3. La tira horizontal de capítulos en móvil se corta ("Fantasy & / 58-7").** No
  tiene degradado ni indicador de que se puede desplazar.
- **L-4.** El contador de página móvil "12" va en una caja de 50×50 que parece un
  campo deshabilitado. Si es editable, debería dar pista (borde activo o "12 / 196").

### 7. Archivo y búsqueda

- **A-1. Los resultados empiezan tarde en móvil:** la primera tarjeta aparece en
  y≈675 px CSS, tras masthead, título, subtítulo, buscador, tres desplegables, contador
  y tags. Propuesta: compactar la intro, agrupar los tres desplegables en un único
  botón "Filters" (hoja inferior) y dejar los tags en una línea con scroll.
  → [archive-mobile-light](screenshots/archive-mobile-light.webp)
- **A-2. En móvil, el placeholder del buscador queda cortado por "Suggestions ↗"**
  ("Light, texture, study |"). Conviene un placeholder corto ("Search studies") o
  pasar "Suggestions" a icono.
- **A-3. El archivo pinta las 165 tarjetas de golpe** (169 imágenes, documento de
  41.725 px en escritorio y 46.465 px en móvil). Con `lazy` aguanta, pero el DOM, el
  scroll y el foco por teclado se resienten. Propuesta: paginar con "Show more" de
  24 en 24 conservando el estado en la URL, o usar `content-visibility: auto` en las
  tarjetas.
- **A-4. Los tags de las tarjetas miden 26 px de alto en escritorio** (495 instancias).
  Cumplen WCAG 2.5.8 (24 px), pero quedan muy densos para un puntero. En móvil ya
  pasan de 44 px.

### 8. Móvil

Lo reunido en T-1, E-2, I-3, L-1–L-4 y A-1–A-2. Además, la cabecera móvil ocupa unos
205 px CSS antes de cualquier contenido en todas las páginas:

- fila de tagline con buscador y tema;
- wordmark de 35 px;
- navegación de 5 columnas.

Propuesta: masthead compacta que se oculta al bajar y reaparece al subir. La regla
"Publication header scrolls away" de `RESPONSIVE_QA.md` ya contempla que desaparezca.

### 9. Accesibilidad

Lo positivo: un `h1` por página, `alt` en todas las imágenes, dimensiones
intrínsecas, foco y teclado ya cubiertos por la suite.

Pendiente:

- T-1 y T-2 (tamaño de texto);
- C-2 (contraste del lector);
- en escritorio, `a.wordmark` mide 137×24 y los enlaces de navegación 32 px de alto;
  es aceptable para puntero fino, pero conviene unificar a 40–44 px;
- `p.eyebrow` a 10 px con espaciado amplio y versales (“Your place, remembered”)
  es el caso más difícil de leer.

### 10. Microinteracciones

- El estado activo de la navegación usa un subrayado grueso de color. Es claro y
  coherente salvo en el lector (N-1).
- Faltan estados de carga visibles en la rejilla (I-2) y feedback al aplicar tags o
  filtros. Propuesta: animar el contador "165 studies → 27 studies" y, con
  `prefers-reduced-motion`, hacer un cambio sin transición.
- Las acciones de tarjeta (copiar/guardar/más) son iconos sin etiqueta visible. El
  tooltip existe pero mide 11 px; subirlo a 12 px y retrasarlo unos 300 ms para que no
  parpadee.

### 11. Rendimiento percibido

Medido en DEV; ver las limitaciones.

- El hero de la home no lleva `fetchpriority="high"` ni `<link rel="preload">`. Es la
  imagen LCP: hay que añadirlos en `HomePage.tsx:103` y en el `Study.tsx:385` del
  estudio.
- Hay cinco CSS globales (~10.000 líneas, 82 `!important` en `styles.css`) que se
  cargan en todas las rutas. `library.css` y `discovery.css` se importan en
  `main.tsx:39,41`, aunque solo los usan el archivo, el guardado y la home.
  Separarlos por ruta reduciría el CSS crítico.
- Faltan placeholders (I-2) y paginación del archivo (A-3).
- Recomendación: medir con Lighthouse sobre `npm run build && npx vite preview` (o
  sobre la web publicada) antes de priorizar más trabajo de rendimiento.

## Lista priorizada de mejoras

Impacto: A alto, M medio, B bajo. Esfuerzo: S (<1 h), M (medio día), L (1–3 días).
Ninguna mejora toca `.github/workflows`, `legacy/`, el contenido JSON ni los conteos.

| # | Mejora | Impacto | Esfuerzo | Archivos afectados |
| --- | --- | --- | --- | --- |
| 1 | Tamaño mínimo para el "02" del wordmark: `max(0.13em, 10px)` en móvil, o `font-size` fijo de 11–12 px (T-1) | A | S | `src/publication.css` (56-63, 360-362) |
| 2 | Alinear las acciones de la cabecera del estudio en una fila y dos grupos; unificar el estilo de Copy link y Save study (E-2, E-3) | A | S | `src/pages/StudyPage.tsx`, `src/components/CopyLinkButton.tsx`, `src/editorial.css` |
| 3 | Llevar las reglas de 10/11 px de discovery, publication y library a `var(--type-caption)` (12 px), y quitar el `!important` de `discovery.css:303` (T-2, T-3) | A | M | `src/discovery.css`, `src/publication.css`, `src/library.css`, `src/styles.css` |
| 4 | Placeholder de color dominante en `<img>` diferidas (I-2, I-4) | A | M | `src/lib/responsiveImages.ts`, script que genera `src/content/imageDimensions.json`, `StudyCard.tsx`, `EditorialSelections.tsx` |
| 5 | `object-fit: cover` con foco en la cara en rejillas; `contain` solo en detalle y lightbox (I-1) | A | S | `src/library.css`/`src/styles.css` (tarjetas), `src/components/StudyCard.tsx` |
| 6 | Archivo móvil: intro compacta, desplegables agrupados en "Filters" y placeholder corto (A-1, A-2) | A | M | `src/pages/ArchivePage.tsx`, `src/components/StudySearch.tsx`, `src/library.css`, `src/discovery.css` |
| 7 | ~~`fetchpriority="high"` y preload de la imagen LCP en home y estudio~~ (error del informe, ver estado) | M | S | `src/pages/HomePage.tsx`, `src/components/Study.tsx` |
| 8 | Masthead compacta en páginas interiores (escritorio ≤140 px; móvil ocultar al bajar) para que el retrato entre en la primera pantalla (E-5, móvil) | A | M | `src/App.tsx` (masthead), `src/publication.css`, `src/editorial.css` |
| 9 | Unificar la masthead del lector con la del sitio (N-1) | M | M | `src/editorial.css` (`.publication:has(.reader)`), `src/publication.css` |
| 10 | Quitar o atenuar el marco coral del lienzo del lector y mostrarlo solo con `:focus-visible` (C-3) | M | S | `src/styles.css` (reader canvas), `src/components/Reader.tsx` |
| 11 | Lector móvil: sugerir el modo texto en páginas de índice; píldora de swipe sin tapar contenido y con `@keyframes fadeIn` (L-1, L-2) | M | M | `src/components/Reader.tsx`, `src/components/reader/ReaderPages.tsx`, `src/styles.css` |
| 12 | Tira de capítulos: degradado de desbordamiento y estado actual en *front matter*; selector sin truncar (L-3, N-4) | M | S | `src/components/reader/ReaderToolbar.tsx`, `src/styles.css` |
| 13 | Un solo ancho de contenedor por página en la home (E-1) y variables `--container-*` | M | M | `src/editorial.css`, `src/publication.css`, `src/discovery.css` |
| 14 | Tokens de color semánticos y un solo acento por tema; eliminar hex sueltos (C-1) | M | M | `src/styles.css` (`:root`), `src/publication.css`, `src/editorial.css` |
| 15 | Paginación "Show more" o `content-visibility` en el archivo (A-3) | M | M | `src/pages/ArchivePage.tsx`, `src/library.css` |
| 16 | ~~Corregir la deuda de contraste de la barra del lector en claro (C-2)~~ (ya resuelto, ver estado) | M | S | `src/styles.css` (`#reader-toolbar`, `--muted` claro) |
| 17 | Navegación de secuencia equilibrada, con el hueco de Previous reservado (E-4) | B | S | `src/pages/StudyPage.tsx`, `src/editorial.css` |
| 18 | Unificar las voces display de la home: una para secciones y otra para tarjetas (T-4); índice del estudio en sans (T-5) | B | S | `src/discovery.css`, `src/editorial.css` |
| 19 | Afordancia de "Inside the issue" (flecha/subrayado) y borde visible en el botón secundario (N-3, C-4) | B | S | `src/pages/HomePage.tsx`, `src/editorial.css` |
| 20 | Tooltips de acción a 12 px con retardo; contador animado al filtrar (microinteracciones) | B | S | `src/components/StudyCard.tsx`, `src/discovery.css`, `src/pages/ArchivePage.tsx` |
| 21 | Separar `library.css`/`discovery.css` por ruta (CSS crítico) | B | M | `src/main.tsx`, `src/pages/ArchivePage.tsx`, `src/pages/HomePage.tsx`, `src/pages/SavedPage.tsx` |

**Primera tanda sugerida** (gran impacto, poco esfuerzo): 1, 2, 5, 7, 10, 12 y 16.
**Segunda tanda:** 3, 4, 6, 8. Las tareas 9, 13, 14 y 15 son refactorizaciones de
sistema y conviene hacerlas en ramas aparte, con capturas antes/después.

## Verificación sugerida al implementar

`npm run build` (puerta de calidad), `npm test`, `npm run test:e2e` (la suite ya
cubre tipografía, jerarquía, foco, objetivos táctiles y overflow) y
`npm run audit:accessibility`. Además, capturas antes/después con las mismas 20
combinaciones de este informe.

## Estado de implementación

Primera tanda (PR #70), segunda tanda (PR #71) y tercera tanda (rama `mejoras-diseno-3`).

| # | Estado | Nota |
| --- | --- | --- |
| 1 | Hecho | "02" del wordmark a 12 px mínimo en móvil y en escritorio |
| 2 | Parcial | Se igualó el tamaño de texto (16 px) de Save study y Share con Copy link. La desalineación vertical descrita no existe hoy |
| 3 | Hecho | Textos de 10/11 px subidos a 12 px |
| 4 | Hecho | Color medio de cada retrato en `imageDimensions.json`, usado como fondo mientras carga |
| 5 | Hecho solo en el archivo | `cover` con `object-position: center 20%` en la rejilla del archivo; el recorte llega al 25 % en la mayoría de estudios y al 40 % en el 84. Revierte el criterio del commit #37; detalle, lector y "Selected studies" siguen en `contain` |
| 6 | Hecho | Placeholder corto e introducción oculta en móvil. En móvil, Explore themes, More filters y Archive tools van dentro de un panel "Filters" con recuento; su estado se guarda en la memoria del archivo para que volver de un estudio restaure panel, scroll y foco. Escritorio y tableta no cambian. La primera tarjeta sube unos 19 px (623 → 604 a 390×844) |
| 7 | Error del informe | La imagen principal de la home y la del estudio ya llevan `fetchpriority="high"` |
| 8 | Hecho | Cabecera compacta en páginas interiores (escritorio y móvil) |
| 10 | Hecho | Marco del lienzo solo con `:focus-visible` |
| 11 | Hecho | Se corrigió `fadeIn` y la píldora se retira sola. En móvil, las páginas 2-13 (carta, glosario y contenidos) muestran "Small print on this page. Read as text", que abre el texto de la página y le pasa el foco |
| 12 | Hecho | Degradado de desbordamiento en la tira de capítulos |
| 16 | Ya resuelto | Una prueba existente exige `--muted` `#54524e` con ratio ≥ 4,7. El 4,39:1 venía de documentación antigua |
| 9 | Hecho | El lector usa las reglas de masthead del sitio (tipografía, orden de enlaces y estado activo) con un wordmark menor: 40 px en escritorio, 28 px en tableta y 27 px en móvil. Altura: 90 → 121 px en escritorio, 195 → 132 px en tableta y 127 → 118 px en móvil |
| 13, 14, 15, 17-21 | Pendiente | |
