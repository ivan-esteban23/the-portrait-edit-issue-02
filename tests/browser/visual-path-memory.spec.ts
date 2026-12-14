import { openArchiveFilters } from "./helpers/archive-filters";
import { expect, test } from "@playwright/test";
import { starterPath } from "../../src/content/starterPath";
import portrait from "../../src/content/prompts/issue-02-study-004.json" with { type: "json" };
const noOverflow = async (page: import("@playwright/test").Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
test("visual qualities combine, update counts, scope search and clear cleanly", async ({
  page,
}) => {
  await page.goto("prompts");
  await openArchiveFilters(page);
  await page.locator(".visual-filter-details>summary").click();
  const visual = page.getByRole("region", {
    name: "Follow the light. Find the frame.",
  });
  await page.getByRole("button", { name: "Soft studio", exact: true }).click();
  await expect(page).toHaveURL(/light=soft.*setting=studio/);
  await expect(page.locator(".archive-grid .study-card")).not.toHaveCount(0);
  const disclosure = page.locator(".visual-filter-details");
  if (!(await disclosure.getAttribute("open"))) {
    if (!(await disclosure.evaluate((node: HTMLDetailsElement) => node.open)))
      await disclosure.locator("summary").click();
  }
  await expect(
    visual
      .locator(".visual-facet-grid")
      .getByRole("button", { name: /^Soft \/ diffused/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("searchbox", { name: "Search", exact: true })
    .fill("004");
  await expect(page.locator(".results-count")).toHaveText("1 study");
  await page
    .getByRole("button", { name: "Suggestions ↗", exact: true })
    .click();

  await expect(page.getByRole("dialog")).toContainText("Soft / diffused");
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", {
      name: "Remove Soft / diffused visual filter",
      exact: true,
    })
    .click();
  await expect(page).not.toHaveURL(/light=soft/);
  await expect(page).toHaveURL(/setting=studio/);
  await page
    .getByRole("button", { name: "Reset all filters", exact: true })
    .click();
  await expect(page.locator(".results-count")).toHaveText("165 studies");
  await openArchiveFilters(page);
  await page.locator(".visual-filter-details>summary").click();
  await page.getByRole("button", { name: "Soft studio", exact: true }).click();
  await page
    .getByRole("button", {
      name: "Remove Soft / diffused visual filter",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", {
      name: "Remove Plain backdrop visual filter",
      exact: true,
    })
    .click();
  await expect(page).not.toHaveURL(/light=|setting=/);
  await expect(page.locator(".results-count")).toHaveText("165 studies");
  await noOverflow(page);
});
test("archive return, reload and navigation restore filters, last portrait and scroll", async ({
  page,
}) => {
  await page.goto("prompts?light=soft&setting=studio&sort=title");
  const details = page.locator(".visual-filter-details");
  await details.locator("summary").click();
  await expect(details).not.toHaveAttribute("open");
  const card = page.locator(".archive-grid a[data-study-id]").nth(3);
  await card.scrollIntoViewIfNeeded();
  await card.focus();
  const id = await card.getAttribute("data-study-id"),
    scroll = await page.evaluate(() => scrollY);
  await card.press("Enter");
  await expect(page.locator(".standalone-study")).toBeVisible();
  await page
    .getByRole("link", { name: "← Prompt archive", exact: true })
    .click();
  await expect(page).toHaveURL(/light=soft&setting=studio&sort=title$/);
  await expect(card).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(scroll);
  await expect(page.locator(".is-last-viewed")).toHaveCount(1);
  await page.reload();
  await expect(card).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(scroll);
  await page
    .getByRole("navigation", { name: "Publication", exact: true })
    .getByRole("link", { name: "Home", exact: true })
    .click();
  await page
    .getByRole("navigation", { name: "Publication", exact: true })
    .getByRole("link", { name: "Archive", exact: true })
    .click();
  await expect(page).toHaveURL(/light=soft&setting=studio&sort=title$/);
  await expect(card).toBeFocused();
  await page.goto("prompts?light=night");
  await expect(page).toHaveURL(/light=night$/);
  await expect(page.locator(".archive-grid .study-card")).toHaveCount(4);
  await page.getByRole("button", { name: "Start fresh", exact: false }).click();
  await expect(page.locator(".results-count")).toHaveText("165 studies");
  await expect(page.locator(".is-last-viewed")).toHaveCount(0);
  await noOverflow(page);
  expect(id).toBeTruthy();
});
test("guided path preserves original text, saves studies and leads into the archive", async ({
  page,
  request,
}) => {
  await page.goto("./");
  await page
    .locator(".editorial-start")
    .getByRole("link", { name: "Start here ↗", exact: true })
    .click();
  await expect(page.locator(".starter-directory-grid article")).toHaveCount(4);
  await page
    .getByRole("link", { name: "Begin the guided path ↗", exact: true })
    .click();
  for (let i = 0; i < 4; i++) {
    const step = starterPath[i];
    await expect(page.locator("h1")).toHaveText(step.title);
    await expect(page.locator(".starter-language blockquote")).toHaveText(
      step.excerpt,
    );
    await expect(
      page.locator(".starter-progress [aria-current=step]"),
    ).toHaveAttribute("href", new RegExp(`/start/${i + 1}$`));
    await noOverflow(page);
    if (i === 0) {
      await page.locator(".starter-original summary").click();
      await expect(page.locator(".starter-original>p")).toHaveText(
        portrait.prompt,
      );
      await page
        .getByRole("button", { name: "Save this study +", exact: true })
        .click();
      await expect(
        page.getByRole("button", { name: "Saved ✓", exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      await page
        .getByRole("link", { name: "Open the complete study ↗", exact: true })
        .click();
      await expect(page.locator(".starter-study-trail")).toBeVisible();
      await page
        .getByRole("link", { name: "← Back to the guided step", exact: true })
        .click();
    }
    await page.locator(".starter-next .button").click();
  }
  await expect(page.locator(".starter-takeaways article")).toHaveCount(4);
  await page
    .getByRole("link", { name: "Explore all 165 studies ↗", exact: true })
    .click();
  await expect(page.locator(".results-count")).toHaveText("165 studies");
  expect((await request.get("start/3/")).status()).toBe(200);
});
