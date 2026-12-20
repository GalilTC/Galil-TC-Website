/* =====================================================================
   GALIL Employee Portal — the shell.
   One page (index.html) holds the portal: a side rail with the apps, a top
   bar (where you are, search, refresh) and Settings. Home and WorkDesk run
   in the page itself; Taskana, the Handbook, the Knowledge Base, Human
   Resources and News open in frames inside it, each keeping all of its own
   features (shared/embed.js and shared/kit.css adapt them to the shell).

   Routes (the page's hash):  #/  home · #/workdesk/<tab> · #/a/<app>[/<path>]
   Settings (language, theme, density, text size, motion, home widgets) live
   in this browser under "galil-portal-prefs".
   Needs shared/portal.js first. Only runs as the top page.
   ===================================================================== */
(function () {
  "use strict";
  if (typeof GalilPortal === "undefined" || window.top !== window.self) return;
  var G = GalilPortal, PREF_KEY = "galil-portal-prefs", THEME_KEY = "galil-workdesk-theme";
  var script = document.currentScript, ROOT = script && script.src ? script.src.replace(/shared\/shell\.js.*$/, "") : "";
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function t(en, he) { return G.t(en, he); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }

  /* ---------- preferences ---------- */
  var DEF = { density: "comfortable", size: "normal", calm: 0, birthdays: 1, news: 1 };
  function prefs() { var o = {}; try { o = JSON.parse(get(PREF_KEY) || "{}") || {}; } catch (e) {} var r = {}; for (var k in DEF) r[k] = o[k] === undefined ? DEF[k] : o[k]; return r; }
  function applyTo(root) {
    var p = prefs(), c = root.classList;
    c.toggle("gp-compact", p.density === "compact"); c.toggle("gp-large", p.size === "large"); c.toggle("gp-calm", !!+p.calm);
    c.toggle("gp-no-birthdays", !+p.birthdays); c.toggle("gp-no-news", !+p.news);
    try { root.setAttribute("data-theme", G.theme()); } catch (e) {}
  }
  function applyPrefs() { applyTo(document.documentElement); Object.keys(frames).forEach(function (k) { try { applyTo(frames[k].contentDocument.documentElement); } catch (e) {} }); }
  function setPref(k, v) { var p = prefs(); p[k] = v; put(PREF_KEY, JSON.stringify(p)); applyPrefs(); }
  applyTo(document.documentElement);

  /* ---------- the apps ---------- */
  var ic = {
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    wd: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    tk: '<rect x="3.5" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="16.5" y="4" width="4" height="13" rx="1.5"/>',
    hb: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
    kb: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/><path d="M9 11h4M11 9v4"/>',
    hr: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.5-3.6 3-5.5 6-5.5s5.5 1.9 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M17.5 14.3c2 .4 3.1 2 3.5 4.7"/>',
    nw: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M7.5 9h6M7.5 12.5h6M7.5 16h3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M4.6 7.4l2.2 1.3M17.2 15.3l2.2 1.3M4.6 16.6l2.2-1.3M17.2 8.7l2.2-1.3"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.2L4 9M4 4v5h5M4 13a8 8 0 0 0 14.3 4.2L20 15M20 20v-5h-5"/>',
    out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
    tasks: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m4 6 1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'
  };
  function svg(p, cls) { return '<svg class="' + (cls || "gx-i") + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>"; }
  /* the GALIL mark: brackets and G */
  function mark() { return '<svg viewBox="0 0 240 240" aria-hidden="true"><path d="M78 34H42a10 10 0 00-10 10v152a10 10 0 0010 10h36M162 34h36a10 10 0 0110 10v152a10 10 0 01-10 10h-36" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M148 92A44 44 0 10152 148V122H122" fill="none" stroke="#F08A24" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  var APPS = [
    { id: "wd", route: "#/workdesk/time", c: "#F59A3E", en: "WorkDesk", he: "WorkDesk", key: "workdesk" },
    { id: "tk", route: "#/a/taskana", c: "#6FA8EC", en: "Taskana", he: "Taskana", key: "taskana", url: "taskana/index.html" },
    { id: "hb", route: "#/a/handbook", c: "#B493E3", en: "Handbook", he: "מדריך למשתמש", key: "handbook", url: "handbook/index.html", heUrl: "handbook/he.html" },
    { id: "kb", route: "#/a/kb", c: "#4FC8BA", en: "Knowledge Base", he: "מאגר ידע", key: "kb", url: "kb/index.html" },
    { id: "hr", route: "#/a/hr", c: "#EE6FA6", en: "Human Resources", he: "משאבי אנוש", key: "hr", url: "hr/index.html" },
    { id: "nw", route: "#/a/news", c: "#98B466", en: "News", he: "חדשות", key: "news", url: "news/index.html" }
  ];
  var BYSLUG = { taskana: "tk", handbook: "hb", kb: "kb", hr: "hr", news: "nw" };
  var SLUG = { tk: "taskana", hb: "handbook", kb: "kb", hr: "hr", nw: "news" };
  function app(id) { for (var i = 0; i < APPS.length; i++) if (APPS[i].id === id) return APPS[i]; return null; }
  function allowed(a, acc) { var v = acc[a.key]; return v === true || (v && v !== "none"); }
  var ROLES = { EMP: ["Employee", "עובד/ת"], SEN: ["Senior Employee", "עובד/ת בכיר/ה"], TL: ["Team Lead", "ראש צוות"], PM: ["Project Manager", "מנהל/ת פרויקטים"], OPS: ["Operations Manager", "מנהל/ת תפעול"], FIN: ["Finance", "כספים"], CEO: ["CEO / Owner", "מנכ\"ל/בעלים"], EXT: ["External Contractor", "קבלן חיצוני"], VIEW: ["Viewer", "צופה"] };

  /* ---------- routing ---------- */
  var frames = {}, cur = { kind: "home", id: "home" };
  function parse() {
    var h = location.hash || "", m = /^#\/a\/(taskana|handbook|kb|hr|news)(?:\/(.*))?$/.exec(h);
    if (m) return { kind: "app", id: BYSLUG[m[1]], rest: m[2] || "" };
    if (/^#\/?workdesk/.test(h)) return { kind: "wd", id: "wd" };
    return { kind: "home", id: "home" };
  }
  function frameUrl(a, rest) {
    var u = ROOT + (G.lang() === "he" && a.heUrl ? a.heUrl : a.url) + "?embed=1";
    return u + fh(a, rest);
  }
  /* the page's own hash: #/route for Taskana, HR and the Knowledge Base, #anchor for the Handbook */
  function fh(a, rest) { return rest ? (a.id === "hb" ? "#" + rest : "#/" + rest) : ""; }
  function getFrame(a, rest) {
    var f = frames[a.id];
    if (!f) {
      f = document.createElement("iframe"); f.className = "gx-frame"; f.title = G.lang() === "he" ? a.he : a.en; f.setAttribute("data-app", a.id);
      f.addEventListener("load", function () { onFrameLoad(a, f); });
      f.src = frameUrl(a, rest); frames[a.id] = f; $("#gx-stage").appendChild(f);
    } else if (rest != null) {
      try { var want = fh(a, rest), have = f.contentWindow.location.hash; if (rest && have !== want) f.contentWindow.location.hash = want; } catch (e) {}
    }
    return f;
  }
  function onFrameLoad(a, f) {
    try {
      var w = f.contentWindow; applyTo(w.document.documentElement);
      w.addEventListener("hashchange", function () { if (cur.id === a.id) syncHash(a, w); });
      if (cur.id === a.id) syncHash(a, w);
      try { w.document.title && f.setAttribute("title", w.document.title); } catch (e) {}
    } catch (e) {}
  }
  function syncHash(a, w) {
    var inner = (w.location.hash || "").replace(/^#\/?/, ""), want = "#/a/" + SLUG[a.id] + (inner ? "/" + inner : "");
    if (location.hash !== want) try { history.replaceState(null, "", want); } catch (e) {}
  }
  function go(h) {
    if (!h || h.charAt(0) !== "#") h = "#/";
    if (location.hash === h) { route(); return; }
    try { history.pushState(null, "", h); } catch (e) { location.hash = h; return; }
    /* the page's own router (home, WorkDesk) listens for this */
    try { window.dispatchEvent(new PopStateEvent("popstate")); } catch (e) {}
    route();
  }
  function route() {
    if (!built) return;
    cur = parse();
    var de = document.documentElement;
    if (cur.kind === "app") {
      var a = app(cur.id), acc = G.access(G.sessionUser());
      de.classList.add("gx-app");
      Object.keys(frames).forEach(function (k) { frames[k].classList.toggle("on", k === a.id); });
      if (allowed(a, acc)) getFrame(a, cur.rest); else { de.classList.remove("gx-app"); }
      Object.keys(frames).forEach(function (k) { frames[k].classList.toggle("on", k === a.id && allowed(a, acc)); });
    } else {
      de.classList.remove("gx-app");
      Object.keys(frames).forEach(function (k) { frames[k].classList.remove("on"); });
    }
    paint();
  }

  /* ---------- building the rail and top bar ---------- */
  var built = false, lastSig = "";
  function sig() { var u = G.sessionUser(); return u ? (u.id || u.email) + "|" + JSON.stringify(G.access(u)) + "|" + cur.id : "-"; }
  function navBtn(id, icon, label, href, extra) {
    return '<a class="gx-n' + (extra && extra.off ? " off" : "") + '" href="' + esc(href) + '" data-id="' + id + '"' + (extra && extra.c ? ' style="--c:' + extra.c + '"' : "") + ">" + svg(icon) + '<span class="gx-l">' + esc(label) + "</span>" + (extra && extra.off ? svg(ic.lock, "gx-lock") : "") + "</a>";
  }
  function build() {
    var u = G.sessionUser();
    if (!u) { teardown(); return; }
    var acc = G.access(u), he = G.lang() === "he";
    if (!built) {
      var box = document.createElement("div"); box.id = "gx"; box.innerHTML =
        '<aside class="gx-rail" id="gx-rail"></aside><div class="gx-scrim" id="gx-scrim"></div>' +
        '<header class="gx-top" id="gx-top"></header><div class="gx-stage" id="gx-stage"></div>';
      document.body.appendChild(box); built = true;
      $("#gx-scrim").onclick = function () { document.documentElement.classList.remove("gx-open"); };
    }
    document.documentElement.classList.add("gx-on");
    var ro = ROLES[u.role] || [u.role, u.role], name = he && u.fullNameHe ? u.fullNameHe : (u.fullName || u.email || "");
    var initials = String(name).trim().split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase();
    var apps = APPS.map(function (a) { return navBtn(a.id, ic[a.id], he ? a.he : a.en, allowed(a, acc) ? a.route : "#/", { c: a.c, off: !allowed(a, acc) }); }).join("");
    $("#gx-rail").innerHTML =
      '<a class="gx-brand" href="#/" data-id="home" title="' + esc(t("Back to the Employee Portal", "חזרה לפורטל העובדים")) + '" aria-label="' + esc(t("GALIL Employee Portal, home", "פורטל העובדים של גליל, דף הבית")) + '">' + mark() + '<span><b>GALIL</b><small>' + esc(t("Employee Portal", "פורטל העובדים")) + "</small></span></a>" +
      '<nav class="gx-nav" aria-label="' + esc(t("Apps", "יישומים")) + '">' + navBtn("home", ic.home, t("Home", "בית"), "#/") +
      '<div class="gx-g">' + esc(t("Apps", "יישומים")) + "</div>" + apps +
      '<div class="gx-g">' + esc(t("Account", "חשבון")) + "</div>" +
      '<button type="button" class="gx-n" id="gx-set">' + svg(ic.gear) + '<span class="gx-l">' + esc(t("Settings", "הגדרות")) + "</span></button></nav>" +
      '<div class="gx-grow"></div><div class="gx-me"><span class="gx-av">' + esc(initials) + '</span><span class="gx-who"><b>' + esc(name) + "</b><small>" + esc(he ? ro[1] : ro[0]) + '</small></span>' +
      '<button type="button" class="gx-ib" id="gx-lang" title="' + esc(t("Language", "שפה")) + '">' + (he ? "EN" : "עב") + '</button>' +
      '<button type="button" class="gx-ib" id="gx-out" title="' + esc(t("Log out", "התנתקות")) + '" aria-label="' + esc(t("Log out", "התנתקות")) + '">' + svg(ic.out) + "</button></div>";
    $("#gx-top").innerHTML =
      '<button type="button" class="gx-ib gx-burger" id="gx-burger" aria-label="' + esc(t("Menu", "תפריט")) + '">' + svg(ic.menu) + "</button>" +
      '<span class="gx-crumb" id="gx-crumb"></span>' +
      '<button type="button" class="gx-search" id="gx-srch">' + svg(ic.search) + '<span class="gx-sl">' + esc(t("Search apps and actions", "חיפוש יישומים ופעולות")) + "</span><kbd>Ctrl K</kbd></button>" +
      '<button type="button" class="gx-ib gx-sq" id="gx-rf" title="' + esc(t("Refresh", "רענון")) + '" aria-label="' + esc(t("Refresh", "רענון")) + '">' + svg(ic.refresh) + "</button>";
    $("#gx-set").onclick = openSettings; $("#gx-srch").onclick = openPalette; $("#gx-rf").onclick = refresh;
    $("#gx-lang").onclick = function () { G.setLang(he ? "en" : "he"); };
    $("#gx-out").onclick = signOut;
    $(".gx-who").onclick = $(".gx-av").onclick = profile;
    $("#gx-burger").onclick = function () { document.documentElement.classList.toggle("gx-open"); };
    document.querySelectorAll("#gx-rail a").forEach(function (a) { a.addEventListener("click", function (e) {
      if (a.classList.contains("off")) { e.preventDefault(); return; }
      document.documentElement.classList.remove("gx-open");
      e.preventDefault(); go(a.getAttribute("href")); }); });
    lastSig = sig(); paint();
  }
  function paint() {
    var rail = $("#gx-rail"); if (!rail) return;
    var id = cur.id; rail.querySelectorAll(".gx-n[data-id], .gx-brand").forEach(function (a) { var on = a.getAttribute("data-id") === id && !a.classList.contains("gx-brand"); a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var he = G.lang() === "he", a = app(id), name = id === "home" ? t("Home", "בית") : a ? (he ? a.he : a.en) : "";
    var c = $("#gx-crumb"); if (c) c.innerHTML = (id === "home" ? "" : '<a href="#/" class="gx-cl">' + esc(t("Employee Portal", "פורטל העובדים")) + "</a> / ") + "<b>" + esc(name) + "</b>";
    try { document.title = (name ? name + " · " : "") + "GALIL"; } catch (e) {}
  }
  function teardown() {
    var b = $("#gx"); if (b) b.remove(); built = false; frames = {};
    document.documentElement.classList.remove("gx-on", "gx-app", "gx-open");
  }

  /* ---------- actions ---------- */
  function refresh() {
    var b = $("#gx-rf"); if (b) b.classList.add("gx-spin");
    setTimeout(function () {
      if (cur.kind === "app" && frames[cur.id]) { try { frames[cur.id].contentWindow.location.reload(); } catch (e) { frames[cur.id].src = frames[cur.id].src; } if (b) b.classList.remove("gx-spin"); toast(t("Updated", "עודכן")); }
      else if (typeof window.refreshApp === "function") window.refreshApp(); else location.reload();
    }, 350);
  }
  function profile() {
    function click() { var b = document.querySelector("#root .who.iconbtn, #root button.who"); if (b) b.click(); }
    if (document.querySelector("#root .who")) { if (cur.kind === "app") go("#/"); setTimeout(click, 60); return; }
    go("#/"); setTimeout(click, 500);
  }
  function signOut() { go("#/"); G.signOut(ROOT); setTimeout(function () { location.reload(); }, 60); }
  function toast(m) { var d = document.createElement("div"); d.className = "gx-toast"; d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
  window.GalilShell = { go: go, signOut: signOut, refresh: refresh, openSettings: function () { openSettings(); } };

  /* links to an app from the portal page (tiles, shortcuts, task chips) open it in the shell */
  document.addEventListener("click", function (e) {
    if (!built || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.hasAttribute("download") || a.closest("#gx-rail")) return;
    var u; try { u = new URL(a.getAttribute("href"), location.href); } catch (x) { return; }
    var m = u.origin === location.origin && /^(taskana|handbook|kb|hr|news)\/(?:index|he)\.html$/.exec((u.origin + u.pathname).replace(ROOT, ""));
    if (!m) return;
    e.preventDefault(); go("#/a/" + m[1] + (u.hash && u.hash !== "#" ? "/" + u.hash.replace(/^#\/?/, "") : ""));
  }, true);

  /* ---------- Settings ---------- */
  var dlg = null;
  function themeMode() { var v = get(THEME_KEY); return v === "dark" || v === "light" ? v : "auto"; }
  function seg(attr, curv, opts) { return '<span class="gx-seg" role="group">' + opts.map(function (o) { return '<button type="button" ' + attr + '="' + o[0] + '" aria-pressed="' + (String(curv) === String(o[0])) + '">' + esc(o[1]) + "</button>"; }).join("") + "</span>"; }
  function sw(k, on, label) { return '<button type="button" class="gx-sw" role="switch" data-sw="' + k + '" aria-checked="' + (!!+on) + '" aria-label="' + esc(label) + '"></button>'; }
  function row(title, desc, ctl) { return '<div class="gx-row"><div class="gx-t"><b>' + esc(title) + "</b>" + (desc ? "<small>" + esc(desc) + "</small>" : "") + "</div>" + ctl + "</div>"; }
  function drawSettings() {
    var p = prefs(), m = themeMode();
    dlg.setAttribute("dir", G.lang() === "he" ? "rtl" : "ltr");
    dlg.innerHTML = "<h2>" + esc(t("Settings", "הגדרות")) + "</h2>"
      + "<h3>" + esc(t("Appearance", "מראה")) + "</h3>"
      + row(t("Language", "שפה"), t("Hebrew switches the portal to right-to-left.", "עברית מעבירה את הפורטל לכתיבה מימין לשמאל."), seg("data-lang", G.lang(), [["en", "English"], ["he", "עברית"]]))
      + row(t("Theme", "ערכת נושא"), t("Auto follows your device.", "אוטומטי עוקב אחרי המכשיר."), seg("data-theme-m", m, [["auto", t("Auto", "אוטומטי")], ["light", t("Light", "בהיר")], ["dark", t("Dark", "כהה")]]))
      + row(t("Density", "צפיפות"), t("Compact fits more on screen.", "קומפקטי מציג יותר על המסך."), seg("data-pref-density", p.density, [["comfortable", t("Comfortable", "רגיל")], ["compact", t("Compact", "קומפקטי")]]))
      + row(t("Text size", "גודל טקסט"), "", seg("data-pref-size", p.size, [["normal", t("Normal", "רגיל")], ["large", t("Large", "גדול")]]))
      + row(t("Reduce motion", "הפחתת תנועה"), t("Turns off animations.", "מכבה אנימציות."), sw("calm", p.calm, t("Reduce motion", "הפחתת תנועה")))
      + "<h3>" + esc(t("Home page", "דף הבית")) + "</h3>"
      + row(t("Show birthdays", "הצגת ימי הולדת"), "", sw("birthdays", p.birthdays, t("Show birthdays", "הצגת ימי הולדת")))
      + row(t("Show the News tile", "הצגת אריח החדשות"), "", sw("news", p.news, t("Show the News tile", "הצגת אריח החדשות")))
      + '<div class="gx-foot"><button type="button" class="gx-btn" data-reset>' + esc(t("Reset to defaults", "איפוס לברירות מחדל")) + '</button><button type="button" class="gx-btn pri" data-close>' + esc(t("Done", "סיום")) + "</button></div>";
    dlg.querySelectorAll("[data-lang]").forEach(function (b) { b.onclick = function () { G.setLang(b.dataset.lang); }; });
    dlg.querySelectorAll("[data-theme-m]").forEach(function (b) { b.onclick = function () { var v = b.dataset.themeM; put(THEME_KEY, v === "auto" ? null : v); applyPrefs(); drawSettings(); }; });
    dlg.querySelectorAll("[data-pref-density]").forEach(function (b) { b.onclick = function () { setPref("density", b.dataset.prefDensity); drawSettings(); }; });
    dlg.querySelectorAll("[data-pref-size]").forEach(function (b) { b.onclick = function () { setPref("size", b.dataset.prefSize); drawSettings(); }; });
    dlg.querySelectorAll("[data-sw]").forEach(function (b) { b.onclick = function () { var k = b.dataset.sw; setPref(k, +prefs()[k] ? 0 : 1); drawSettings(); }; });
    dlg.querySelector("[data-reset]").onclick = function () { put(PREF_KEY, null); put(THEME_KEY, null); applyPrefs(); drawSettings(); };
    dlg.querySelector("[data-close]").onclick = function () { dlg.close(); };
  }
  function openSettings() {
    if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "gx-dlg"; dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); document.body.appendChild(dlg); }
    drawSettings(); if (!dlg.open) dlg.showModal();
  }

  /* ---------- search / commands (Ctrl K) ---------- */
  var pal = null, palItems = [], palSel = 0;
  function openPalette() {
    var u = G.sessionUser(); if (!u) return;
    if (!pal) {
      pal = document.createElement("dialog"); pal.className = "gx-dlg gx-pal";
      pal.innerHTML = '<input type="search" id="gx-q" autocomplete="off"><ul id="gx-pl" role="listbox"></ul>';
      document.body.appendChild(pal);
      pal.addEventListener("click", function (e) { if (e.target === pal) pal.close(); });
      $("#gx-q", pal).oninput = palFilter;
      $("#gx-q", pal).onkeydown = function (e) {
        if (e.key === "ArrowDown") { palSel = Math.min(palItems.length - 1, palSel + 1); palDraw(); e.preventDefault(); }
        else if (e.key === "ArrowUp") { palSel = Math.max(0, palSel - 1); palDraw(); e.preventDefault(); }
        else if (e.key === "Enter") { palRun(palSel); e.preventDefault(); } };
    }
    pal.setAttribute("dir", G.lang() === "he" ? "rtl" : "ltr");
    var q = $("#gx-q", pal); q.value = ""; q.placeholder = t("Search apps and actions", "חיפוש יישומים ופעולות"); palFilter(); pal.showModal(); q.focus();
  }
  function palFilter() {
    var u = G.sessionUser(), acc = G.access(u), he = G.lang() === "he", q = $("#gx-q", pal).value.trim().toLowerCase(), all = [];
    all.push({ l: t("Home", "בית"), k: t("Page", "עמוד"), r: "#/", i: ic.home });
    APPS.forEach(function (a) { if (allowed(a, acc)) all.push({ l: he ? a.he : a.en, k: t("App", "יישום"), r: a.route, i: ic[a.id] }); });
    if (acc.workdesk) all.push({ l: t("Report time", "דיווח שעות"), k: t("Action", "פעולה"), r: "#/workdesk/time", i: ic.clock }, { l: t("Expenses", "הוצאות"), k: t("Action", "פעולה"), r: "#/workdesk/expenses", i: ic.card }, { l: t("Approvals", "אישורים"), k: t("Action", "פעולה"), r: "#/workdesk/approvals", i: ic.check });
    if (acc.taskana && acc.taskana !== "none") all.push({ l: t("My tasks", "המשימות שלי"), k: t("Action", "פעולה"), r: "#/a/taskana/my", i: ic.tasks });
    all.push({ l: t("Settings", "הגדרות"), k: t("Page", "עמוד"), fn: openSettings, i: ic.gear }, { l: t("Refresh", "רענון"), k: t("Action", "פעולה"), fn: refresh, i: ic.refresh });
    palItems = all.filter(function (x) { return !q || x.l.toLowerCase().indexOf(q) >= 0; }); palSel = 0; palDraw();
  }
  function palDraw() {
    $("#gx-pl", pal).innerHTML = palItems.map(function (x, i) { return '<li><button type="button" data-i="' + i + '" role="option" aria-selected="' + (i === palSel) + '">' + svg(x.i) + "<span>" + esc(x.l) + "</span><small>" + esc(x.k) + "</small></button></li>"; }).join("") || '<li class="gx-none">' + esc(t("No results", "אין תוצאות")) + "</li>";
    pal.querySelectorAll("button[data-i]").forEach(function (b) { b.onclick = function () { palRun(+b.dataset.i); }; });
  }
  function palRun(i) { var x = palItems[i]; if (!x) return; pal.close(); if (x.fn) x.fn(); else go(x.r); }
  document.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && G.sessionUser()) { e.preventDefault(); if (pal && pal.open) pal.close(); else openPalette(); } });

  /* ---------- styles ---------- */
  var css = [
    ":root{--gx-bg:#F3F5F9;--gx-panel:#fff;--gx-ink:#14233F;--gx-muted:#66748C;--gx-line:#E0E6F0}",
    ":root[data-theme=dark]{--gx-bg:#0C111A;--gx-panel:#141B27;--gx-ink:#E6ECF6;--gx-muted:#93A0B6;--gx-line:#243044}",
    "html.gx-on body{padding-inline-start:260px !important;padding-top:56px !important}",
    "#gx *{box-sizing:border-box}",
    ".gx-rail{position:fixed;inset-block:0;inset-inline-start:0;width:260px;background:#13213B;color:#E6ECF7;display:flex;flex-direction:column;padding:14px 12px;gap:4px;overflow-y:auto;z-index:60;font:500 14px/1.4 'Noto Sans','Noto Sans Hebrew',system-ui,sans-serif}",
    ".gx-brand{display:flex;align-items:center;gap:11px;padding:6px 10px 16px;color:#fff;text-decoration:none;border-radius:12px}",
    ".gx-brand:hover{background:rgba(255,255,255,.07)}.gx-brand svg{width:36px;height:36px;flex:none}",
    ".gx-brand b{display:block;font-weight:800;letter-spacing:.2em;font-size:16px;line-height:1}.gx-brand small{display:block;font-size:11px;opacity:.7;margin-top:3px;font-weight:500}",
    ".gx-nav{display:flex;flex-direction:column;gap:2px}",
    ".gx-g{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#8FA0C0;padding:14px 10px 4px;font-weight:700}",
    "[dir=rtl] .gx-g{letter-spacing:0;text-transform:none;font-size:12px}",
    ".gx-n{display:flex;align-items:center;gap:11px;padding:9px 10px;border-radius:10px;color:#E6ECF7;text-decoration:none;background:transparent;border:0;font:inherit;text-align:start;cursor:pointer;position:relative}",
    ".gx-n:hover{background:rgba(255,255,255,.08)}",
    ".gx-n .gx-i{width:19px;height:19px;flex:none;color:var(--c,#E6ECF7)}",
    ".gx-n .gx-l{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".gx-n .gx-lock{width:14px;height:14px;opacity:.55;margin:0}",
    ".gx-n.off{opacity:.5;cursor:default}",
    ".gx-n.on{background:rgba(255,255,255,.1);font-weight:700}",
    ".gx-n.on::before{content:'';position:absolute;inset-inline-start:-12px;top:8px;bottom:8px;width:4px;border-radius:0 4px 4px 0;background:#F08A24}",
    "[dir=rtl] .gx-n.on::before{border-radius:4px 0 0 4px}",
    ".gx-grow{flex:1}",
    ".gx-me{border-top:1px solid rgba(255,255,255,.1);padding-top:12px;display:flex;align-items:center;gap:8px}",
    ".gx-av{width:34px;height:34px;border-radius:50%;background:#F08A24;color:#1F1405;display:grid;place-items:center;font-weight:700;font-size:12px;flex:none}",
    ".gx-who{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.25}.gx-who b{font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gx-who small{color:#8FA0C0;font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".gx-ib{display:inline-grid;place-items:center;min-width:34px;height:34px;padding:0 8px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:transparent;color:inherit;font:700 12px/1 inherit;cursor:pointer}",
    ".gx-ib:hover{background:rgba(255,255,255,.1)}.gx-ib .gx-i{width:17px;height:17px}",
    ".gx-top{position:fixed;inset-block-start:0;inset-inline:260px 0;height:56px;display:flex;align-items:center;gap:12px;padding:0 24px;z-index:55;background:color-mix(in srgb,var(--gx-bg,#F3F5F9) 86%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--gx-line,#E0E6F0);font:400 14px/1.4 'Noto Sans','Noto Sans Hebrew',system-ui,sans-serif;color:var(--gx-muted,#66748C)}",
    ".gx-crumb b{color:var(--gx-ink,#14233F);font-weight:700}.gx-cl{color:inherit;text-decoration:none}.gx-cl:hover{text-decoration:underline}",
    ".gx-search{margin-inline-start:auto;display:flex;align-items:center;gap:9px;min-width:260px;border:1px solid var(--gx-line,#E0E6F0);background:var(--gx-panel,#fff);color:var(--gx-muted,#66748C);border-radius:11px;padding:7px 12px;font:inherit;cursor:pointer;text-align:start}",
    ".gx-search:hover{border-color:#F08A24}.gx-search .gx-i{width:17px;height:17px}.gx-search kbd{margin-inline-start:auto;font:600 11px ui-monospace,Menlo,monospace;border:1px solid var(--gx-line,#E0E6F0);border-radius:6px;padding:1px 6px}",
    ".gx-top .gx-ib{border-color:var(--gx-line,#E0E6F0);background:var(--gx-panel,#fff);color:var(--gx-ink,#14233F)}.gx-top .gx-ib:hover{border-color:#F08A24}",
    ".gx-burger{display:none !important}",
    ".gx-spin svg{animation:gx-spin .6s linear}@keyframes gx-spin{to{transform:rotate(360deg)}}",
    ".gx-stage{position:fixed;inset-block:56px 0;inset-inline:260px 0;pointer-events:none;z-index:10}",
    ".gx-frame{display:none;position:absolute;inset:0;width:100%;height:100%;border:0;background:var(--gx-bg,#F3F5F9);pointer-events:auto}",
    ".gx-frame.on{display:block}",
    "html.gx-app body{overflow:hidden}html.gx-app #root{visibility:hidden}",
    ".gx-scrim{display:none}",
    ".gx-toast{position:fixed;inset-block-end:18px;inset-inline-start:50%;transform:translateX(-50%);background:#13213B;color:#fff;padding:10px 16px;border-radius:12px;font:600 13.5px 'Noto Sans','Noto Sans Hebrew',system-ui,sans-serif;z-index:2000;box-shadow:0 8px 24px rgba(0,0,0,.3)}",
    "@media (max-width:900px){html.gx-on body{padding-inline-start:0 !important}.gx-rail{transform:translateX(-100%);transition:transform .2s}[dir=rtl] .gx-rail{transform:translateX(100%)}html.gx-open .gx-rail{transform:none}html.gx-open .gx-scrim{display:block;position:fixed;inset:0;background:rgba(10,16,28,.5);z-index:58}.gx-top{inset-inline:0;padding:0 12px}.gx-stage{inset-inline:0}.gx-burger{display:inline-grid !important}.gx-search{min-width:0;flex:1}.gx-sl,.gx-search kbd{display:none}}",
    /* dialogs */
    "dialog.gx-dlg{border:0;border-radius:20px;padding:0;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--gx-panel,#fff);color:var(--gx-ink,#14233F);box-shadow:0 30px 80px -20px rgba(0,0,0,.45);font:400 14.5px/1.5 'Noto Sans','Noto Sans Hebrew',system-ui,sans-serif;overflow:auto}",
    "dialog.gx-dlg::backdrop{background:rgba(10,16,28,.5)}",
    ".gx-dlg h2{margin:0;font-size:19px;font-weight:700;padding:18px 22px 4px}",
    ".gx-dlg h3{margin:0;padding:14px 22px 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--gx-muted,#7C8AA3);font-weight:700}",
    "[dir=rtl] .gx-dlg h3{letter-spacing:0;text-transform:none;font-size:13px}",
    ".gx-row{display:flex;align-items:center;gap:14px;padding:11px 22px;border-bottom:1px solid var(--gx-line,rgba(128,140,160,.18))}",
    ".gx-t{flex:1;display:flex;flex-direction:column;line-height:1.35}.gx-t b{font-weight:600}.gx-t small{color:var(--gx-muted,#7C8AA3)}",
    ".gx-seg{display:inline-flex;border:1px solid var(--gx-line,rgba(128,140,160,.4));border-radius:11px;overflow:hidden}",
    ".gx-seg button{border:0;background:transparent;color:inherit;padding:6px 12px;font:700 12.5px/1.4 inherit;cursor:pointer}.gx-seg button[aria-pressed=true]{background:#F08A24;color:#1F1405}",
    ".gx-sw{width:40px;height:23px;border-radius:999px;background:rgba(128,140,160,.45);border:0;position:relative;cursor:pointer;padding:0}",
    ".gx-sw::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:17px;height:17px;border-radius:50%;background:#fff;transition:transform .15s}",
    ".gx-sw[aria-checked=true]{background:#F08A24}.gx-sw[aria-checked=true]::after{transform:translateX(17px)}[dir=rtl] .gx-sw[aria-checked=true]::after{transform:translateX(-17px)}",
    ".gx-foot{display:flex;gap:8px;justify-content:space-between;padding:14px 22px 18px;flex-wrap:wrap}",
    ".gx-btn{border:1px solid var(--gx-line,rgba(128,140,160,.45));background:transparent;color:inherit;border-radius:11px;padding:8px 15px;font:600 13.5px/1.4 inherit;cursor:pointer}.gx-btn.pri{background:#F08A24;border-color:#F08A24;color:#1F1405}",
    "dialog.gx-pal{width:min(620px,calc(100vw - 24px));margin-block-start:10vh}",
    ".gx-pal input{width:100%;border:0;border-bottom:1px solid var(--gx-line,#E0E6F0);padding:16px 20px;font:inherit;font-size:16px;background:transparent;color:inherit;outline:none;border-radius:20px 20px 0 0}",
    ".gx-pal ul{list-style:none;margin:0;padding:8px;max-height:52vh;overflow:auto}",
    ".gx-pal li button{width:100%;display:flex;align-items:center;gap:12px;border:0;background:transparent;color:inherit;padding:10px 12px;border-radius:11px;text-align:start;font:inherit;cursor:pointer}",
    ".gx-pal li button[aria-selected=true]{background:rgba(240,138,36,.16)}.gx-pal li small{margin-inline-start:auto;color:var(--gx-muted,#7C8AA3)}.gx-pal .gx-i{width:18px;height:18px}.gx-none{padding:14px;color:var(--gx-muted,#7C8AA3)}",
    ".gx-rail :focus-visible,.gx-top :focus-visible,.gx-dlg :focus-visible{outline:2px solid #F08A24;outline-offset:2px}",
    /* the preferences themselves */
    "html.gp-large{zoom:1.1}",
    "html.gp-calm *,html.gp-calm *::before,html.gp-calm *::after{transition:none !important;animation:none !important}",
    "html.gp-no-birthdays #home-birthdays{display:none !important}",
    "html.gp-no-news #tile-news{display:none !important}",
    "html.gp-compact table td,html.gp-compact table th{padding-block:5px !important}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- start ---------- */
  function tick() { var s = sig(); if (!built || s !== lastSig) { if (G.sessionUser()) { cur = parse(); build(); route(); } else teardown(); } }
  function fab() {
    /* signed out: the sign-in page still gets a refresh button */
    var f = $("#gx-fab");
    if (G.sessionUser()) { if (f) f.remove(); return; }
    if (!f) { f = document.createElement("button"); f.id = "gx-fab"; f.type = "button"; f.className = "gx-fab"; f.innerHTML = svg(ic.refresh);
      f.onclick = function () { f.classList.add("gx-spin"); setTimeout(function () { if (typeof window.refreshApp === "function") window.refreshApp(); else location.reload(); }, 350); };
      document.body.appendChild(f); }
    f.title = t("Refresh", "רענון"); f.setAttribute("aria-label", t("Refresh", "רענון"));
  }
  var fst = document.createElement("style");
  fst.textContent = ".gx-fab{position:fixed;inset-block-start:10px;inset-inline-end:10px;z-index:900;width:38px;height:38px;border-radius:11px;border:1px solid rgba(128,140,160,.45);background:rgba(255,255,255,.85);color:#1C2D4A;display:grid;place-items:center;cursor:pointer;padding:0}:root[data-theme=dark] .gx-fab{background:rgba(20,27,39,.9);color:#E6ECF7}.gx-fab .gx-i{width:18px;height:18px}.gx-fab.gx-spin svg{animation:gx-spin .6s linear}@keyframes gx-spin{to{transform:rotate(360deg)}}";
  document.head.appendChild(fst);
  function start() { tick(); fab(); setInterval(function () { tick(); fab(); }, 700); window.addEventListener("hashchange", function () { if (built) route(); }); window.addEventListener("popstate", function () { if (built) route(); }); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
