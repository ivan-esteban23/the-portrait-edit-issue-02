import { expect, test } from "@playwright/test";

const PROJECTS = ["phone-light", "desktop-dark"];
test.beforeEach(({}, info) => {
  test.skip(!PROJECTS.includes(info.project.name), "One phone, one desktop");
});

test("the footer waits below the fold while a route loads", async ({
  page,
}) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/assets/HomePage-*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("./", { waitUntil: "commit" });
  await expect(page.locator(".route-loading")).toBeVisible();
  const top = await page
    .locator(".site-footer")
    .evaluate((node) => node.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(page.viewportSize()!.height);
  release();
  await expect(page.locator(".home-hero")).toBeVisible();
});

test("the first paint already uses the system theme", async ({
  page,
}, info) => {
  await page.route("**/assets/index-*.js", (route) => route.abort());
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    info.project.use.colorScheme === "dark" ? "dark" : "light",
  );
});

test("theme changes settle and Animations can be turned off", async ({
  page,
}) => {
  await page.goto("about/");
  const root = page.locator("html");
  const before = await root.getAttribute("data-theme");
  await page.locator(".masthead-theme-toggle").click();
  await expect(root).toHaveAttribute(
    "data-theme",
    before === "dark" ? "light" : "dark",
  );
  await expect(root).not.toHaveAttribute("data-theme-switching", "");

  const toggle = page.getByRole("button", { name: /^Animations:/ });
  await toggle.click();
  await expect(toggle).toHaveText("Animations: Off");
  await page.reload();
  await expect(toggle).toHaveText("Animations: Off");
  await page.locator(".masthead-theme-toggle").click();
  await expect(root).toHaveAttribute("data-theme", before!);
  expect(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === "running")
          .length,
    ),
  ).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(toggle).toHaveText("Animations: Off on your device");
});
