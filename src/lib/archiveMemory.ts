import { readArchiveContext, type ArchiveContext } from "./archiveNavigation";
export const ARCHIVE_MEMORY_KEY = "portrait-edit-archive-memory-v1";
export interface ArchiveMemoryView extends ArchiveContext {
  anchorId?: string;
  anchorOffset?: number;
  visualOpen?: boolean;
  /** Panel "Filters" del archivo en móvil. */
  filtersOpen?: boolean;
  viewportWidth?: number;
}
export function archiveQuery(search: string) {
  const input = new URLSearchParams(search),
    out = new URLSearchParams();
  for (const key of [
    "q",
    "tag",
    "model",
    "ar",
    "saved",
    "selection",
    "sort",
    "light",
    "frame",
    "setting",
    "palette",
  ]) {
    const value = input.get(key);
    if (value) out.set(key, value.slice(0, 200));
  }
  out.sort();
  return out.size ? "?" + out : "";
}
export function readArchiveMemory(): ArchiveMemoryView[] {
  try {
    const raw = JSON.parse(localStorage.getItem(ARCHIVE_MEMORY_KEY) || "null");
    if (raw?.version !== 1 || !Array.isArray(raw.views)) return [];
    return raw.views.slice(0, 12).flatMap((value: unknown) => {
      const base = readArchiveContext(value);
      if (!base) return [];
      const extra = value as ArchiveMemoryView;
      return [
        {
          ...base,
          search: archiveQuery(base.search),
          scrollY: Math.min(base.scrollY, 1e7),
          anchorId:
            typeof extra.anchorId === "string" ? extra.anchorId : undefined,
          anchorOffset: Number.isFinite(extra.anchorOffset)
            ? extra.anchorOffset
            : undefined,
          visualOpen:
            typeof extra.visualOpen === "boolean"
              ? extra.visualOpen
              : undefined,
          filtersOpen:
            typeof extra.filtersOpen === "boolean"
              ? extra.filtersOpen
              : undefined,
          viewportWidth: Number.isFinite(extra.viewportWidth)
            ? extra.viewportWidth
            : undefined,
        },
      ];
    });
  } catch {
    return [];
  }
}
export const archiveMemoryView = (search: string) =>
  readArchiveMemory().find((v) => v.search === archiveQuery(search));
export function saveArchiveMemory(view: ArchiveMemoryView) {
  const next = { ...view, search: archiveQuery(view.search) };
  try {
    localStorage.setItem(
      ARCHIVE_MEMORY_KEY,
      JSON.stringify({
        version: 1,
        views: [
          next,
          ...readArchiveMemory().filter((v) => v.search !== next.search),
        ].slice(0, 12),
      }),
    );
  } catch {
    /* Navigation works when browser storage is unavailable. */
  }
}
export function clearArchiveMemory() {
  try {
    localStorage.removeItem(ARCHIVE_MEMORY_KEY);
  } catch {
    /* Browser-local memory is optional. */
  }
}
