import { openArchiveFilters } from "./helpers/archive-filters";
import { test, expect, type Page } from "@playwright/test";

// A-01: el buscador del archivo no puede perder pulsaciones a ninguna velocidad.
const QUERY = "silver necklace";

test.beforeEach(async ({ page }, testInfo) => {
  const theme = testInfo.project.use.colorScheme === "light" ? "light" : "dark";
  await page.addInitScript((value) => {
    localStorage.setItem("portrait-edit-theme", value);
  }, theme);
});

const cards = (page: Page) => page.locator(".archive-grid a[data-study-id]");
const urlQuery = (page: Page) => new URL(page.url()).searchParams.get("q");

for (const delay of [0, 20]) {
  test(`archive search keeps every keystroke at ${delay} ms per key`, async ({
    page,
  }) => {
    await page.goto("prompts");
    const search = page.getByRole("searchbox");
    await expect(cards(page).first()).toBeVisible();
    await search.click();
    await search.pressSequentially(QUERY, { delay });

    await expect(search).toHaveValue(QUERY);
    await expect.poll(() => urlQuery(page)).toBe(QUERY);
    await expect(search).toHaveValue(QUERY);
    await expect(cards(page).first()).toBeVisible();
    expect(await cards(page).count()).toBeGreaterThan(0);
    await expect(page.getByRole("status")).not.toHaveText("0 studies");
  });
}

test("typed search survives a study round trip and browser history", async ({
  page,
}) => {
  await page.goto("prompts");
  const search = page.getByRole("searchbox");
  await expect(cards(page).first()).toBeVisible();
  await search.click();
  await search.pressSequentially(QUERY, { delay: 0 });
  await expect.poll(() => urlQuery(page)).toBe(QUERY);
  const status = page.getByRole("status");
  await expect(status).not.toHaveText("165 studies");
  const resultText = (await status.textContent())!;
  const count = await cards(page).count();
  expect(resultText).toBe(`${count} ${count === 1 ? "study" : "studies"}`);

  // Abrir una ficha y volver restaura la búsqueda.
  await cards(page).first().click();
  await expect(page).toHaveURL(/\/prompts\/issue-02-study-\d{3}/);
  await page.goBack();
  await expect(search).toHaveValue(QUERY);
  expect(urlQuery(page)).toBe(QUERY);
  await expect(status).toHaveText(resultText);
  await expect(cards(page)).toHaveCount(count);

  // Adelante y atrás de nuevo: el campo refleja la URL.
  await page.goForward();
  await expect(page).toHaveURL(/\/prompts\/issue-02-study-\d{3}/);
  await page.goBack();
  await expect(search).toHaveValue(QUERY);

  // El chip de búsqueda limpia el campo y la URL.
  await page
    .getByRole("button", { name: `Remove Search: “${QUERY}” filter` })
    .click();
  await expect(search).toHaveValue("");
  await expect.poll(() => urlQuery(page)).toBeNull();
  await expect(page.getByRole("status")).toHaveText("165 studies");

  // Estado vacío y vuelta atrás con texto sin resultados.
  await search.pressSequentially("zzqqxx", { delay: 0 });
  await expect(page.getByText(/No studies match these filters/)).toBeVisible();
  await expect.poll(() => urlQuery(page)).toBe("zzqqxx");
  await search.fill("");
  await expect.poll(() => urlQuery(page)).toBeNull();
  await expect(page.getByRole("status")).toHaveText("165 studies");
});

test("in-app Back/Forward between pushed archive entries updates the field", async ({
  page,
}) => {
  await page.goto("prompts");
  const search = page.getByRole("searchbox");
  await expect(cards(page).first()).toBeVisible();
  await search.click();
  await search.pressSequentially("silver", { delay: 0 });
  await expect.poll(() => urlQuery(page)).toBe("silver");

  // Un enlace de selección editorial añade una entrada nueva al historial.
  await openArchiveFilters(page);
  await page.getByText("Explore themes").click();
  await page.locator("a.editorial-selection").first().click();
  await expect(page).toHaveURL(/selection=/);
  expect(urlQuery(page)).toBe("silver");
  await search.click();
  await search.press("End");
  await search.pressSequentially(" necklace", { delay: 0 });
  await expect.poll(() => urlQuery(page)).toBe(QUERY);

  await page.goBack();
  await expect(page).not.toHaveURL(/selection=/);
  await expect(search).toHaveValue("silver");
  await page.goForward();
  await expect(page).toHaveURL(/selection=/);
  await expect(search).toHaveValue(QUERY);
});
