import { expect, type Page } from "@playwright/test";

/**
 * En móvil (< 768 px), Explore themes, More filters y Archive tools viven dentro
 * del panel "Filters". En pantallas anchas el botón no se muestra y no hace nada.
 */
export async function setArchiveFilters(page: Page, open = true) {
  const narrow = await page.evaluate(
    () => matchMedia("(max-width: 767px)").matches,
  );
  if (!narrow) return;
  const trigger = page.locator(".archive-filters-toggle");
  await expect(trigger).toBeVisible();
  const expanded = (await trigger.getAttribute("aria-expanded")) === "true";
  if (expanded !== open) await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", String(open));
}

export const openArchiveFilters = (page: Page) => setArchiveFilters(page, true);
