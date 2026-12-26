import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTheme, type Theme } from "../src/hooks/useTheme";

beforeEach(() => {
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.remove());
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

afterEach(() => vi.unstubAllGlobals());

describe("shared editorial themes", () => {
  it("keeps independently mounted controls in sync in both directions", () => {
    const first = renderHook(() => useTheme());
    const second = renderHook(() => useTheme());
    act(() => first.result.current.setTheme("light"));
    expect(second.result.current.theme).toBe("light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    act(() => second.result.current.setTheme("dark"));
    expect(first.result.current.theme).toBe("dark");
    expect(localStorage.getItem("portrait-edit-theme")).toBe("dark");
    const later = renderHook(() => useTheme());
    expect(later.result.current.theme).toBe("dark");
  });

  it("accepts external preference updates and resets when storage is cleared", () => {
    const first = renderHook(() => useTheme());
    const second = renderHook(() => useTheme());
    act(() =>
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "portrait-edit-theme",
          newValue: "light",
          storageArea: localStorage,
        }),
      ),
    );
    expect(first.result.current.theme).toBe("light");
    expect(second.result.current.theme).toBe("light");
    act(() =>
      window.dispatchEvent(
        new StorageEvent("storage", { key: null, storageArea: localStorage }),
      ),
    );
    expect(first.result.current.theme).toBe("light");
    expect(second.result.current.theme).toBe("light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
  });

  it("ignores other storage keys and session-storage changes", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.setTheme("light"));
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", { key: "unrelated", newValue: "dark" }),
      );
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "portrait-edit-theme",
          newValue: "dark",
          storageArea: sessionStorage,
        }),
      );
      window.dispatchEvent(
        new StorageEvent("storage", { key: null, storageArea: sessionStorage }),
      );
    });
    expect(result.current.theme).toBe("light");
  });

  it("defaults to paper light for invalid preferences and rejects invalid setter values", () => {
    localStorage.setItem("portrait-edit-theme", "invalid");
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("light");
    act(() => result.current.setTheme("dark"));
    act(() => result.current.setTheme("invalid" as Theme));
    expect(result.current.theme).toBe("dark");
    act(() =>
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "portrait-edit-theme",
          newValue: "invalid",
        }),
      ),
    );
    expect(result.current.theme).toBe("light");
  });

  it.each(["blocked", "full"])(
    "retains a %s-storage preference across controls and route mounts",
    (reason) => {
      const first = renderHook(() => useTheme());
      const getItem =
        reason === "blocked"
          ? vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
              throw new Error("blocked");
            })
          : null;
      const setItem = vi
        .spyOn(Storage.prototype, "setItem")
        .mockImplementation(() => {
          throw new Error(reason);
        });
      try {
        act(() => first.result.current.setTheme("light"));
        const second = renderHook(() => useTheme());
        expect(second.result.current.theme).toBe("light");
        expect(document.documentElement).toHaveAttribute("data-theme", "light");
        act(() => second.result.current.setTheme("dark"));
        expect(first.result.current.theme).toBe("dark");
      } finally {
        getItem?.mockRestore();
        setItem.mockRestore();
        act(() => first.result.current.setTheme("dark"));
      }
    },
  );
});

describe("system theme", () => {
  function stubSystem(dark: boolean) {
    const media = Object.assign(new EventTarget(), { matches: dark });
    vi.stubGlobal("matchMedia", (query: string) =>
      query.includes("color-scheme")
        ? media
        : Object.assign(new EventTarget(), { matches: false }),
    );
    return (next: boolean) => {
      media.matches = next;
      act(() => void media.dispatchEvent(new Event("change")));
    };
  }

  it("follows the system until the reader chooses a theme", () => {
    const setSystemDark = stubSystem(true);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("dark");
    setSystemDark(false);
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(localStorage.getItem("portrait-edit-theme")).toBeNull();
    act(() => result.current.setTheme("light"));
    setSystemDark(true);
    expect(result.current.theme).toBe("light");
  });
});

describe("browser toolbar colors", () => {
  const toolbarColors = () =>
    Array.from(
      document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
      (meta) => meta.content,
    );

  it("updates all existing tags and keeps explicit themes independent of the OS", () => {
    for (const scheme of ["light", "dark"]) {
      const meta = document.createElement("meta");
      meta.name = "theme-color";
      meta.media = `(prefers-color-scheme: ${scheme})`;
      document.head.appendChild(meta);
    }
    const { result } = renderHook(() => useTheme());
    expect(toolbarColors()).toEqual(["#ffffff", "#ffffff"]);
    for (const [theme, color] of [
      ["light", "#ffffff"],
      ["dark", "#000000"],
    ] as const) {
      act(() => result.current.setTheme(theme));
      expect(toolbarColors()).toEqual([color, color]);
      expect(toolbarColors()).toEqual([color, color]);
    }
  });

  it("creates a white toolbar color by default on a light system", () => {
    const { unmount } = renderHook(() => useTheme());
    expect(toolbarColors()).toEqual(["#ffffff"]);
    unmount();
    expect(toolbarColors()).toEqual(["#ffffff"]);
  });
});
