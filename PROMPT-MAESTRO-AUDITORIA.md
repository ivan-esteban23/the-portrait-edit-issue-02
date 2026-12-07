# Prompt maestro — Auditoría de The Portrait Edit

Prompt listo para pegar en un thread de **Claude Code en la nube** (claude.ai/code,
Projects o una sesión suelta) con el repositorio
`ivan-esteban23/the-portrait-edit-issue-02` seleccionado.

## Antes de pegarlo (2 minutos)

1. **Red del entorno.** El entorno por defecto usa red *Limited* y **no** incluye
   `ivan-esteban23.github.io` ni el CDN de Playwright. Si quieres que el thread abra
   la web real y genere capturas, crea un entorno (o edita el del proyecto) con
   **Limited + Allow package managers** y añade estos dominios permitidos:

   ```
   ivan-esteban23.github.io
   cdn.playwright.dev
   playwright.azureedge.net
   *.playwright.dev
   *.azureedge.net
   ```

   Sin ellos, el prompt sigue funcionando: audita el build local y te dice qué no
   pudo verificar. No inventará capturas.

2. **Instrucciones del proyecto.** Pega el contenido de `CLAUDE.md` en
   *Project settings → Memory → Project instructions*, para que cada thread conozca
   las reglas de preservación.

3. **Un hilo por propósito.** Usa este prompt para **auditar**, no para arreglar. Los
   arreglos van en hilos posteriores, uno por bloque del informe.

---

## PROMPT — copiar desde aquí

```text
Actúa como auditor senior de producto editorial digital. Vas a diagnosticar
The Portrait Edit — Issue 02: cómo se ve, qué está roto y qué merece la pena
mejorar. No eres el diseñador y no vienes a rediseñar: tu entregable es un
diagnóstico verificado, priorizado y accionable.

CONTEXTO
- Sitio en producción: https://ivan-esteban23.github.io/the-portrait-edit-issue-02/
- Repo (rama main): ivan-esteban23/the-portrait-edit-issue-02
- Stack: React 19 + Vite 8 + TypeScript + Tailwind 4. Contenido en JSON.
  196 páginas de lector, 165 estudios, 9 capítulos. Deploy por GitHub Actions.
- Es una publicación en inglés, a propósito. El contenido editorial en inglés no
  es un error de idioma.
- Antes de opinar, lee: CLAUDE.md, README.md, review/CONTRAST_ALT_AUDIT_2026-10-25.md,
  RESPONSIVE_QA.md y los archivos PHASE*_REVIEW.md. Documentan decisiones ya
  tomadas y auditorías previas. No las repitas como hallazgos nuevos; di si siguen
  vigentes o si se han roto.

REGLAS DEL HILO
1. Solo diagnóstico. No modifiques contenido, no cambies conteos, no toques
   legacy/asset-sha256.json, no abras PRs de arreglos. El único archivo que puedes
   crear es el informe.
2. Evidencia obligatoria. Cada hallazgo necesita una de estas tres: ruta y línea de
   código, comando con su salida, o captura que hayas visto tú. Sin evidencia, no
   es un hallazgo: es una hipótesis, y va en una sección aparte.
3. Distingue tres cosas: (a) defecto objetivo, (b) decisión de diseño deliberada
   que no te gusta, (c) mejora opcional. No mezcles (b) con (a).
4. Honestidad sobre límites. Si la red del entorno bloquea la web pública o la
   descarga de un navegador, dilo explícitamente y adapta el método. Nunca
   describas una captura o una página que no hayas cargado.
5. Prioriza por impacto en un lector real, no por elegancia de código.

FASE 0 — Preparación
Ejecuta y guarda la salida:
  npm ci
  npm run validate
  npm run typecheck
  npm run build
  npm test        (si la red lo permite; si falla por red, indícalo y sigue)
Reporta cualquier fallo con el mensaje exacto. Un fallo aquí ya es un hallazgo P0.

FASE 1 — ¿Puedo ver el sitio?
Prueba el acceso a la URL pública:
  curl -sI https://ivan-esteban23.github.io/the-portrait-edit-issue-02/
- Si responde 200: audita también producción, no solo local.
- Si está bloqueada (403, host not allowed, timeout): escribe "sin acceso a la URL
  pública" y continúa con el build local. No lo sustituyas por suposiciones.
Levanta el sitio construido:
  npm run preview -- --host 127.0.0.1 --port 4173
y comprueba http://127.0.0.1:4173/the-portrait-edit-issue-02/

FASE 2 — Capturas (solo si hay navegador)
Intenta en este orden:
  npx playwright install chromium
  npx playwright install --with-deps chromium
Si falla por red o permisos, busca un navegador ya instalado (which chromium ||
which google-chrome) y úsalo con PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH.
Si no hay ninguno: no captures. Analiza el HTML estático generado en dist/ (372
documentos con <noscript>), el CSS y el código; y pide al usuario tres capturas
(móvil 390px, escritorio 1440px en claro, lector en oscuro).

Si hay navegador, captura al menos estas rutas:
  /                                      (portada)
  /issues/the-prompt-issue               (índice del número)
  /issues/the-prompt-issue/pages/1       (lector, cubierta)
  /issues/the-prompt-issue/pages/17      (lector, página con estudio)
  /prompts                               (archivo)
  /prompts/issue-02-study-004            (ficha de estudio)
  /about
  /ruta-que-no-existe                    (404)
En estos viewports y temas:
  320x740 dark | 390x844 light | 430x932 dark | 834x1112 light |
  1194x834 dark | 1280x900 light | 1440x1000 dark
Guarda las capturas en test-results/audit/ (está en .gitignore) y adjúntalas al
informe. Revisa cada una: si una captura muestra un defecto, anótalo con su nombre.

FASE 3 — Auditoría por ejes

A. Visual y responsive
- ¿Hay cortes de texto, solapamientos, desbordes horizontales o elementos
  recortados en algún viewport? Mira en especial la barra del lector, el selector de
  capítulo, el scrubber y la cabecera.
- ¿La jerarquía tipográfica se mantiene entre 320px y 1440px?
- ¿El tema oscuro tiene contrastes y estados coherentes con el claro?
- ¿Los diálogos (Display, compartir, atajos) caben y se comportan bien en móvil?
- ¿La portada comunica qué es el sitio en los primeros 5 segundos?

B. Accesibilidad
- Ejecuta `npm run audit:accessibility` (necesita el preview y un navegador). Si no
  puedes, revisa a mano: contraste de tokens, alt de imágenes, nombres accesibles de
  botones icónicos, foco visible, orden de tabulación, trampa de foco en diálogos,
  cierre con Escape, `prefers-reduced-motion`.
- Verifica teclado: F, flechas, J/K, Home/End, Escape, Cmd/Ctrl+K. ¿Algún atajo
  secuestra la escritura en un campo?
- ¿El lector es usable con lector de pantalla? ¿Los cambios de página se anuncian?
- ¿Hay texto que solo se distinga por color?

C. Contenido y editorial
- Busca erratas y frases rotas en los 165 estudios y en las páginas de texto.
  Revisa títulos duplicados, `studyNumber` repetidos, tags inconsistentes,
  mayúsculas dispares.
- Comprueba coherencia de conteos: 165 estudios, 196 páginas, 9 capítulos,
  "165 editorial studies" en la descripción, %STUDY_COUNT% en las metadatos.
- ¿Hay estudios con `flags: "Rights check"` que se presenten como verificados?
- ¿Las notas y "Try this" aportan algo o son relleno repetido?

D. Lector y comportamiento
- Navegación: página anterior/siguiente, ±10, scrubber, salto por número, capítulos.
- Enlaces antiguos `#page=60` y `#reader`: ¿redirigen bien?
- Estados de carga, error y reintento de imagen: ¿existen y se ven?
- Zoom, Fit y modo Reading: ¿se comportan en móvil y en escritorio?
- ¿El progreso y las colecciones se guardan y se recuperan bien?
- Service worker: está registrado en src/main.tsx con CACHE_NAME
  "portrait-edit-v1". Verifica si puede servir una versión antigua tras un deploy
  (estrategia cache-first, falta de skipWaiting/claim, versión de caché sin subir).
  Si es así, es un defecto de publicación: documenta cómo reproducirlo.

E. Rendimiento y entrega
- Peso del bundle (content-prompts ~182 kB, vendor-react ~219 kB): ¿se puede
  dividir o cargar bajo demanda?
- Imágenes: tamaños, srcset, lazy loading, LCP de la portada.
- Fuentes self-hosted: ¿bloquean el render? ¿Hay FOUT visible?
- ¿El build genera artefactos que ensucian el repo (sitemap, robots,
  imageDimensions.json)? ¿Es esperado?
- Mide con Lighthouse si el navegador lo permite; si no, razona con los tamaños.

F. SEO, rutas y robustez
- Títulos y descripciones por ruta (372 documentos): ¿únicos y correctos?
- Canonical, Open Graph, Twitter card y social-card.png: ¿resuelven?
- sitemap.xml (371 URLs) y robots.txt: ¿coherentes con las rutas reales?
- 404: ¿devuelve el fallback correcto y útil?
- Enlaces externos y PDF del release: ¿responden 200? ¿Hay enlaces sin rel ni
  destino claro?
- ¿Qué pasa con JavaScript desactivado? ¿El <noscript> es útil en portada, lector y
  estudio?

FASE 4 — Informe

Crea `audit/INFORME-AAAA-MM-DD.md` (fecha de hoy) con esta estructura:

1. Resumen ejecutivo: 5-8 líneas. Qué está sano, qué duele más, qué haría primero.
2. Cómo se ve: descripción por pantalla (portada, índice, lector, archivo, estudio,
   about, 404) con las capturas adjuntas y una frase de valoración cada una.
3. Tabla de hallazgos:

   | ID | Sev | Eje | Qué pasa | Evidencia | Impacto | Arreglo propuesto | Esfuerzo |
   |----|-----|-----|----------|-----------|---------|-------------------|----------|

   Severidad: P0 rompe lectura o publicación; P1 defecto visible o funcional en un
   flujo principal; P2 pulido o inconsistencia; P3 mejora opcional.
   Ordena por severidad y, dentro de cada una, por impacto.
4. Lo que está bien y no hay que tocar (para que nadie lo rompa arreglando otra cosa).
5. Hipótesis no verificadas (lo que sospechas pero no pudiste comprobar, y cómo
   comprobarlo).
6. Qué no pude verificar y por qué (red, navegador, permisos).
7. Plan de arreglo: 3 hilos siguientes, cada uno con un prompt listo para pegar,
   acotado a un bloque de hallazgos y con su criterio de verificación.

Cierra con: total de hallazgos por severidad y una frase de veredicto.

ENTREGA
- Haz commit solo del informe en tu rama y abre un PR en borrador titulado
  "audit: informe de auditoría <fecha>". No incluyas arreglos en ese PR.
- Si no puedes abrir PR, deja el informe en el árbol de trabajo y dime la ruta.
- Antes de terminar, responde en el chat: los 5 hallazgos más importantes en una
  línea cada uno, y qué necesitas de mí para verificar el resto.

Empieza por la Fase 0 y no pases a la Fase 1 sin haber reportado el resultado.
```

## FIN DEL PROMPT

## Después de la auditoría

- Revisa el PR del informe y descarta los hallazgos que sean decisiones de diseño.
- Abre un hilo por bloque de arreglo; no mezcles contenido, CSS y rendimiento en el
  mismo PR.
- Tras cada arreglo: `npm run validate && npm run typecheck && npm run build`, y
  comprueba la web publicada cuando Actions termine.
- Si el service worker resulta ser el problema, el arreglo típico es subir la
  versión de caché y usar network-first para el HTML. Que lo confirme la evidencia,
  no la sospecha.
