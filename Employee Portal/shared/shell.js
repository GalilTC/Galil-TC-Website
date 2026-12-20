/* =====================================================================
   GALIL portal shell — the slim app rail every page shares.
   Logo (back to the Employee Portal), one coloured icon per app, a refresh
   button, Settings and Sign out. It appears once someone is signed in; on
   the sign-in page there is only a refresh button.
   Settings (language, theme, density, text size, motion, home page
   widgets) are kept in this browser under "galil-portal-prefs".
   Needs shared/portal.js to be loaded first.
   ===================================================================== */
(function () {
  "use strict";
  if (typeof GalilPortal === "undefined") return;
  var G = GalilPortal, PREF_KEY = "galil-portal-prefs", THEME_KEY = "galil-workdesk-theme";
  var script = document.currentScript, ROOT = script && script.src ? script.src.replace(/shared\/shell\.js.*$/, "") : "";
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function t(en, he) { return G.t(en, he); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- preferences ---------- */
  var DEF = { density: "comfortable", size: "normal", calm: 0, birthdays: 1, news: 1 };
  function prefs() { var o = {}; try { o = JSON.parse(get(PREF_KEY) || "{}") || {}; } catch (e) {} var r = {}; for (var k in DEF) r[k] = o[k] === undefined ? DEF[k] : o[k]; return r; }
  function setPref(k, v) { var p = prefs(); p[k] = v; put(PREF_KEY, JSON.stringify(p)); applyPrefs(); }
  function applyPrefs() {
    var p = prefs(), c = document.documentElement.classList;
    c.toggle("gp-compact", p.density === "compact"); c.toggle("gp-large", p.size === "large"); c.toggle("gp-calm", !!+p.calm);
    c.toggle("gp-no-birthdays", !+p.birthdays); c.toggle("gp-no-news", !+p.news);
  }
  applyPrefs();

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
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  function svg(p, cls) { return '<svg class="' + (cls || "gs-i") + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>"; }
  var APPS = [
    { id: "home", c: "#E6ECF7", en: "Employee Portal", he: "פורטל העובדים", url: "index.html", key: null },
    { id: "wd", c: "#F59A3E", en: "WorkDesk", he: "WorkDesk", url: "index.html#/workdesk", key: "workdesk" },
    { id: "tk", c: "#6FA8EC", en: "Taskana", he: "Taskana", url: "taskana/index.html", key: "taskana" },
    { id: "hb", c: "#B493E3", en: "Handbook", he: "מדריך למשתמש", url: "handbook/index.html", key: "handbook" },
    { id: "kb", c: "#4FC8BA", en: "Knowledge Base", he: "מאגר ידע", url: "kb/index.html", key: "kb" },
    { id: "hr", c: "#EE6FA6", en: "Human Resources", he: "משאבי אנוש", url: "hr/index.html", key: "hr" },
    { id: "nw", c: "#98B466", en: "News", he: "חדשות", url: "news/index.html", key: "news" }
  ];
  function here() {
    var p = location.pathname;
    if (/\/taskana\//.test(p)) return "tk"; if (/\/handbook\//.test(p)) return "hb"; if (/\/kb\//.test(p)) return "kb";
    if (/\/hr\//.test(p)) return "hr"; if (/\/news\//.test(p)) return "nw";
    return /^#\/workdesk/.test(location.hash) ? "wd" : "home";
  }
  function allowed(a, acc) { if (!a.key) return true; var v = acc[a.key]; return v === true || (v && v !== "none"); }
  function urlOf(a) { return ROOT + (a.id === "hb" && G.lang() === "he" ? "handbook/he.html" : a.url); }

  /* ---------- styles ---------- */
  var css = [
    "html.gs-on body{padding-inline-start:68px !important}",
    "html.gs-on .topbar .iconlink{display:none}",
    ".gs-rail{position:fixed;inset-block:0;inset-inline-start:0;width:68px;background:#13213B;color:#E6ECF7;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 0;z-index:900;font-family:'Noto Sans','Noto Sans Hebrew',system-ui,sans-serif;box-shadow:inset -1px 0 0 rgba(255,255,255,.06)}",
    "[dir=rtl] .gs-rail{box-shadow:inset 1px 0 0 rgba(255,255,255,.06)}",
    ".gs-rail a,.gs-rail button{position:relative;width:44px;height:44px;border-radius:13px;border:0;background:transparent;color:var(--c,#E6ECF7);display:grid;place-items:center;cursor:pointer;text-decoration:none;padding:0}",
    ".gs-rail a:hover,.gs-rail button:hover{background:rgba(255,255,255,.1)}",
    ".gs-rail a[aria-current=page]{background:rgba(255,255,255,.12)}",
    ".gs-rail a[aria-current=page]::before{content:'';position:absolute;inset-inline-start:-12px;top:11px;bottom:11px;width:4px;border-radius:0 4px 4px 0;background:#F08A24}",
    "[dir=rtl] .gs-rail a[aria-current=page]::before{border-radius:4px 0 0 4px}",
    ".gs-rail .gs-i{width:22px;height:22px}",
    ".gs-rail .gs-logo{width:48px;height:48px;margin-bottom:8px}.gs-rail .gs-logo svg{width:38px;height:38px}",
    ".gs-rail .gs-sp{flex:1}",
    ".gs-rail .off{opacity:.4}",
    ".gs-rail [data-gstip]:hover::after,.gs-rail [data-gstip]:focus-visible::after{content:attr(data-gstip);position:absolute;inset-inline-start:56px;top:50%;transform:translateY(-50%);background:#0A0F18;color:#fff;font-size:12.5px;font-weight:600;padding:5px 10px;border-radius:8px;white-space:nowrap;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.35)}",
    ".gs-rail :focus-visible{outline:2px solid #F08A24;outline-offset:2px}",
    ".gs-rail .gs-spin svg{animation:gs-spin .6s linear}",
    "@keyframes gs-spin{to{transform:rotate(360deg)}}",
    ".gs-fab{position:fixed;inset-block-start:10px;inset-inline-end:10px;z-index:900;width:38px;height:38px;border-radius:11px;border:1px solid rgba(128,140,160,.45);background:rgba(255,255,255,.85);color:#1C2D4A;display:grid;place-items:center;cursor:pointer;padding:0}",
    ":root[data-theme=dark] .gs-fab{background:rgba(20,27,39,.9);color:#E6ECF7}",
    ".gs-fab svg{width:18px;height:18px}.gs-fab.gs-spin svg{animation:gs-spin .6s linear}",
    ".gs-menu{display:none}",
    "@media (max-width:860px){html.gs-on body{padding-inline-start:0 !important}.gs-rail{transform:translateX(-100%);transition:transform .2s}[dir=rtl] .gs-rail{transform:translateX(100%)}html.gs-open .gs-rail{transform:none}.gs-menu{display:grid;position:fixed;inset-block-end:14px;inset-inline-start:12px;z-index:901;width:46px;height:46px;border-radius:50%;border:0;background:#13213B;color:#fff;place-items:center;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer;padding:0}.gs-menu svg{width:22px;height:22px}.gs-scrim{position:fixed;inset:0;background:rgba(10,16,28,.5);z-index:899}}",
    /* settings dialog */
    "dialog.gs-dlg{border:0;border-radius:20px;padding:0;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--panel,var(--card,#fff));color:var(--ink,#1C2D4A);box-shadow:0 30px 80px -20px rgba(0,0,0,.45);font-family:'Noto Sans','Noto Sans Hebrew',system-ui,sans-serif;font-size:14.5px;overflow:auto;z-index:1000}",
    "dialog.gs-dlg::backdrop{background:rgba(10,16,28,.5)}",
    ".gs-dlg h2{margin:0;font-size:19px;font-weight:700;padding:18px 22px 4px}",
    ".gs-dlg h3{margin:0;padding:14px 22px 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#7C8AA3;font-weight:700}",
    "[dir=rtl] .gs-dlg h3{letter-spacing:0;text-transform:none;font-size:13px}",
    ".gs-row{display:flex;align-items:center;gap:14px;padding:11px 22px;border-bottom:1px solid rgba(128,140,160,.18)}",
    ".gs-row .gs-t{flex:1;display:flex;flex-direction:column;line-height:1.35}.gs-row small{color:#7C8AA3}",
    ".gs-seg{display:inline-flex;border:1px solid rgba(128,140,160,.4);border-radius:11px;overflow:hidden}",
    ".gs-seg button{border:0;background:transparent;color:inherit;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}",
    ".gs-seg button[aria-pressed=true]{background:#F08A24;color:#1F1405}",
    ".gs-sw{width:40px;height:23px;border-radius:999px;background:rgba(128,140,160,.45);border:0;position:relative;cursor:pointer;padding:0}",
    ".gs-sw::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:17px;height:17px;border-radius:50%;background:#fff;transition:transform .15s}",
    ".gs-sw[aria-checked=true]{background:#F08A24}.gs-sw[aria-checked=true]::after{transform:translateX(17px)}[dir=rtl] .gs-sw[aria-checked=true]::after{transform:translateX(-17px)}",
    ".gs-foot{display:flex;gap:8px;justify-content:space-between;padding:14px 22px 18px;flex-wrap:wrap}",
    ".gs-btn{border:1px solid rgba(128,140,160,.45);background:transparent;color:inherit;border-radius:11px;padding:8px 15px;font:inherit;font-weight:600;font-size:13.5px;cursor:pointer}",
    ".gs-btn.pri{background:#F08A24;border-color:#F08A24;color:#1F1405}",
    /* the preferences themselves */
    "html.gp-large{zoom:1.1}",
    "html.gp-calm *,html.gp-calm *::before,html.gp-calm *::after{transition:none !important;animation:none !important}",
    "html.gp-no-birthdays #home-birthdays{display:none !important}",
    "html.gp-no-news #tile-news{display:none !important}",
    "html.gp-compact table td,html.gp-compact table th{padding-block:5px !important}",
    "html.gp-compact .card,html.gp-compact .panel{--gp-d:1}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- the logo ---------- */
  var MARK = '<svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#1F3A66"/><path d="M26 12.5A9 9 0 1 0 27 20h-8" fill="none" stroke="#F08A24" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26.5" cy="10.5" r="2" fill="#fff"/></svg>';

  /* ---------- refresh ---------- */
  function refresh(btn) { if (btn) btn.classList.add("gs-spin"); setTimeout(function () { if (typeof window.refreshApp === "function") window.refreshApp(); else location.reload(); }, 350); }

  /* ---------- the rail ---------- */
  var rail = null, fab = null, menuBtn = null, scrim = null, lastKey = "", dlg = null;
  function build() {
    var u = G.sessionUser && G.sessionUser(), acc = u ? G.access(u) : null;
    var key = (u ? u.id || u.email : "-") + "|" + G.lang() + "|" + here() + "|" + (acc ? JSON.stringify(acc) : "");
    if (key === lastKey) return; lastKey = key;
    if (!u) { clearRail(); if (!fab) { fab = document.createElement("button"); fab.className = "gs-fab"; fab.type = "button"; fab.innerHTML = svg(ic.refresh, ""); fab.onclick = function () { refresh(fab); }; document.body.appendChild(fab); }
      fab.title = fab.setAttribute("aria-label", t("Refresh", "רענון")) || t("Refresh", "רענון"); return; }
    if (fab) { fab.remove(); fab = null; }
    var cur = here(), h = "";
    APPS.forEach(function (a) {
      var ok = allowed(a, acc), name = t(a.en, a.he);
      if (a.id === "home") h += '<a class="gs-logo" href="' + esc(urlOf(a)) + '" data-gstip="' + esc(t("Back to the Employee Portal", "חזרה לפורטל העובדים")) + '" aria-label="' + esc(t("GALIL Employee Portal, home", "פורטל העובדים של גליל, דף הבית")) + '"' + (cur === "home" ? ' aria-current="page"' : "") + ">" + MARK + "</a>";
      else if (ok) h += '<a href="' + esc(urlOf(a)) + '" style="--c:' + a.c + '" data-gstip="' + esc(name) + '" aria-label="' + esc(name) + '"' + (cur === a.id ? ' aria-current="page"' : "") + ">" + svg(ic[a.id]) + "</a>";
      else h += '<button type="button" class="off" style="--c:' + a.c + '" data-gstip="' + esc(name + " · " + t("no access", "אין הרשאה")) + '" aria-label="' + esc(name + ", " + t("no access", "אין הרשאה")) + '" aria-disabled="true">' + svg(ic.lock) + "</button>";
    });
    h += '<span class="gs-sp"></span>';
    h += '<button type="button" id="gs-rf" data-gstip="' + esc(t("Refresh", "רענון")) + '" aria-label="' + esc(t("Refresh", "רענון")) + '">' + svg(ic.refresh) + "</button>";
    h += '<button type="button" id="gs-set" data-gstip="' + esc(t("Settings", "הגדרות")) + '" aria-label="' + esc(t("Settings", "הגדרות")) + '">' + svg(ic.gear) + "</button>";
    h += '<button type="button" id="gs-out" data-gstip="' + esc(t("Log out", "התנתקות")) + '" aria-label="' + esc(t("Log out", "התנתקות")) + '">' + svg(ic.out) + "</button>";
    if (!rail) { rail = document.createElement("nav"); rail.className = "gs-rail"; document.body.appendChild(rail); }
    rail.setAttribute("aria-label", t("Apps", "יישומים")); rail.innerHTML = h; document.documentElement.classList.add("gs-on");
    rail.querySelector("#gs-rf").onclick = function () { refresh(this); };
    rail.querySelector("#gs-set").onclick = openSettings;
    rail.querySelector("#gs-out").onclick = function () { var same = here() === "home" || here() === "wd"; G.signOut(ROOT); if (same) setTimeout(function () { location.reload(); }, 60); };
    rail.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { document.documentElement.classList.remove("gs-open"); if (scrim) { scrim.remove(); scrim = null; } setTimeout(function () { lastKey = ""; build(); }, 50); }); });
    if (!menuBtn) { menuBtn = document.createElement("button"); menuBtn.type = "button"; menuBtn.className = "gs-menu"; menuBtn.innerHTML = svg('<path d="M4 7h16M4 12h16M4 17h16"/>', "");
      menuBtn.onclick = function () { var o = document.documentElement.classList.toggle("gs-open"); if (o) { scrim = document.createElement("div"); scrim.className = "gs-scrim"; scrim.onclick = function () { document.documentElement.classList.remove("gs-open"); scrim.remove(); scrim = null; }; document.body.appendChild(scrim); } else if (scrim) { scrim.remove(); scrim = null; } };
      document.body.appendChild(menuBtn); }
    menuBtn.setAttribute("aria-label", t("Apps", "יישומים"));
  }
  function clearRail() { if (rail) { rail.remove(); rail = null; } if (menuBtn) { menuBtn.remove(); menuBtn = null; } document.documentElement.classList.remove("gs-on", "gs-open"); }

  /* ---------- settings ---------- */
  function themeMode() { var v = get(THEME_KEY); return v === "dark" || v === "light" ? v : "auto"; }
  function seg(attr, cur, opts) { return '<span class="gs-seg" role="group">' + opts.map(function (o) { return '<button type="button" ' + attr + '="' + o[0] + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + esc(o[1]) + "</button>"; }).join("") + "</span>"; }
  function sw(k, on, label) { return '<button type="button" class="gs-sw" role="switch" data-sw="' + k + '" aria-checked="' + (!!+on) + '" aria-label="' + esc(label) + '"></button>'; }
  function row(title, desc, ctl) { return '<div class="gs-row"><div class="gs-t"><b style="font-weight:600">' + esc(title) + "</b>" + (desc ? "<small>" + esc(desc) + "</small>" : "") + "</div>" + ctl + "</div>"; }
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
      + "<h3>" + esc(t("Employee Portal home", "דף הבית של הפורטל")) + "</h3>"
      + row(t("Show birthdays", "הצגת ימי הולדת"), "", sw("birthdays", p.birthdays, t("Show birthdays", "הצגת ימי הולדת")))
      + row(t("Show the News tile", "הצגת אריח החדשות"), "", sw("news", p.news, t("Show the News tile", "הצגת אריח החדשות")))
      + '<div class="gs-foot"><button type="button" class="gs-btn" data-reset>' + esc(t("Reset to defaults", "איפוס לברירות מחדל")) + '</button><button type="button" class="gs-btn pri" data-close>' + esc(t("Done", "סיום")) + "</button></div>";
    dlg.querySelectorAll("[data-lang]").forEach(function (b) { b.onclick = function () { G.setLang(b.dataset.lang); }; });
    dlg.querySelectorAll("[data-theme-m]").forEach(function (b) { b.onclick = function () { var v = b.dataset.themeM; if (v === "auto") put(THEME_KEY, null); else put(THEME_KEY, v); document.documentElement.setAttribute("data-theme", G.theme()); drawSettings(); }; });
    dlg.querySelectorAll("[data-pref-density]").forEach(function (b) { b.onclick = function () { setPref("density", b.dataset.prefDensity); drawSettings(); }; });
    dlg.querySelectorAll("[data-pref-size]").forEach(function (b) { b.onclick = function () { setPref("size", b.dataset.prefSize); drawSettings(); }; });
    dlg.querySelectorAll("[data-sw]").forEach(function (b) { b.onclick = function () { var k = b.dataset.sw; setPref(k, +prefs()[k] ? 0 : 1); drawSettings(); }; });
    dlg.querySelector("[data-reset]").onclick = function () { put(PREF_KEY, null); put(THEME_KEY, null); document.documentElement.setAttribute("data-theme", G.theme()); applyPrefs(); drawSettings(); };
    dlg.querySelector("[data-close]").onclick = function () { dlg.close(); };
  }
  function openSettings() {
    if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "gs-dlg"; dlg.setAttribute("aria-label", "Settings"); dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); document.body.appendChild(dlg); }
    drawSettings(); if (!dlg.open) dlg.showModal();
  }
  G.openSettings = openSettings;

  /* ---------- go ---------- */
  function start() { build(); setInterval(build, 700); window.addEventListener("hashchange", function () { lastKey = ""; build(); }); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
