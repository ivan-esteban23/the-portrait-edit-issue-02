import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { useNavigationType } from "react-router-dom";
import {
  archiveQuery,
  archiveMemoryView,
  saveArchiveMemory,
  type ArchiveMemoryView,
} from "@/lib/archiveMemory";
export function useArchiveMemory({
  search,
  locationKey,
  root,
  searchInput,
  visualDetails,
  tagsExpanded,
  filtersOpen,
  restoreFiltersOpen,
  restore,
}: {
  search: string;
  locationKey: string;
  root: RefObject<HTMLElement | null>;
  searchInput: RefObject<HTMLInputElement | null>;
  visualDetails: RefObject<HTMLDetailsElement | null>;
  tagsExpanded: boolean;
  filtersOpen: boolean;
  restoreFiltersOpen: (open: boolean) => void;
  restore: ArchiveMemoryView | null;
}) {
  const navigationType = useNavigationType(),
    mounted = useRef(false),
    generation = useRef(0),
    restoring = useRef(false),
    paused = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = useRef({ search, tagsExpanded, filtersOpen });
  current.current = { search, tagsExpanded, filtersOpen };
  const snapshot = (studyId?: string) => {
    if (paused.current || restoring.current || !root.current) return;
    const old = archiveMemoryView(current.current.search),
      links = Array.from(
        root.current.querySelectorAll<HTMLAnchorElement>("a[data-study-id]"),
      ),
      anchor = links.find((link) => {
        const rect = link.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < innerHeight;
      });
    saveArchiveMemory({
      search: current.current.search,
      scrollY: Math.max(0, window.scrollY),
      studyId: studyId ?? old?.studyId ?? "",
      tagsExpanded: current.current.tagsExpanded,
      anchorId: anchor?.dataset.studyId,
      anchorOffset: anchor?.getBoundingClientRect().top,
      viewportWidth: innerWidth,
      visualOpen: visualDetails.current?.open,
      filtersOpen: current.current.filtersOpen,
    });
  };
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;
  useLayoutEffect(() => {
    const shouldRestore = !mounted.current || navigationType === "POP";
    mounted.current = true;
    paused.current = false;
    const token = ++generation.current;
    restoring.current = shouldRestore && !!restore;
    if (!restoring.current || !restore) return;
    if (visualDetails.current && typeof restore.visualOpen === "boolean")
      visualDetails.current.open = restore.visualOpen;
    // El panel "Filters" (móvil) vuelve al estado guardado antes de restaurar el scroll.
    const panelOpen = restore.filtersOpen ?? restore.visualOpen;
    if (typeof panelOpen === "boolean") restoreFiltersOpen(panelOpen);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (token !== generation.current || !restoring.current) return;
        const links = Array.from(
            root.current?.querySelectorAll<HTMLAnchorElement>(
              "a[data-study-id]",
            ) || [],
          ),
          anchor = links.find(
            (link) => link.dataset.studyId === restore.anchorId,
          ),
          target = links.find(
            (link) => link.dataset.studyId === restore.studyId,
          );
        const move = () => {
          if (token !== generation.current || !restoring.current) return;
          const y =
            anchor &&
            restore.viewportWidth !== innerWidth &&
            Number.isFinite(restore.anchorOffset)
              ? window.scrollY +
                anchor.getBoundingClientRect().top -
                restore.anchorOffset!
              : restore.scrollY;
          window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
        };
        move();
        (target ?? searchInput.current)?.focus({ preventScroll: true });
        const finish = () => {
          move();
          if (token === generation.current) {
            restoring.current = false;
            snapshotRef.current();
          }
        };
        if (document.fonts?.ready) document.fonts.ready.then(finish);
        else finish();
      });
    });
    return () => {
      generation.current++;
      restoring.current = false;
      cancelAnimationFrame(frame);
    };
  }, [locationKey]);
  useEffect(() => {
    const save = () => snapshotRef.current(),
      scroll = () => {
        if (restoring.current) return;
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(save, 160);
      };
    const cancel = () => {
      if (restoring.current) {
        generation.current++;
        restoring.current = false;
      }
    };
    const click = (event: MouseEvent) => {
      if ((event.target as Element)?.closest?.("a[href]")) save();
    };
    const visibility = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("click", click, true);
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
      window.addEventListener(type, cancel, { passive: true });
    return () => {
      if (timer.current) clearTimeout(timer.current);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("click", click, true);
      for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
        window.removeEventListener(type, cancel);
    };
  }, []);
  return {
    remember: (id?: string) => snapshotRef.current(id),
    pause: () => {
      paused.current = true;
      generation.current++;
      restoring.current = false;
      if (timer.current) clearTimeout(timer.current);
    },
  };
}
