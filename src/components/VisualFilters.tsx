import { useRef } from "react";
import { prompts } from "@/content";
import { visualFacets } from "@/lib/visualFilters";
import { matchesArchiveScope, matchesArchiveSearch } from "@/lib/archiveSearch";
import { useMedia } from "@/hooks/useReader";
import { IconText } from "./ui/IconText";
export function VisualFilters({
  search,
  isSaved,
  onChange,
  detailsRef,
}: {
  search: URLSearchParams;
  isSaved: (id: string) => boolean;
  onChange: (params: URLSearchParams) => void;
  detailsRef: React.RefObject<HTMLDetailsElement | null>;
}) {
  const phone = useMedia("(max-width: 700px)"),
    initial = useRef(!phone || visualFacets.some((f) => search.has(f.key)));
  const active = visualFacets.flatMap((f) =>
    f.options
      .filter((o) => search.get(f.key) === o.id)
      .map((o) => ({ key: f.key, title: o.title })),
  );
  function preset(id: string) {
    const next = new URLSearchParams(search);
    for (const key of [
      "q",
      "tag",
      "model",
      "ar",
      "selection",
      "saved",
      ...visualFacets.map((f) => f.key),
    ])
      next.delete(key);
    const values: Record<string, Record<string, string>> = {
      "soft-studio": { light: "soft", setting: "studio" },
      "full-frame": { frame: "full" },
      "night-color": { light: "night", palette: "accent" },
    };
    for (const [key, value] of Object.entries(values[id])) next.set(key, value);
    onChange(next);
  }
  function toggle(key: string, id: string) {
    const next = new URLSearchParams(search);
    if (next.get(key) === id) next.delete(key);
    else next.set(key, id);
    onChange(next);
  }
  return (
    <section
      className="visual-filter-panel"
      aria-labelledby="visual-filter-title"
    >
      <div className="visual-filter-heading">
        <div>
          <p className="eyebrow">Find your visual direction</p>
          <h2 id="visual-filter-title">
            Follow the light.
            <br />
            Find the frame.
          </h2>
        </div>
        <p>
          Choose lighting, framing, background, and palette from the qualities
          described in each original prompt. Combine categories to narrow your
          view.
        </p>
      </div>
      <div className="visual-shortcuts">
        <span>Try a starting point</span>
        <button type="button" onClick={() => preset("soft-studio")}>
          Soft studio
        </button>
        <button type="button" onClick={() => preset("full-frame")}>
          Full-length fashion
        </button>
        <button type="button" onClick={() => preset("night-color")}>
          Night color
        </button>
      </div>
      <details
        ref={detailsRef}
        className="visual-filter-details"
        open={initial.current}
      >
        <summary>
          Visual filters {active.length ? `(${active.length} selected)` : ""}
          <span aria-hidden="true">+</span>
        </summary>
        <div className="visual-facet-grid">
          {visualFacets.map((f) => (
            <fieldset key={f.key}>
              <legend>{f.title}</legend>
              {f.options.map((o) => {
                const scope = new URLSearchParams(search);
                scope.delete(f.key);
                const count = prompts.filter(
                  (p) =>
                    matchesArchiveScope(p, scope, isSaved) &&
                    matchesArchiveSearch(p, search.get("q") || "") &&
                    o.test(p),
                ).length;
                const selected = search.get(f.key) === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={selected}
                    disabled={!count && !selected}
                    onClick={() => toggle(f.key, o.id)}
                  >
                    <span>{o.title}</span>
                    <span className="visual-count">{count}</span>
                  </button>
                );
              })}
            </fieldset>
          ))}
        </div>
      </details>
      <p className="visual-source-note">
        Indexed from prompt descriptions. A study may fit more than one quality;
        an unmentioned quality is left unclassified.
      </p>
      {active.length > 0 && (
        <div
          className="active-visual-filters"
          aria-label="Active visual filters"
        >
          {active.map((a) => (
            <button
              type="button"
              key={a.key}
              aria-label={`Remove ${a.title} visual filter`}
              onClick={() => toggle(a.key, search.get(a.key)!)}
            >
              <IconText>{a.title}</IconText> ×
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
