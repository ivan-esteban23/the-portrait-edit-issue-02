# The Portrait Edit — Issue 02

Sitio editorial publicado en https://ivan-esteban23.github.io/the-portrait-edit-issue-02/
Repo: https://github.com/ivan-esteban23/the-portrait-edit-issue-02 (rama `main`).

## Qué es

Aplicación **React 19 + Vite 8 + TypeScript + Tailwind 4** que presenta una revista
independiente: 196 páginas de lector y 165 estudios de archivo (prompts de retrato).
El contenido editorial vive en JSON versionado; las imágenes, en `docs/`. GitHub
Actions valida, construye y despliega `dist/` a GitHub Pages en cada push a `main`.

## Comandos

```sh
npm ci                 # instalar (usar el lockfile; no cambiar a pnpm/yarn)
npm run dev            # servidor local en /the-portrait-edit-issue-02/
npm run validate       # Zod + integridad de contenido y manifiesto de preservación
npm run typecheck      # tsc --noEmit
npm run build          # validación + typecheck + vite build + postbuild + sitemap
npm test               # vitest + comprobación de enlaces externos (necesita red)
npm run test:e2e       # Playwright (lento; CI ya lo corre)
```

`npm run build` es la puerta de calidad. Si falla la validación, **no** lo rodees:
lee el mensaje, que indica archivo y campo.

## Mapa del proyecto

| Ruta | Contenido |
| --- | --- |
| `src/content/issues/the-prompt-issue/issue.json` | Metadatos del número: título, descripción, `pages`, `studies`, `featured`, 9 capítulos con rangos y `featuredStudies`. |
| `src/content/prompts/issue-02-study-NNN.json` | 165 estudios, uno por archivo. `id` debe coincidir con el nombre del archivo. |
| `src/content/schema.ts` | Esquemas Zod: campos obligatorios y reglas. |
| `scripts/validate-content.ts` | Validación real: conteos, rangos, rutas, duplicados, preservación. |
| `docs/pages/NNN.json` + `NNN.webp` | 196 páginas del lector: `text` (texto extraído) y `study` (registro publicado). |
| `docs/references/` | Imágenes originales de los estudios. |
| `legacy/asset-sha256.json` | Manifiesto: SHA-256 de 564 archivos de `docs/`. |
| `src/pages/`, `src/components/` | UI: home, archivo, lector, estudio, about, 404. |
| `.github/workflows/deploy.yml` | CI/CD a Pages. |
| `build.py`, `verify-content.py` | Herramientas heredadas de extracción del PDF. **No se usan** en el build web. |

## Reglas que no se rompen

1. **Doble registro del estudio.** Cada campo de `src/content/prompts/*.json` debe
   coincidir exactamente con el objeto `study` de `docs/pages/<page>.json`:
   `number`, `title`, `prompt`, `notes`, `try_this`, `style`, `source`, `image`,
   `flags`. Si corriges uno, corrige el otro en la misma tanda.
2. **Manifiesto de preservación.** `legacy/asset-sha256.json` guarda el hash real de
   cada archivo de `docs/`. Tras editar un `page.json` o una imagen, actualiza solo
   ese hash con `node scripts/update-preserved-hash.mjs docs/pages/NNN.json`.
   Nunca regeneres el manifiesto completo para "silenciar" un fallo.
3. **Conteos.** `issue.studies` debe igualar el número de archivos en
   `src/content/prompts/`. `issue.pages` y los rangos de capítulo deben cubrir
   1..pages sin huecos ni solapes.
4. **Referencias.** `featured` y `chapter.featuredStudies` deben apuntar a estudios
   existentes; `featuredStudies` exige exactamente 3 números dentro del capítulo.
5. **No tocar sin pedirlo:** `pdfUrl` (apunta a un release de GitHub), el `base` de
   Vite, `.github/workflows/**`, `legacy/**` (salvo el hash puntual) y el manifiesto
   entero.
6. **No inventar datos editoriales.** `model` y `date` son `null` y `parameters` es
   `{}` cuando la fuente no los documenta. No añadas fechas, modelos ni parámetros
   "razonables".
7. **Idioma.** La interfaz y el contenido están en inglés. Los comentarios nuevos y
   la documentación interna pueden ir en español.

## Recetas

### Corregir el texto de un estudio (errata, redacción, título, notas)

1. Localiza el estudio por número: `src/content/prompts/issue-02-study-NNN.json`.
2. Edita el campo correspondiente (`prompt`, `title`, `workingNotes`, `tryThis`,
   `style`, `source`).
3. Abre `docs/pages/<page>.json` (el campo `page` del estudio) y aplica **el mismo
   cambio** en `study.<campo>`. Si el texto corregido aparece en `text` (bloque
   IMAGE PROMPT, título, notas), corrígelo también ahí, o la vista Reading seguirá
   mostrando la errata.
4. `node scripts/update-preserved-hash.mjs docs/pages/<page>.json`
5. `npm run validate && npm run typecheck`
6. Resume en el commit qué se corrigió y por qué (revisión editorial).

Mantén `docs/pages/NNN.json` en una sola línea (`JSON.stringify` sin indentar) para
que el diff sea mínimo.

### Eliminar un estudio del archivo

1. Borra `src/content/prompts/issue-02-study-NNN.json`.
2. En `issue.json`: resta 1 a `studies` y actualiza la `description` si menciona el
   total (dice "165 editorial studies").
3. Quita su `id` de `featured` y su número de cualquier `chapter.featuredStudies`
   (recuerda: cada capítulo necesita exactamente 3, así que sustitúyelo, no lo dejes
   en 2).
4. Revisa `src/content/editorialSelections.ts` y `src/content/starterPath.ts`: usan
   números de estudio; si el eliminado aparece, sustitúyelo.
5. `npm run validate`. La página del lector (`docs/pages/NNN.json`) se conserva: el
   lector mantiene el contenido impreso original. No borres páginas ni renumbers.
6. Commit explicando la baja editorial.

### Añadir un estudio

Crea `src/content/prompts/issue-02-study-NNN.json` con todos los campos de
`promptSchema`, `issueSlug: "the-prompt-issue"`, `page` dentro del rango del
capítulo, número secuencial único, imagen existente en `docs/references/`. Sube
`studies` en 1 y actualiza la `description`. Ejecuta `npm run validate`.

### Cambiar la interfaz, textos de la home o estilos

- Textos de UI: `src/pages/` y `src/components/`.
- Estilos: `src/publication.css`, `src/editorial.css`, `src/library.css`,
  `src/discovery.css`, `src/styles.css`.
- Tras cambiar UI: `npm run build` y revisa `npm run dev` en escritorio y móvil.
- No modifiques los conteos ni los JSON de contenido para "cuadrar" una vista.

### Eliminar el sitio completo

No se hace con código ni con un commit: se desactiva en GitHub →
**Settings → Pages → Source: None** (o se borra el repositorio). El comando
`/despublicar` explica el procedimiento y los efectos. Un `git rm` del `index.html`
no despublica nada mientras Pages siga activo.

## Publicar

```sh
git add -A
git commit -m "fix: corrige ..."
git push origin main
```

El push dispara `.github/workflows/deploy.yml` (typecheck, tests, build, e2e,
deploy). Sigue el run con `gh run watch` o en la pestaña **Actions**. La web tarda
unos minutos en reflejar el cambio. No hagas `push --force` ni `reset --hard` sobre
`main`: reescriben el historial y pueden tumbar el despliegue.

## Criterio editorial

Este proyecto es una migración protegida del PDF original. Las correcciones deben
ser verificables contra la fuente publicada. Ante una duda de contenido, pregunta
antes de inventar; ante un fallo de validación, arregla la causa, no el chequeo.
