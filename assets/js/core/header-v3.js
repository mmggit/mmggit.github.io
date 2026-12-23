/* OVI Wellness header v3: dropdown menus, mobile menu, solid-on-scroll, language buttons. No dependencies.
   Called by components.js after it renders the header (window.OVI_initHeader). */
(function () {
  "use strict";
  window.OVI_initHeader = function () {
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var header = $("[data-header]");
    if (!header || header.getAttribute("data-ready")) return;
    header.setAttribute("data-ready", "1");
  var solidAlways = !document.body.classList.contains("home-v3");
    function onScroll() { if (header) header.classList.toggle("is-solid", solidAlways || window.scrollY > 40); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var toggle = $(".menu-toggle");
  var mobileMenu = $("#mobile-menu");
  function setMobile(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) mobileMenu.removeAttribute("hidden"); else mobileMenu.setAttribute("hidden", "");
  }
  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () { setMobile(toggle.getAttribute("aria-expanded") !== "true"); });
    $$("a", mobileMenu).forEach(function (a) { a.addEventListener("click", function () { setMobile(false); }); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1099) setMobile(false); });
  }

  var menus = $$("[data-menu]");
  function closeMenus(except) {
    menus.forEach(function (m) {
      if (m === except) return;
      m.classList.remove("is-open");
      var b = $(".menu-trigger", m);
      if (b) b.setAttribute("aria-expanded", "false");
    });
  }
  menus.forEach(function (m) {
    var b = $(".menu-trigger", m);
    if (!b) return;
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !m.classList.contains("is-open");
      closeMenus(m);
      m.classList.toggle("is-open", open);
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
    if (m.classList.contains("has-menu")) {
      m.addEventListener("mouseenter", function () { if (window.innerWidth > 1099) { closeMenus(m); m.classList.add("is-open"); b.setAttribute("aria-expanded", "true"); } });
      m.addEventListener("mouseleave", function () { m.classList.remove("is-open"); b.setAttribute("aria-expanded", "false"); });
    }
  });
  document.addEventListener("click", function () { closeMenus(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeMenus(); if (toggle && toggle.getAttribute("aria-expanded") === "true") { setMobile(false); toggle.focus(); } }
  });

  // Language: reuse the site's i18n (stored choice) when present
  $$("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      var l = b.getAttribute("data-lang");
      try { if (window.OVI_I18N && window.OVI_I18N.setLanguage) { window.OVI_I18N.setLanguage(l); } else { localStorage.setItem("ovi_lang", l); } } catch (e) {}
      closeMenus();
    });
  });


    // Mobile menu: "Treatments" expands to the service pages
    $$(".m-sub-toggle", header).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sub = document.getElementById(btn.getAttribute("aria-controls"));
        var open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        if (sub) { if (open) sub.removeAttribute("hidden"); else sub.setAttribute("hidden", ""); }
      });
    });
  };
})();
