---
description: Corrige el texto de un estudio en el prompt, el registro publicado y el manifiesto
argument-hint: <número-de-estudio> "<texto o corrección>"
allowed-tools: Read, Edit, Bash(node scripts/update-preserved-hash.mjs:*), Bash(npm run validate), Bash(npm run typecheck), Bash(git diff:*)
---

Corrige el estudio indicado en `$ARGUMENTS` (número primero, luego la corrección).

Procedimiento obligatorio:

1. Abre `src/content/prompts/issue-02-study-<NNN>.json` y localiza el campo que hay
   que corregir (`prompt`, `title`, `workingNotes`, `tryThis`, `style` o `source`).
   Comparte primero el texto actual y la corrección propuesta si la instrucción es
   ambigua.
2. Aplica el cambio en el JSON del estudio.
3. Abre `docs/pages/<page>.json` (el valor de `page` del estudio) y aplica el mismo
   cambio en `study.<campo>`. Revisa también el campo `text`: si el fragmento
   aparece ahí (título, bloque IMAGE PROMPT, notas, "Try this"), corrígelo igual;
   de lo contrario la vista Reading seguirá mostrando la errata.
4. Ejecuta `node scripts/update-preserved-hash.mjs docs/pages/<page>.json`.
5. Ejecuta `npm run validate` y `npm run typecheck`.
6. Muestra un `git diff --stat` y resume qué cambió y en qué archivos.

No toques `legacy/asset-sha256.json` a mano ni regeneres el manifiesto completo.
No cambies el número de estudio, el `id` ni el `page`. Si la corrección afecta a
varios estudios, repite el procedimiento para cada uno.
