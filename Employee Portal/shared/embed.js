/* =====================================================================
   When an app runs inside the portal shell (an iframe of index.html),
   this marks the page <html class="embed"> so shared/kit.css can drop the
   app's own top bar and logo, and sends every link back to the portal, to
   another app or to Sign out through the shell instead of navigating the
   frame. Loaded after shared/portal.js. A page opened on its own is not
   touched.
   ===================================================================== */
(function () {
  "use strict";
  var inFrame = false;
  try { inFrame = window.top !== window.self && !!window.parent.GalilShell; } catch (e) {}
  if (!inFrame) return;
  var root = document.documentElement;
  root.classList.add("embed");
  var me = document.currentScript, ROOT = me && me.src ? me.src.replace(/shared\/embed\.js.*$/, "") : "";
  var SHELL = window.parent.GalilShell;
  var APPS = { taskana: 1, handbook: 1, kb: 1, hr: 1, news: 1 };
  function hubRoute(u) {
    /* a link into the portal: the home page, WorkDesk or Sign out */
    if (u.origin + u.pathname !== ROOT.replace(/\/$/, "") + "/index.html" && u.origin + u.pathname !== ROOT) return null;
    return u.hash || "#/";
  }
  function appRoute(u) {
    var rel = (u.origin + u.pathname).replace(ROOT, "");
    var m = /^(taskana|handbook|kb|hr|news)\//.exec(rel);
    if (!m || !APPS[m[1]]) return null;
    var h = u.hash.replace(/^#\/?/, "");
    return "#/a/" + m[1] + (h ? "/" + h : "");
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    var u; try { u = new URL(a.getAttribute("href"), location.href); } catch (x) { return; }
    if (u.origin !== location.origin) return;
    var same = u.origin + u.pathname === location.origin + location.pathname;
    var r = hubRoute(u);
    if (r) { e.preventDefault(); if (r === "#signout") SHELL.signOut(); else SHELL.go(r); return; }
    if (same) return;
    var ar = appRoute(u);
    if (ar) { e.preventDefault(); SHELL.go(ar); }
  }, true);
  /* Sign out and "back to the portal" called from script */
  try {
    if (typeof GalilPortal !== "undefined") GalilPortal.signOut = function () { SHELL.signOut(); };
  } catch (e) {}
})();
