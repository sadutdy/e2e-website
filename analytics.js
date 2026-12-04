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
    box.setAttribute("aria-label", "Cookie consent");
    // Styled in src/site.css.
    box.innerHTML = '<div class="consent-in"><p>May we use cookies to understand how our website is used and improve it? ' +
      '<a href="/privacy.html">Privacy</a></p>' +
      '<div class="consent-actions"><button type="button" data-c="no">Decline</button>' +
      '<button type="button" data-c="yes">Accept</button></div></div>';
    // Lets the page lift the WhatsApp button above the bar, whatever its height.
    function fit() { document.documentElement.style.setProperty("--consent-h", box.offsetHeight + "px"); }
    function close() { window.removeEventListener("resize", fit); box.remove(); document.documentElement.style.removeProperty("--consent-h"); }
    box.addEventListener("click", function (e) {
      var v = e.target.getAttribute("data-c");
      if (!v) return;
      save(v);
      close();
      if (v === "yes") load(); else stop();
    });
    document.body.appendChild(box);
    fit();
    window.addEventListener("resize", fit);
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
