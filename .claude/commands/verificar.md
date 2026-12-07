---
description: Verifica el proyecto antes de publicar (validate, typecheck y build)
argument-hint: "[rápido|completo]"
allowed-tools: Bash(npm run validate), Bash(npm run typecheck), Bash(npm run build), Bash(npm test)
---

Verifica el estado del proyecto y reporta en español, sin publicar nada.

Si `$ARGUMENTS` es `rápido` o está vacío, ejecuta:

1. `npm run validate`
2. `npm run typecheck`

Si `$ARGUMENTS` es `completo`, ejecuta además:

3. `npm run build`

Reglas:

- Si algo falla, muestra el mensaje exacto (archivo y campo) y explica la causa
  probable según `CLAUDE.md`. No edites archivos para "pasar" la validación.
- Si todo pasa, resume: estudios, páginas y assets validados, y el resultado del
  build (tamaño de `dist/` si aplica).
- Termina con una línea: `LISTO PARA PUBLICAR` o `HAY FALLOS`.
