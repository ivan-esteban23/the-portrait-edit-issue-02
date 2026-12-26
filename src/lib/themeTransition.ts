import { flushSync } from "react-dom";
import { hayMovimiento } from "@/hooks/usarMovimiento";

const root = () => document.documentElement;
let running = 0;

/**
 * Aplica un cambio de tema sin que cientos de controles animen su color a la
 * vez. Con `origin`, el tema nuevo se extiende en círculo desde ese botón.
 */
export function changeTheme(apply: () => void, origin?: Element | null) {
  const id = ++running;
  root().setAttribute("data-theme-switching", "");
  const finish = () => {
    if (id === running) root().removeAttribute("data-theme-switching");
  };
  if (!origin || !document.startViewTransition || !hayMovimiento()) {
    apply();
    requestAnimationFrame(() => requestAnimationFrame(finish));
    return;
  }
  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  const transition = document.startViewTransition(() => flushSync(apply));
  transition.ready
    .then(() => {
      const style = getComputedStyle(root());
      root().animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration:
            parseFloat(style.getPropertyValue("--duration-theme")) || 420,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* Otra transición la reemplazó: el tema ya quedó aplicado. */
    });
  transition.finished.then(finish, finish);
}
