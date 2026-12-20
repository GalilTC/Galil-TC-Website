// The portal shell: side rail, apps in frames, top bar, search, Settings, refresh, Log out.
const { test, expect } = require("@playwright/test");
const path = require("path");
const SITE = path.resolve(__dirname, "../../Employee Portal");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    let pc;
    Object.defineProperty(window, "PORTAL_CONFIG", { configurable: true, get: () => pc, set: v => { if (v) { v.pilot = []; v.demoData = true; v.signIn = ""; v.passwordDays = 0; } pc = v; } });
    try { localStorage.setItem("galil-workdesk-config", JSON.stringify({ storage: "local" })); localStorage.setItem("galil-taskana-config", JSON.stringify({ storage: "local" })); } catch (e) {}
  });
});

/* served over https with the portal folder as the site, so every page shares one storage */
const ORIGIN = "https://portal.test";
const IDS = { "danny.gelman@galiltc.co.il": "u-danny", "gil.hadar@galiltc.co.il": "u-gil" };
const serve = async page => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route(ORIGIN + "/**", r => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^\//, "") || "index.html";
    const f = path.join(SITE, p), fs = require("fs");
    fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" });
  });
  return errors;
};
/* signed in as that person: the first visit seeds WorkDesk's data */
const signIn = async (page, email, hash = "") => {
  const errors = await serve(page);
  await page.addInitScript(id => { if (!sessionStorage.getItem("pw-signed-in")) { localStorage.setItem("galil-workdesk-session", id); sessionStorage.setItem("pw-signed-in", "1"); } }, IDS[email]);
  await page.goto(ORIGIN + "/index.html");
  await expect(page.locator("#portal-home")).toBeVisible();
  if (hash) await page.evaluate(h => GalilShell.go(h), hash);
  return errors;
};
const rail = page => page.locator("#gx-rail");
const frame = (page, id) => page.frameLocator('iframe[data-app="' + id + '"]');

test("the sign-in page has a refresh button and no rail", async ({ page }) => {
  await serve(page);
  await page.goto(ORIGIN + "/index.html");
  await expect(page.locator("#si-email")).toBeVisible();
  await expect(page.locator("#gx-fab")).toBeVisible();
  await expect(page.locator("#gx-rail")).toHaveCount(0);
  const reloaded = page.waitForEvent("load");
  await page.locator("#gx-fab").click();
  await reloaded;
});

test("signed in: the rail offers Home and six apps with the new names; Model Studio is gone", async ({ page }) => {
  const errors = await signIn(page, "danny.gelman@galiltc.co.il");
  await expect(rail(page)).toBeVisible();
  for (const n of ["Home", "WorkDesk", "Taskana", "Handbook", "Knowledge Base", "Human Resources", "News", "Settings"]) await expect(rail(page).getByRole("link", { name: n, exact: true }).or(rail(page).getByRole("button", { name: n, exact: true }))).toBeVisible();
  await expect(rail(page).locator(".gx-brand")).toHaveAttribute("aria-label", /Employee Portal/);
  await expect(page.getByText("Model Studio")).toHaveCount(0);
  await expect(page.locator("#tile-hr")).toContainText("Human Resources");
  await expect(page.locator("#tile-news")).toContainText("News");
  await expect(page.locator("#home-glance")).toBeVisible();
  expect(errors).toEqual([]);
});

test("every app opens inside the shell, keeps its own features, and the logo goes home", async ({ page }) => {
  const errors = await signIn(page, "danny.gelman@galiltc.co.il");
  const checks = [["Taskana", "taskana", ".side .nav", "#/a/taskana"], ["Handbook", "handbook", "#q", "#/a/handbook"], ["Knowledge Base", "kb", "#main", "#/a/kb"], ["Human Resources", "hr", "#tabs", "#/a/hr"], ["News", "news", "#q", "#/a/news"]];
  for (const [label, id, sel, hash] of checks) {
    await rail(page).getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(hash.replace(/[#/]/g, c => "\\" + c)));
    await expect(page.locator('iframe[data-app="' + (id === "taskana" ? "tk" : id === "handbook" ? "hb" : id === "hr" ? "hr" : id === "kb" ? "kb" : "nw") + '"]')).toBeVisible();
    const f = page.frameLocator("iframe.on");
    await expect(f.locator(sel).first()).toBeVisible();
    await expect(f.locator("html.embed")).toHaveCount(1);
    await expect(page.locator("#gx-crumb")).toContainText(label);
    await expect(rail(page).locator('a[aria-current="page"]')).toContainText(label);
  }
  /* the apps' own logo bars are gone inside the shell */
  await expect(page.frameLocator("iframe.on").locator(".topbar .wordmark")).toBeHidden();
  await page.locator(".gx-brand").click();
  await expect(page.locator("#portal-home")).toBeVisible();
  await expect(page.locator("iframe.on")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("WorkDesk opens in the shell with its tabs, and a link inside Taskana to WorkDesk lands there", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await rail(page).getByRole("link", { name: "WorkDesk", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Time Log" })).toBeVisible();
  await rail(page).getByRole("link", { name: "Taskana", exact: true }).click();
  const f = page.frameLocator("iframe.on");
  await f.getByRole("button", { name: "My work" }).click();
  await f.locator('a[href*="index.html#/workdesk"]').first().click();
  await expect(page).toHaveURL(/#\/workdesk/);
  await expect(page.locator("iframe.on")).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Time Log" })).toBeVisible();
});

test("the browser's Back and Forward buttons move between apps", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await rail(page).getByRole("link", { name: "Taskana", exact: true }).click();
  await rail(page).getByRole("link", { name: "Knowledge Base", exact: true }).click();
  await expect(page).toHaveURL(/#\/a\/kb/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/a\/taskana/);
  await expect(page.locator("#gx-crumb")).toContainText("Taskana");
  await page.goBack();
  await expect(page.locator("#portal-home")).toBeVisible();
  await page.goForward();
  await expect(page.locator('iframe[data-app="tk"]')).toBeVisible();
});

test("a deep link opens the app at that place after sign-in", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await page.goto(ORIGIN + "/index.html#/a/taskana/board");
  await expect(page.frameLocator("iframe.on").locator(".top h1")).toHaveText(/Board/);
});

test("an app a person cannot open is shown locked in the rail", async ({ page }) => {
  await signIn(page, "gil.hadar@galiltc.co.il");
  const hr = rail(page).locator('a[data-id="hr"]');
  await expect(hr).toHaveClass(/off/);
  await hr.click();
  await expect(page.locator("iframe.on")).toHaveCount(0);
});

test("search (Ctrl K) jumps to an app or an action", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await page.keyboard.press("Control+k");
  await page.locator("#gx-q").fill("hand");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/a\/handbook/);
  await page.locator("#gx-srch").click();
  await page.locator("#gx-q").fill("report");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/workdesk\/time/);
});

test("Settings: appearance and home widgets are saved and applied, also inside an app; reset restores them", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await rail(page).getByRole("link", { name: "Knowledge Base", exact: true }).click();
  await expect(page.frameLocator("iframe.on").locator("html.embed")).toHaveCount(1);
  await page.locator("#gx-set").click();
  const dlg = page.locator("dialog.gx-dlg").first();
  await expect(dlg).toBeVisible();
  await dlg.getByRole("button", { name: "Compact" }).click();
  await dlg.getByRole("button", { name: "Large" }).click();
  await dlg.getByRole("switch", { name: "Reduce motion" }).click();
  await dlg.getByRole("switch", { name: "Show birthdays" }).click();
  await dlg.getByRole("switch", { name: "Show the News tile" }).click();
  for (const c of ["gp-compact", "gp-large", "gp-calm", "gp-no-birthdays", "gp-no-news"]) {
    expect(await page.evaluate(() => document.documentElement.className)).toContain(c);
    await expect(page.frameLocator("iframe.on").locator("html")).toHaveClass(new RegExp(c));
  }
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("galil-portal-prefs")))).toMatchObject({ density: "compact", size: "large", calm: 1, birthdays: 0, news: 0 });
  await dlg.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.frameLocator("iframe.on").locator("html")).toHaveAttribute("data-theme", "dark");
  await dlg.getByRole("button", { name: "Reset to defaults" }).click();
  expect(await page.evaluate(() => localStorage.getItem("galil-portal-prefs"))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.className)).not.toContain("gp-compact");
  await dlg.getByRole("button", { name: "Done" }).click();
  await expect(dlg).toBeHidden();
});

test("Hebrew: the shell turns right-to-left, the rail moves right, and the Handbook opens its Hebrew edition", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await page.locator("#gx-set").click();
  await page.locator("dialog.gx-dlg").first().getByRole("button", { name: "עברית" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(rail(page).getByRole("link", { name: "משאבי אנוש", exact: true })).toBeVisible();
  expect((await rail(page).boundingBox()).x).toBeGreaterThan(600);
  await rail(page).getByRole("link", { name: "מדריך למשתמש", exact: true }).click();
  await expect(page.locator('iframe[data-app="hb"]')).toHaveAttribute("src", /handbook\/he\.html/);
  await expect(page.frameLocator("iframe.on").locator("html")).toHaveAttribute("dir", "rtl");
});

test("refresh reloads the app you are in, and Log out returns to sign-in", async ({ page }) => {
  await signIn(page, "danny.gelman@galiltc.co.il");
  await rail(page).getByRole("link", { name: "News", exact: true }).click();
  await expect(page.frameLocator("iframe.on").locator("#q")).toBeVisible();
  await page.evaluate(() => { document.querySelector("iframe.on").contentWindow.__before = 1; });
  await page.locator("#gx-rf").click();
  await expect.poll(() => page.evaluate(() => document.querySelector("iframe.on").contentWindow.__before)).toBeUndefined();
  await page.locator("#gx-out").click();
  await expect(page.locator("#si-email")).toBeVisible();
  await expect(page.locator("#gx-rail")).toHaveCount(0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("the rail is a drawer behind the menu button", async ({ page }) => {
    await signIn(page, "danny.gelman@galiltc.co.il");
    expect((await rail(page).boundingBox()).x).toBeLessThan(0);
    await page.locator("#gx-burger").click();
    await expect(rail(page)).toBeInViewport();
    await rail(page).getByRole("link", { name: "Knowledge Base", exact: true }).click();
    await expect(page.frameLocator("iframe.on").locator("#main")).toBeVisible();
    expect((await rail(page).boundingBox()).x).toBeLessThan(0);
  });
});
