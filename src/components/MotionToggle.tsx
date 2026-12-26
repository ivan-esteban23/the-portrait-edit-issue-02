import { setMotionEnabled, usarMovimiento } from "@/hooks/usarMovimiento";

const LABELS = {
  on: "On",
  off: "Off",
  "system-off": "Off on your device",
} as const;

export function MotionToggle() {
  const { animar, estado } = usarMovimiento();
  const lockedBySystem = estado === "system-off";
  return (
    <button
      type="button"
      className="motion-toggle"
      aria-pressed={animar}
      aria-disabled={lockedBySystem || undefined}
      title={
        lockedBySystem
          ? "Your device asks for reduced motion. Change it in your system settings."
          : undefined
      }
      onClick={() => {
        if (!lockedBySystem) setMotionEnabled(!animar);
      }}
    >
      Animations: <span>{LABELS[estado]}</span>
    </button>
  );
}
