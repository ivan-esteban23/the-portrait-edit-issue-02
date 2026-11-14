import { describe, it, expect } from "vitest";
import { prompts } from "@/content";
import { visualFacets, visualMatches } from "@/lib/visualFilters";
import { matchesArchiveScope } from "@/lib/archiveSearch";
import { starterPath } from "@/content/starterPath";
describe("visual archive and guided path", () => {
  it("indexes all approved filter choices from published prompt language", () => {
    expect(visualFacets.map((f) => f.key)).toEqual([
      "light",
      "frame",
      "setting",
      "palette",
    ]);
    for (const facet of visualFacets)
      for (const option of facet.options) {
        const params = new URLSearchParams({ [facet.key]: option.id }),
          expected = prompts.filter(option.test);
        expect(expected.length).toBeGreaterThan(0);
        expect(
          prompts
            .filter((p) => matchesArchiveScope(p, params, () => false))
            .map((p) => p.id),
        ).toEqual(expected.map((p) => p.id));
      }
  });
  it("combines visual filters with archive search scope and saved membership", () => {
    const p = prompts.find((p) => p.studyNumber === 4)!;
    expect(
      visualMatches(
        p,
        new URLSearchParams("light=soft&setting=studio&frame=upper"),
      ),
    ).toBe(true);
    expect(visualMatches(p, new URLSearchParams("light=night"))).toBe(false);
    expect(
      matchesArchiveScope(
        p,
        new URLSearchParams("light=soft&saved=1"),
        () => false,
      ),
    ).toBe(false);
    expect(
      matchesArchiveScope(
        p,
        new URLSearchParams("light=soft&saved=1"),
        () => true,
      ),
    ).toBe(true);
    expect(visualMatches(p, new URLSearchParams("light=invalid"))).toBe(true);
  });
  it("preserves exact source excerpts for the four selected studies", () => {
    expect(starterPath.map((s) => s.number)).toEqual([4, 13, 16, 2]);
    for (const step of starterPath) {
      const p = prompts.find((p) => p.studyNumber === step.number)!;
      expect(p.prompt).toContain(step.excerpt);
      expect(
        prompts.filter((p) =>
          visualMatches(p, new URLSearchParams(step.archive)),
        ).length,
      ).toBeGreaterThan(0);
    }
  });
});
