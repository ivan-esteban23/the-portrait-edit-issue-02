import type { Issue } from "./schema";
import { assetUrl } from "@/lib/assetUrl";
export { assetUrl } from "@/lib/assetUrl";
export const issues = Object.values(
  import.meta.glob<Issue>("./issues/*/issue.json", {
    eager: true,
    import: "default",
  }),
);
const requiredIssue = issues.find((issue) => issue.slug === "the-prompt-issue");
if (!requiredIssue) {
  throw new Error(
    'Unable to load The Portrait Edit: required issue "the-prompt-issue" is missing from src/content/issues/.',
  );
}
export const currentIssue = requiredIssue;

/**
 * Archive cards use build-generated WebP renditions in production. The original
 * reference remains the source in development and on the study detail page.
 */
export const cardImageUrl = (path: string) => {
  if (import.meta.env.DEV) return assetUrl(path);
  const filename = path.split("/").pop();
  if (!filename) return assetUrl(path);
  return assetUrl(`references/cards/${filename}.webp`);
};
export const readerPath = (slug: string, page = 1) =>
  `/issues/${slug}/pages/${page}`;
export function chapterAt(issue: typeof currentIssue, page: number) {
  return (
    issue.chapters.find((c) => page >= c.startPage && page <= c.endPage) ?? {
      title: "Front matter",
      startPage: 1,
      endPage: issue.chapters[0].startPage - 1,
    }
  );
}

/** Carta del editor, glosario y contenidos: texto denso que en móvil se lee mal como imagen. */
export const isSmallPrintPage = (page: number) => page >= 2 && page <= 13;

/** Human label for pages that have no study record (text-mode fallback). */
export function pageEyebrow(issue: typeof currentIssue, page: number) {
  if (page === 1) return "Cover";
  if (page === 2) return "Editor's letter";
  if (page === 3 || page === 4) return "Glossary";
  if (page >= 5 && page <= 13) {
    const chapter = issue.chapters[page - 5];
    return chapter ? `Contents · ${chapter.title}` : "Contents";
  }
  return chapterAt(issue, page).title;
}
