import { beforeEach, describe, it, expect, vi } from "vitest";
import {
  ARCHIVE_MEMORY_KEY,
  archiveQuery,
  readArchiveMemory,
  saveArchiveMemory,
  archiveMemoryView,
  clearArchiveMemory,
} from "@/lib/archiveMemory";
beforeEach(() => localStorage.clear());
describe("browser-local archive memory", () => {
  it("restores independent views regardless of query parameter order", () => {
    saveArchiveMemory({
      search: "?setting=studio&light=soft",
      scrollY: 420,
      studyId: "study-a",
      tagsExpanded: true,
      anchorId: "study-a",
      anchorOffset: -20,
      viewportWidth: 390,
      visualOpen: false,
    });
    saveArchiveMemory({
      search: "?light=night",
      scrollY: 180,
      studyId: "study-b",
      tagsExpanded: false,
    });
    expect(readArchiveMemory()[0].studyId).toBe("study-b");
    expect(archiveMemoryView("?light=soft&setting=studio")).toMatchObject({
      scrollY: 420,
      studyId: "study-a",
      visualOpen: false,
      anchorOffset: -20,
    });
    expect(archiveQuery("?q=a&unknown=ignored&sort=title")).toBe(
      "?q=a&sort=title",
    );
  });
  it("keeps a bounded history and clears it without removing saved studies", () => {
    localStorage.setItem("portrait-edit-saved", '["study-a"]');
    for (let n = 0; n < 20; n++)
      saveArchiveMemory({
        search: `?q=${n}`,
        scrollY: n,
        studyId: "a",
        tagsExpanded: false,
      });
    expect(readArchiveMemory()).toHaveLength(12);
    clearArchiveMemory();
    expect(readArchiveMemory()).toEqual([]);
    expect(localStorage.getItem("portrait-edit-saved")).toBe('["study-a"]');
  });
  it("ignores malformed snapshots and tolerates blocked browser storage", () => {
    localStorage.setItem(
      ARCHIVE_MEMORY_KEY,
      JSON.stringify({
        version: 1,
        views: [
          { search: "?q=bad", scrollY: -5, studyId: "a", tagsExpanded: false },
        ],
      }),
    );
    expect(readArchiveMemory()).toEqual([]);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw Error("Quota exceeded");
    });
    expect(() =>
      saveArchiveMemory({
        search: "",
        scrollY: 0,
        studyId: "",
        tagsExpanded: false,
      }),
    ).not.toThrow();
  });
});
