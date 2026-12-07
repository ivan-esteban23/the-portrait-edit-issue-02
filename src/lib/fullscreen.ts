// Alterna la pantalla completa del documento. No toca Focus: la tecla F es
// exclusiva de Focus (A-05) y la pantalla completa no tiene atajo de teclado.
export function toggleDocumentFullscreen() {
  try {
    if (document.fullscreenElement) {
      const exit = document.exitFullscreen?.();
      if (exit && typeof exit.catch === "function") exit.catch(() => {});
    } else if (document.documentElement.requestFullscreen) {
      const req = document.documentElement.requestFullscreen();
      if (req && typeof req.catch === "function") req.catch(() => {});
    }
  } catch {
    /* fullscreen unsupported or denied (e.g. in tests) */
  }
}
