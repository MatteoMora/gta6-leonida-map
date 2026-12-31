import { expect, test, type Page } from "@playwright/test";

// Interface languages and translated map data (src/i18n.ts, src/l10n.ts).

const mapReady = (page: Page) => page.locator("#map[data-ready]").waitFor();
const popup = (page: Page) => page.locator(".maplibregl-popup:not(.tip) .maplibregl-popup-content");
const openPanel = async (page: Page) => {
  if ((await page.locator("body").getAttribute("class"))?.includes("closed"))
    await page.locator(".ctl-filters").click();
};

test("?lang=it shows the interface in Italian, and the choice sticks", async ({ page }) => {
  await page.goto("./?lang=it&id=yellow-loot-box-9115");
  await mapReady(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  await expect(page.locator(".ctl-filters")).toContainText("Filtri");
  // No data translation ships for Italian: the location stays in English.
  await expect(popup(page).locator("h3")).toHaveText("Yellow Loot Box (gas station roof)");

  // Reopening without ?lang keeps Italian.
  await page.goto("./");
  await mapReady(page);
  await expect(page.locator(".ctl-filters")).toContainText("Filtri");
});

test("search works in Italian on the Italian map", async ({ page }) => {
  await page.goto("./?lang=it");
  await mapReady(page);
  await openPanel(page);
  const q = page.locator("#q");
  await q.fill("ritz");
  await expect(page.locator("#results [role=option]", { hasText: "Vice Regal" })).toBeVisible();
});

test("the language menu switches and reloads", async ({ page }) => {
  await page.goto("./?lang=it");
  await mapReady(page);
  await openPanel(page);
  await page.locator("[popovertarget=more-menu]").click();
  await page.locator("select.lang").selectOption("en");
  await mapReady(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".ctl-filters")).toContainText("Filters");
});

test("every supported language reads left to right", async ({ page }) => {
  await page.goto("./?lang=it");
  await mapReady(page);
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("an embed's ?lang= doesn't change the language the full map opens in", async ({ page }) => {
  await page.goto("./?embed=1&lang=it");
  await mapReady(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  await page.goto("./");
  await mapReady(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("location and list pages exist in Italian, under its prefix", async ({ page }) => {
  await page.goto("./it/l/yellow-loot-box-9115/");
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  // No data translation ships for Italian: the English name is the page's own title.
  await expect(page.locator("h1")).toHaveText("Yellow Loot Box (gas station roof)");
  await expect(page.locator('link[rel="alternate"][hreflang="it"]')).toHaveAttribute(
    "href",
    /\/it\/l\/yellow-loot-box-9115\/$/,
  );
  // "Open on the map" opens the map in the page's language.
  await page.getByRole("link", { name: "Apri sulla mappa" }).click();
  await mapReady(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  await expect(popup(page).locator("h3")).toHaveText("Yellow Loot Box (gas station roof)");

  await page.goto("./it/c/collectible-cards/");
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  await expect(page.locator("h1")).toContainText("GTA 6");
  // The language links lead to the same page in English.
  await page.locator(".langs").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/c\/collectible-cards\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
