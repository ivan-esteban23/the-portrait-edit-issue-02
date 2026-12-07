# Tu proyecto de Claude para The Portrait Edit

Esta carpeta ya es un **proyecto de Claude Code** listo para editar, corregir y
publicar tu web. No hace falta crear nada más desde cero.

- Web: https://ivan-esteban23.github.io/the-portrait-edit-issue-02/
- Repo: https://github.com/ivan-esteban23/the-portrait-edit-issue-02
- Carpeta local: `C:\Users\cyber\OneDrive\Documentos\Claude Proyects\the-portrait-edit-issue-02`

## Qué quedó montado

| Archivo | Para qué sirve |
| --- | --- |
| `CLAUDE.md` | Instrucciones que Claude lee en **cada** sesión: arquitectura, reglas, recetas. |
| `.claude/settings.json` | Permisos: deja correr build, validate, git y push sin preguntar; bloquea `push --force`, `reset --hard` y borrados recursivos. |
| `.claude/commands/` | Comandos propios: `/verificar`, `/corregir-estudio`, `/eliminar-estudio`, `/publicar`, `/despublicar`. |
| `scripts/update-preserved-hash.mjs` | Actualiza el hash de un archivo del manifiesto de preservación, uno por uno. |

Verificado en tu máquina: `npm ci`, `npm run validate`, `npm run typecheck` y
`npm run build` terminan en verde.

## Cómo es tu web por dentro (importante)

No es un HTML que se edite en el navegador. Es una app **React + Vite** desplegada
por GitHub Actions, con el contenido en JSON:

- `src/content/prompts/issue-02-study-NNN.json` → los 165 estudios (prompt, título, notas).
- `docs/pages/NNN.json` → las 196 páginas del lector (texto + registro publicado).
- `docs/references/` → las imágenes.
- `legacy/asset-sha256.json` → huellas SHA-256 que la validación exige intactas.
- `src/pages/`, `src/components/`, `src/*.css` → la interfaz.

Por eso "corregir un texto" toca **tres** sitios: el JSON del estudio, el JSON de la
página y el hash del manifiesto. El comando `/corregir-estudio` hace exactamente eso.

---

## Vía 1 — Claude Code en tu PC (la más directa)

Ya tienes `claude` 2.1.337 instalado y con sesión iniciada.

1. Abre PowerShell en la carpeta del proyecto:
   ```powershell
   cd "C:\Users\cyber\OneDrive\Documentos\Claude Proyects\the-portrait-edit-issue-02"
   claude
   ```
2. La primera vez aparecerá el diálogo **«Do you trust the files in this folder?»**.
   Acepta: hasta que lo hagas, Claude Code ignora los permisos de
   `.claude/settings.json` y te preguntará por cada comando. Solo se acepta una vez.
3. Comprueba la sesión con `/status`. Si no aparece tu cuenta de claude.ai, ejecuta
   `/login`.
4. Pide lo que quieras en español, por ejemplo:
   - «Revisa el estudio 4 y dime si hay erratas en el prompt.»
   - «Corrige "pale gray-white" por "pale grey-white" en el estudio 4.»
   - «Elimina el estudio 120 y ajusta conteos y destacados.»
   - «Cambia el titular de la portada.»
5. Antes de publicar: `/verificar`. Después: `/publicar`.

Ventajas: control total, ves cada diff, usa tu plan, y funciona sin subir nada a la
nube. El primer `git push` abrirá una ventana del Administrador de credenciales de
Git para iniciar sesión en GitHub (ya está configurado).

## Vía 2 — Claude Code en la nube, como "proyecto" (desde el móvil o el navegador)

Útil si quieres lanzar tareas sin el PC encendido. Requiere plan Pro, Max, Ultra o
Team con Claude Code.

1. Entra en https://claude.ai/code e inicia sesión con tu cuenta de claude.ai.
2. Conecta GitHub cuando lo pida (autorizas la app de Claude en GitHub).
3. Instala la **Claude GitHub App** en el repo: https://github.com/apps/claude →
   *Install* → selecciona `the-portrait-edit-issue-02`. Sin esta app, la nube puede
   clonar el repo público pero no empujar ramas ni abrir PRs.
4. Ve a **Projects** (https://claude.ai/code/projects/browse) → **New project**.
   - Nombre: `The Portrait Edit`
   - Objetivo: «Mantener y corregir el sitio editorial The Portrait Edit».
   - Contexto: añade el repositorio `ivan-esteban23/the-portrait-edit-issue-02`.
5. En **Project settings → Memory → Project instructions**, pega el contenido de
   `CLAUDE.md` (los hilos de la nube leen el `CLAUDE.md` del repo, pero no tu
   `.claude/settings.json` local).
6. Escribe la tarea en la conversación. Claude abre un *thread* por tarea, trabaja en
   una rama y te deja un **pull request**. Revisas el diff, comentas líneas y haces
   merge; el merge dispara el despliegue.

Atajo desde la terminal: si instalas `gh` (`winget install GitHub.cli`),
`gh auth login` y luego `/web-setup` dentro de `claude`, conectas la nube sin pasar
por el navegador.

Límites de esta vía: el *thread* no ve tu configuración local ni tus archivos fuera
del repo, y su red es limitada (los registros npm habituales sí están permitidos).

### Si quieres auditar el sitio desde la nube

El entorno por defecto (**Limited**) no incluye tu dominio ni el CDN de Playwright.
Para una auditoría visual completa, edita el entorno del proyecto y añade estos
dominios permitidos:

```
ivan-esteban23.github.io
cdn.playwright.dev
playwright.azureedge.net
*.playwright.dev
*.azureedge.net
```

Después pega el prompt de [PROMPT-MAESTRO-AUDITORIA.md](PROMPT-MAESTRO-AUDITORIA.md)
en la conversación del proyecto. Pide diagnóstico, no arreglos: el propio prompt
obliga a separar hallazgos de decisiones de diseño, exigir evidencia y entregar un
informe priorizado en `audit/`.

## Vía 3 — `@claude` en GitHub Actions (opcional, avanzada)

Permite escribir `@claude corrige esto` en un issue o PR y que Claude abra una rama
con el cambio. Requiere una **API key de Anthropic** (se factura aparte; no la cubre
la suscripción de Claude Pro). Si algún día la quieres:

1. Dentro de `claude`, ejecuta `/install-github-app` y sigue el asistente.
2. O añade el workflow oficial: https://github.com/anthropics/claude-code-action
3. Guarda `ANTHROPIC_API_KEY` en **Settings → Secrets and variables → Actions**.

---

## Qué pedirle según lo que quieras hacer

| Quiero… | Dile… | Comando |
| --- | --- | --- |
| Corregir una errata de un estudio | «Corrige X en el estudio N» | `/corregir-estudio N "..."` |
| Cambiar título o notas | «Cambia el título del estudio N a …» | `/corregir-estudio N "..."` |
| Eliminar un estudio del archivo | «Elimina el estudio N» | `/eliminar-estudio N` |
| Cambiar textos de la home o la UI | «Cambia el titular de portada a …» | — |
| Comprobar que todo sigue bien | «Verifica el proyecto» | `/verificar` |
| Publicar los cambios | «Publica con el mensaje …» | `/publicar` |
| Despublicar la web | «Explica cómo despublicar» | `/despublicar ocultar` |

## El flujo seguro de publicación

```
editar → /verificar → /publicar → GitHub Actions → web actualizada en 2-4 min
```

El push a `main` ejecuta `.github/workflows/deploy.yml`: validación, typecheck,
tests, build, Playwright y despliegue a Pages. Si la validación falla, **no se
despliega** y la web anterior sigue en pie. Eso es una red de seguridad, no un
obstáculo.

## Si algo falla

| Mensaje | Significado | Solución |
| --- | --- | --- |
| `protected prompt differs from published source` | Editaste el estudio pero no `docs/pages/NNN.json` (o al revés). | Aplica el mismo cambio en ambos. |
| `Preserved asset changed: pages/NNN.json` | Cambió el archivo y no su hash. | `node scripts/update-preserved-hash.mjs docs/pages/NNN.json` |
| `expected 165 studies, got 164` | Borraste un estudio sin bajar `studies`. | Ajusta `issue.json`. |
| `chapter ... opener references missing study` | Quitaste un destacado que el capítulo usa. | Sustitúyelo por otro del mismo rango. |
| `missing image docs/...` | Ruta de imagen inexistente. | Corrige `referenceImage` o añade la imagen. |

## Despublicar o eliminar la web

- **Ocultarla (reversible):** GitHub → repo → **Settings → Pages → Source: None**.
  El repo y el historial quedan intactos; para volver, elige *GitHub Actions* y
  relanza el workflow.
- **Eliminarla del todo (irreversible):** **Settings → General → Danger Zone →
  Delete this repository**. Antes descarga el PDF del release si lo quieres conservar.

Un `git rm index.html` **no** despublica nada: Pages seguiría sirviendo el sitio.

## Seguridad y buenas prácticas

- El repo es público: no pongas secretos ni datos personales en los JSON.
- `.claude/settings.json` permite publicar sin preguntar, pero bloquea `push --force`,
  `reset --hard` y `rm -rf`.
- Antes de una tanda de cambios, `git pull` para no trabajar sobre una copia vieja.
- Si `npm run build` modifica `docs/sitemap.xml`, `docs/robots.txt` o
  `src/content/imageDimensions.json`, es normal: son artefactos generados. Restáuralos
  con `git checkout --` si no forman parte del cambio que quieres publicar.
- Los cambios de contenido son editoriales: si dudas de un dato, pregunta antes de
  inventarlo. El proyecto conserva la procedencia del PDF original.
- **OneDrive:** la carpeta está sincronizada y `node_modules/` tiene miles de
  archivos. Si notas lentitud o conflictos, pausa la sincronización mientras
  trabajas, o mueve el proyecto fuera de OneDrive (por ejemplo a
  `C:\Users\cyber\Projects`) y vuelve a abrir Claude ahí. Git y el remoto no cambian.
- **Clone superficial:** el repo se clonó con `--depth 1` para no traer todo el
  historial (útil en OneDrive). Puedes editar y publicar igual. Si algún día
  necesitas el historial completo para `git log` o `git blame`, ejecuta
  `git fetch --unshallow`.
