---
description: Guía para despublicar o eliminar por completo el sitio de GitHub Pages
argument-hint: "[ocultar|eliminar]"
allowed-tools: Read, Bash(git log:*), Bash(git remote -v)
---

Explica cómo despublicar el sitio. **No ejecutes ninguna de estas acciones sin
confirmación explícita del usuario**: afectan al sitio en producción y no se
arreglan con un commit.

Contexto: el sitio es un proyecto de GitHub Pages servido desde
`.github/workflows/deploy.yml` (artefacto de Actions), no desde la rama `main`.

### Opción A — Ocultar la web sin borrar el repo (reversible)

1. GitHub → repo → **Settings → Pages**.
2. En **Source**, selecciona **None** y guarda.
3. La URL deja de servir el sitio en uno o dos minutos. El repositorio, el historial
   y los releases permanecen intactos.
4. Para volver a publicar: **Source → GitHub Actions** y lanza el workflow
   `Build and deploy publication` con **Run workflow**.

### Opción B — Eliminar el repositorio (irreversible)

1. GitHub → repo → **Settings → General → Danger Zone → Delete this repository**.
2. Escribe el nombre completo `ivan-esteban23/the-portrait-edit-issue-02` para
   confirmar.
3. Se borran código, issues, Actions y el sitio. El PDF del release también
   desaparece, así que descárgalo antes si lo quieres conservar.

### Lo que NO despublica

- `git rm index.html` o dejar el repo vacío: Pages sigue activo y sirve un 404.
- Poner el repo en privado: según el plan, Pages puede dejar de servir, pero no es
  un mecanismo fiable ni documentado como "despublicar".
- Borrar la rama `main`: el workflow falla, pero el último artefacto desplegado
  puede seguir sirviéndose.

Si `$ARGUMENTS` es `eliminar`, detalla la Opción B y pide confirmación escrita antes
de cualquier paso. Si es `ocultar` o está vacío, recomienda la Opción A.
