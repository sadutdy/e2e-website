/* Google Analytics, loaded only after the visitor accepts. No form values are ever sent. */
(function () {
  var ID = "G-YWNLTV5MCN";
  var KEY = "e2e-analytics-consent";
  var loaded = false;

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function load() {
    if (loaded) return;
    loaded = true;
    window["ga-disable-" + ID] = false;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", ID);
  }

  function stop() {
    window["ga-disable-" + ID] = true;
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (name.indexOf("_ga") !== 0) return;
      ["", "; domain=." + location.hostname].forEach(function (d) {
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
      });
    });
  }

  function track(event) {
    if (loaded && read() === "yes") gtag("event", event);
  }

  function banner() {
    if (document.getElementById("consent")) return;
    var box = document.createElement("div");
    box.id = "consent";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Analytics cookies");
    box.style.cssText = "position:fixed;left:16px;right:16px;bottom:104px;max-width:380px;z-index:1000;" +
      "background:#111b32;color:#fff;border:1px solid #2a3a63;border-radius:14px;padding:16px;" +
      "font:14px/1.5 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)";
    box.innerHTML = '<p style="margin:0 0 12px">May we use Google Analytics cookies to see how this site is used? ' +
      '<a href="privacy.html" style="color:#e8b04b">Privacy</a></p>' +
      '<div style="display:flex;gap:10px">' +
      '<button type="button" data-c="yes" style="flex:1;padding:10px;border-radius:9px;border:1px solid #e8b04b;background:#e8b04b;color:#1a1405;font-weight:700;cursor:pointer">Accept</button>' +
      '<button type="button" data-c="no" style="flex:1;padding:10px;border-radius:9px;border:1px solid #e8b04b;background:transparent;color:#fff;font-weight:700;cursor:pointer">Decline</button>' +
      "</div>";
    box.addEventListener("click", function (e) {
      var v = e.target.getAttribute("data-c");
      if (!v) return;
      save(v);
      box.remove();
      if (v === "yes") load(); else stop();
    });
    document.body.appendChild(box);
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("#cookie-choice")) { e.preventDefault(); banner(); return; }
    if (e.target.closest("[data-wa]")) track("whatsapp_click");
    else if (e.target.closest('a[href^="tel:"]')) track("phone_click");
  }, true);

  document.addEventListener("submit", function (e) {
    if (e.target.id === "lead" || e.target.id === "quote") track("generate_lead");
  }, true);

  var choice = read();
  if (choice === "yes") load();
  else if (choice !== "no") banner();
})();
