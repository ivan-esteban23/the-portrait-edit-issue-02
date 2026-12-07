---
description: Elimina un estudio del archivo con todas sus referencias y conteos
argument-hint: <número-de-estudio>
allowed-tools: Read, Edit, Bash(git rm:*), Bash(npm run validate), Bash(git diff:*)
---

Elimina el estudio número `$ARGUMENTS` del archivo de la revista.

Antes de borrar, confirma en una frase qué estudio es (número, título y página) y
espera confirmación si no está claro.

Checklist:

1. `git rm src/content/prompts/issue-02-study-<NNN>.json`.
2. En `src/content/issues/the-prompt-issue/issue.json`:
   - resta 1 a `studies`;
   - actualiza `description` si menciona el total ("165 editorial studies");
   - quita el `id` del estudio de `featured` (debe quedar con 3 elementos);
   - si su número aparece en algún `chapter.featuredStudies`, sustitúyelo por otro
     estudio del mismo rango de páginas (cada capítulo exige exactamente 3).
3. Revisa `src/content/editorialSelections.ts` y `src/content/starterPath.ts`: si el
   número aparece, sustitúyelo por un estudio equivalente del mismo tema.
4. **No borres** `docs/pages/<page>.json` ni `<page>.webp`: el lector conserva el
   contenido impreso y la validación exige las 196 páginas. Tampoco renumeres.
5. Ejecuta `npm run validate` y `npm run typecheck`. Repite hasta que pasen.
6. Muestra `git diff --stat` y un resumen de lo eliminado y lo ajustado.

No elimines el estudio si con ello un capítulo se queda sin estudios suficientes o
si era el `hero` de una selección editorial: propón una alternativa antes.
