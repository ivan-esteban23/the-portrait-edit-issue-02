import { useSyncExternalStore } from "react";

/** Preferencia del botón «Animations» del pie. Solo se guarda "off". */
const STORAGE_KEY = "portrait-edit-motion";
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
const MOTION_EVENT = "portrait-edit-motion-change";
/** Respaldo en memoria cuando localStorage está bloqueado o lleno. */
let transientOff: boolean | null = null;

function turnedOff() {
  if (transientOff !== null) return transientOff;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return false;
  }
}
const systemReduces = () => window.matchMedia(REDUCE_QUERY).matches;

export type MotionState = "on" | "off" | "system-off";

/** Estado real en este instante: el sistema manda sobre el botón. */
export function motionState(): MotionState {
  if (systemReduces()) return "system-off";
  return turnedOff() ? "off" : "on";
}
/** Para manejadores y funciones fuera de React. */
export const hayMovimiento = () => motionState() === "on";

export function setMotionEnabled(enabled: boolean) {
  try {
    if (enabled) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, "off");
    transientOff = null;
  } catch {
    transientOff = !enabled;
  }
  syncMotionAttribute();
  window.dispatchEvent(new Event(MOTION_EVENT));
}

/** Refleja el estado en <html data-motion-off> para que el CSS también obedezca. */
export function syncMotionAttribute() {
  document.documentElement.toggleAttribute("data-motion-off", !hayMovimiento());
}

function subscribe(notify: () => void) {
  const update = () => {
    syncMotionAttribute();
    notify();
  };
  const media = window.matchMedia(REDUCE_QUERY);
  media.addEventListener("change", update);
  window.addEventListener("storage", update);
  window.addEventListener(MOTION_EVENT, update);
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("storage", update);
    window.removeEventListener(MOTION_EVENT, update);
  };
}

/**
 * Toda animación consulta este hook. `animar` es falso si el sistema pide menos
 * movimiento o si el lector apagó «Animations» en el pie.
 */
export function usarMovimiento() {
  const estado = useSyncExternalStore(
    subscribe,
    motionState,
    () => "on" as const,
  );
  return { animar: estado === "on", estado };
}
