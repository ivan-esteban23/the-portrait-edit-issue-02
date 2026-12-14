import { expect, test } from "@playwright/test";

// Tercera tanda de diseño: panel "Filters" del archivo en móvil, cabecera del
// lector unificada y aviso "Read as text" en páginas de letra pequeña.
test.beforeEach(({}, info) => {
  test.skip(
    info.project.name !== "phone-light",
    "Each case sets its own viewport; one project is enough.",
  );
});

test("phone archive groups its disclosures behind one Filters panel", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("prompts");
  const panel = page.getByRole("button", { name: /^Filters/ });
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText(/^More filters/)).toBeHidden();
  await expect(page.getByText("Archive tools", { exact: true })).toBeHidden();
  // Cerrado, el panel ocupa una sola fila compacta y los retratos siguen en la primera pantalla.
  const toggleHeight = await panel.evaluate(
    (n) => n.getBoundingClientRect().height,
  );
  expect(toggleHeight).toBeLessThanOrEqual(48);
  const firstCard = page.locator(".archive-grid .study-card").first();
  const top = await firstCard.evaluate((n) => n.getBoundingClientRect().top);
  expect(top).toBeLessThan(844);

  await panel.click();
  await expect(panel).toHaveAttribute("aria-expanded", "true");
  for (const label of ["Explore themes", "Archive tools"])
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  await expect(page.getByText(/^More filters/)).toBeVisible();

  // Los filtros siguen escribiendo en la URL y el panel muestra el recuento.
  await page.getByText(/^More filters/).click();
  await page
    .getByRole("combobox", { name: "Style / tag" })
    .selectOption("regal");
  await expect(page).toHaveURL(/tag=regal/);
  await expect(panel).toHaveAccessibleName("Filters (1)");
});

test("phone archive remembers the Filters panel with scroll and focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("prompts?sort=title");
  const panel = page.getByRole("button", { name: /^Filters/ });
  await panel.click();
  await expect(panel).toHaveAttribute("aria-expanded", "true");
  const card = page.locator(".archive-grid a[data-study-id]").nth(3);
  await card.scrollIntoViewIfNeeded();
  await card.focus();
  const scroll = await page.evaluate(() => scrollY);
  await card.press("Enter");
  await expect(page.locator(".standalone-study")).toBeVisible();
  await page
    .getByRole("link", { name: "← Prompt archive", exact: true })
    .click();
  await expect(page).toHaveURL(/sort=title$/);
  await expect(panel).toHaveAttribute("aria-expanded", "true");
  await expect(card).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(scroll);
});

test("wide archive keeps the disclosure row and hides the Filters button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("prompts");
  await expect(page.locator(".archive-filters-toggle")).toBeHidden();
  await expect(page.getByText(/^More filters/)).toBeVisible();
  await expect(page.getByText("Archive tools", { exact: true })).toBeVisible();
});

test("reader masthead uses the site's type and link order", async ({
  page,
}) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    const read = async (path: string) => {
      await page.goto(path);
      return page.evaluate(() => {
        const mark = document.querySelector(".masthead .wordmark")!;
        const issue = document.querySelector(".masthead .wordmark-issue")!;
        const links = [
          ...document.querySelectorAll<HTMLAnchorElement>(".masthead nav a"),
        ];
        const style = getComputedStyle(links[0]);
        return {
          weight: getComputedStyle(mark).fontWeight,
          tracking: (
            parseFloat(getComputedStyle(mark).letterSpacing) /
            parseFloat(getComputedStyle(mark).fontSize)
          ).toFixed(3),
          issueDisplay: getComputedStyle(issue).display,
          transform: style.textTransform,
          linkSize: style.fontSize,
          order: links.map((a) => a.textContent?.trim()),
          height: document.querySelector(".masthead")!.getBoundingClientRect()
            .height,
        };
      });
    };
    const site = await read("prompts/issue-02-study-004");
    const reader = await read("issues/the-prompt-issue/pages/20");
    expect(reader.weight).toBe(site.weight);
    expect(reader.tracking).toBe(site.tracking);
    expect(reader.issueDisplay).toBe(site.issueDisplay);
    expect(reader.transform).toBe(site.transform);
    expect(reader.linkSize).toBe(site.linkSize);
    expect(reader.order).toEqual(site.order);
    // La cabecera del lector no crece respecto a la del sitio.
    expect(reader.height).toBeLessThanOrEqual(site.height);
  }
});

test("phone reader suggests text on small-print pages only", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("issues/the-prompt-issue/pages/5");
  const hint = page.locator(".read-as-text-hint");
  await expect(hint).toBeVisible();
  await hint.getByRole("button", { name: /Read as text/ }).click();
  await expect(hint).toHaveCount(0);
  const details = page.locator(".page-text-details");
  await expect(details).toHaveAttribute("open", "");
  await expect(details.locator("summary")).toBeFocused();
  await expect(details).not.toContainText("Loading page text");
  await expect(details).toContainText(/\S{4,}/);

  await page.goto("issues/the-prompt-issue/pages/20");
  await expect(page.locator(".read-as-text-hint")).toHaveCount(0);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("issues/the-prompt-issue/pages/5");
  await expect(page.locator("#page-viewport")).toBeVisible();
  await expect(page.locator(".read-as-text-hint")).toHaveCount(0);
});
