---
description: Publica los cambios en GitHub y sigue el despliegue a Pages
argument-hint: "<mensaje de commit>"
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*), Bash(gh run:*), Bash(npm run validate), Bash(npm run typecheck)
---

Publica el trabajo actual en `main` y verifica el despliegue.

1. `git status` y `git diff --stat`: muestra qué se va a publicar.
2. Si hay cambios, ejecuta `npm run validate` y `npm run typecheck`. Si fallan,
   detente y explica el fallo; no publiques.
3. `git add -A` y commit con el mensaje `$ARGUMENTS` (o uno descriptivo en español si
   está vacío). Usa el formato `tipo: resumen` (`fix:`, `feat:`, `content:`, `docs:`).
4. `git push origin main`.
5. Informa: el push dispara `.github/workflows/deploy.yml` (typecheck, tests, build,
   Playwright y deploy). Sigue el run con `gh run watch` si `gh` está disponible; si
   no, indica la URL de Actions:
   https://github.com/ivan-esteban23/the-portrait-edit-issue-02/actions
6. Al terminar el run, comprueba la web publicada y recuerda que puede tardar unos
   minutos en propagarse.

Nunca uses `git push --force` ni reescribas `main`.
