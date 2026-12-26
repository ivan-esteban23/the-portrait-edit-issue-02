import { useCallback, useEffect, useState } from "react";
import { changeTheme } from "@/lib/themeTransition";

export type Theme = "light" | "dark";

const STORAGE_KEY = "portrait-edit-theme";
const THEME_COLORS: Record<Theme, string> = {
  light: "#ffffff",
  dark: "#000000",
};
const THEME_EVENT = "portrait-edit-theme-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";
let transientTheme: Theme | null = null;

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}
const systemTheme = (): Theme =>
  window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
/** The reader's explicit choice, or null while the site follows the system. */
function chosenTheme(): Theme | null {
  if (transientTheme !== null) return transientTheme;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}
const readTheme = (): Theme => chosenTheme() ?? systemTheme();

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const color = THEME_COLORS[theme];
  const tags = document.querySelectorAll<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (tags.length) {
    tags.forEach((meta) => meta.setAttribute("content", color));
  } else {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = color;
    document.head.appendChild(meta);
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(readTheme);

  const setTheme = useCallback((newTheme: Theme, origin?: Element | null) => {
    if (!isTheme(newTheme)) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, newTheme);
      transientTheme = null;
    } catch {
      /* Preserve the preference across route mounts when storage is blocked or full. */
      transientTheme = newTheme;
    }
    // Every mounted control, this one included, updates from the same event.
    changeTheme(() => {
      setThemeState(newTheme);
      window.dispatchEvent(
        new CustomEvent<Theme>(THEME_EVENT, { detail: newTheme }),
      );
    }, origin);
  }, []);

  useEffect(() => {
    const syncLocal = (event: Event) => {
      const value: unknown = (event as CustomEvent).detail;
      if (isTheme(value)) setThemeState(value);
    };
    const syncStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      try {
        if (event.storageArea && event.storageArea !== window.localStorage)
          return;
      } catch {
        return;
      }
      transientTheme = null;
      setThemeState(isTheme(event.newValue) ? event.newValue : systemTheme());
    };
    const syncSystem = () => {
      if (chosenTheme() === null)
        changeTheme(() => setThemeState(systemTheme()));
    };
    const system = window.matchMedia(DARK_QUERY);
    system.addEventListener("change", syncSystem);
    window.addEventListener(THEME_EVENT, syncLocal);
    window.addEventListener("storage", syncStorage);
    return () => {
      system.removeEventListener("change", syncSystem);
      window.removeEventListener(THEME_EVENT, syncLocal);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  useEffect(() => applyTheme(theme), [theme]);

  return { theme, setTheme };
}
