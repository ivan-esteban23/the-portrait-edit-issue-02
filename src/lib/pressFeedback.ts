import { hayMovimiento } from "@/hooks/usarMovimiento";

const PRESSABLE = "button, .button, [data-press]";
const PRESSED_SCALE = 0.97;
/** En controles anchos el 3 % serían muchos píxeles: se limita el encogimiento. */
const MAX_SHRINK_PX = 6;

/**
 * Los botones se hunden al apretar y vuelven con resorte. Un solo oyente anima
 * la propiedad `scale`, así que no altera la maquetación ni pisa los
 * `transform` o `transition` propios de cada control.
 */
export function installPressFeedback(root: Document = document) {
  let release: (() => void) | null = null;
  const press = (event: PointerEvent) => {
    release?.();
    if (event.button !== 0 || !hayMovimiento()) return;
    const control = (event.target as Element | null)?.closest?.<HTMLElement>(
      PRESSABLE,
    );
    if (!control?.animate || control.matches(":disabled, [aria-disabled=true]"))
      return;
    const width = control.offsetWidth || 1;
    const scale = Math.max(PRESSED_SCALE, 1 - MAX_SHRINK_PX / width);
    const down = control.animate([{ scale: 1 }, { scale }], {
      duration: 90,
      easing: "ease-out",
      fill: "forwards",
    });
    release = () => {
      release = null;
      const current = getComputedStyle(control).scale;
      down.cancel();
      if (!hayMovimiento()) return;
      control.animate(
        [{ scale: current === "none" ? scale : current }, { scale: 1 }],
        { duration: 420, easing: springEasing() },
      );
    };
  };
  const end = () => release?.();
  root.addEventListener("pointerdown", press, { passive: true });
  root.addEventListener("pointerup", end, { passive: true });
  root.addEventListener("pointercancel", end, { passive: true });
  return () => {
    root.removeEventListener("pointerdown", press);
    root.removeEventListener("pointerup", end);
    root.removeEventListener("pointercancel", end);
  };
}

let easing: string | null = null;
/** Lee el resorte de los tokens; los navegadores sin linear() usan ease-out. */
function springEasing() {
  if (easing !== null) return easing;
  const token = getComputedStyle(document.documentElement)
    .getPropertyValue("--ease-spring")
    .trim();
  easing =
    token && CSS.supports("transition-timing-function", token)
      ? token
      : "ease-out";
  return easing;
}
