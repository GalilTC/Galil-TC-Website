// The shared app rail and Settings: logo home link, one icon per app, refresh, Settings, Sign out.
const { test, expect } = require("@playwright/test");
const path = require("path");
const SITE = path.resolve(__dirname, "../../Employee Portal");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    let pc;
    Object.defineProperty(window, "PORTAL_CONFIG", { configurable: true, get: () => pc, set: v => { if (v) { v.pilot = []; v.demoData = true; v.signIn = ""; v.passwordDays = 0; } pc = v; } });
    try { localStorage.setItem("galil-workdesk-config", JSON.stringify({ storage: "local" })); } catch (e) {}
  });
});
/* served over https with the portal folder as the site, so every page shares one storage (file:// pages don't, reliably) */
const ORIGIN = "https://portal.test";
const IDS = { "danny.gelman@galiltc.co.il": "u-danny", "gil.hadar@galiltc.co.il": "u-gil" };
const serve = async page => {
  await page.route(ORIGIN + "/**", r => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^\//, "") || "index.html";
    const f = path.join(SITE, p);
    require("fs").existsSync(f) && require("fs").statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" });
  });
};
/* signed in as that person: the first visit to the portal home seeds WorkDesk's data */
const signIn = async (page, email) => {
  await serve(page);
  await page.addInitScript(id => { if (!sessionStorage.getItem("pw-signed-in")) { localStorage.setItem("galil-workdesk-session", id); sessionStorage.setItem("pw-signed-in", "1"); } }, IDS[email]);
  await page.goto(ORIGIN + "/index.html");
  await expect(page.locator("#portal-home")).toBeVisible();
};

test("the sign-in page has a refresh button and no rail", async ({ page }) => {
  await serve(page);
  await page.goto(ORIGIN + "/index.html");
  await expect(page.locator("#si-email")).toBeVisible();
  await expect(page.locator(".gs-fab")).toBeVisible();
  await expect(page.locator(".gs-rail")).toHaveCount(0);
  const reloaded = page.waitForEvent("load");
  await page.locator(".gs-fab").click();
  await reloaded;
});

test("signed in: the rail offers the logo and six apps, with the new names; Model Studio is gone", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  const rail = page.locator(".gs-rail");
  await expect(rail).toBeVisible();
  await expect(rail.locator("a.gs-logo")).toHaveAttribute("aria-label", /Employee Portal/);
  for (const n of ["WorkDesk", "Taskana", "Handbook", "Knowledge Base", "Human Resources", "News"]) await expect(rail.getByLabel(n, { exact: true })).toBeVisible();
  await expect(page.getByText("Model Studio")).toHaveCount(0);
  await expect(page.locator("#tile-hr")).toContainText("Human Resources");
  await expect(page.locator("#tile-news")).toContainText("News");
  await expect(page.locator("#tile-studio")).toHaveCount(0);
  expect(await rail.locator("svg").count()).toBeGreaterThan(8);
});

test("the logo brings you back to the Employee Portal from WorkDesk", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await page.click("#tile-workdesk");
  await expect(page).toHaveURL(/#\/workdesk/);
  await expect(page.locator("#portal-home")).toHaveCount(0);
  await expect(page.locator(".gs-rail a.gs-logo")).toHaveAttribute("href", ORIGIN + "/index.html");
  await page.locator(".gs-rail a.gs-logo").click();
  await expect(page.locator("#portal-home")).toBeVisible();
});

test("the rail follows you into the Knowledge Base and the Handbook and links back to other apps", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await page.locator(".gs-rail").getByLabel("Knowledge Base", { exact: true }).click();
  await expect(page).toHaveURL(/kb\/index\.html/);
  await expect(page.locator('.gs-rail a[aria-current="page"]')).toHaveAttribute("aria-label", "Knowledge Base");
  await page.locator(".gs-rail").getByLabel("Handbook", { exact: true }).click();
  await expect(page).toHaveURL(/handbook\/index\.html/);
  await expect(page.locator('.gs-rail a[aria-current="page"]')).toHaveAttribute("aria-label", "Handbook");
  await page.locator(".gs-rail a.gs-logo").click();
  await expect(page.locator("#portal-home")).toBeVisible();
});

test("an app a person cannot open is shown locked in the rail", async ({ page }) => {
  await signIn(page, "gil.hadar@galiltc.co.il");
  const b = page.locator('.gs-rail button[aria-label^="Human Resources"]');
  await expect(b).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator('.gs-rail a[aria-label="Human Resources"]')).toHaveCount(0);
});

test("Settings: appearance and home widgets are saved and applied, and reset restores the defaults", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await page.locator("#gs-set").click();
  const dlg = page.locator("dialog.gs-dlg");
  await expect(dlg).toBeVisible();
  await dlg.getByRole("button", { name: "Compact" }).click();
  await dlg.getByRole("button", { name: "Large" }).click();
  await dlg.getByRole("switch", { name: "Reduce motion" }).click();
  await dlg.getByRole("switch", { name: "Show birthdays" }).click();
  await dlg.getByRole("switch", { name: "Show the News tile" }).click();
  const cls = await page.evaluate(() => document.documentElement.className);
  for (const c of ["gp-compact", "gp-large", "gp-calm", "gp-no-birthdays", "gp-no-news"]) expect(cls).toContain(c);
  await expect(page.locator("#tile-news")).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("galil-portal-prefs")))).toMatchObject({ density: "compact", size: "large", calm: 1, birthdays: 0, news: 0 });
  await dlg.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await dlg.getByRole("button", { name: "Reset to defaults" }).click();
  expect(await page.evaluate(() => localStorage.getItem("galil-portal-prefs"))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.className)).not.toContain("gp-compact");
  await dlg.getByRole("button", { name: "Done" }).click();
  await expect(dlg).toBeHidden();
  await expect(page.locator("#tile-news")).toBeVisible();
});

test("Settings: switching to Hebrew makes the portal right-to-left and the rail follows", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await page.locator("#gs-set").click();
  await page.locator("dialog.gs-dlg").getByRole("button", { name: "עברית" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".gs-rail")).toBeVisible();
  await expect(page.locator('.gs-rail a[aria-label="משאבי אנוש"]')).toBeVisible();
  const box = await page.locator(".gs-rail").boundingBox();
  expect(box.x).toBeGreaterThan(600);
});

test("the rail's refresh button reloads the page, and Log out returns to sign-in", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  const reloaded = page.waitForEvent("load");
  await page.locator("#gs-rf").click();
  await reloaded;
  await expect(page.locator("#portal-home")).toBeVisible();
  await page.locator("#gs-out").click();
  await expect(page.locator("#si-email")).toBeVisible();
  await expect(page.locator(".gs-rail")).toHaveCount(0);
});
