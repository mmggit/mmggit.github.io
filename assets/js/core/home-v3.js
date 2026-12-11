/* OVI Wellness homepage v3: header menus, therapy tab slider, mobile sliders, FAQ accordion. No dependencies. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  /* ---------- header ---------- */
  var header = $("[data-header]");
  function onScroll() { if (header) header.classList.toggle("is-solid", window.scrollY > 40); }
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

  /* ---------- progress/counter helper ---------- */
  function paint(pager, index, total) {
    if (!pager) return;
    $$(".progress i", pager).forEach(function (s, i) { s.classList.toggle("is-on", i === index); });
    var c = $("[data-counter]", pager);
    if (c) c.textContent = pad(index + 1) + " / " + pad(total);
  }

  /* ---------- therapy tab slider ---------- */
  var ts = $("[data-therapy-slider]");
  if (ts) {
    var tabs = $$('[role="tab"]', ts);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var pager = $(":scope > .pager", ts);
    var cur = 0;
    var prevBtns = $$("[data-slide-prev]", ts), nextBtns = $$("[data-slide-next]", ts);
    var show = function (i, focus) {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === cur;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[k].classList.toggle("is-active", on);
      });
      paint(pager, cur, tabs.length);
      if (focus) tabs[cur].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = null;
        if (k === "ArrowRight" || k === "ArrowDown") n = i + 1;
        else if (k === "ArrowLeft" || k === "ArrowUp") n = i - 1;
        else if (k === "Home") n = 0;
        else if (k === "End") n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); show(n, true); }
      });
    });
    prevBtns.forEach(function (b) { b.addEventListener("click", function () { show(cur - 1); }); });
    nextBtns.forEach(function (b) { b.addEventListener("click", function () { show(cur + 1); }); });

    // Icon strip links jump to the matching tab
    $$("[data-tab-link]").forEach(function (a) {
      a.addEventListener("click", function () { show(parseInt(a.getAttribute("data-tab-link"), 10) || 0); });
    });
    // Deep link (#panel-xyz / #tab-xyz)
    var m = /^#(?:tab|panel)-(\w+)/.exec(location.hash);
    if (m) tabs.forEach(function (t, i) { if (t.id === "tab-" + m[1]) show(i); });

    // Mobile price toggle
    $$(".lab-toggle", ts).forEach(function (b) {
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", open ? "true" : "false");
        document.getElementById(b.getAttribute("aria-controls")).classList.toggle("is-open", open);
      });
    });
  }

  /* ---------- swipe sliders (services, blogs): scroll-snap + pager ---------- */
  $$("[data-slider]").forEach(function (s) {
    var track = $("[data-track]", s), slides = $$("[data-slide], .slider-track > li", s);
    slides = slides.filter(function (n, i, a) { return a.indexOf(n) === i; });
    var pg = $(".pager", s), cur = 0;
    var prev = $("[data-prev]", s), next = $("[data-next]", s);
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
    }
    function sync() {
      var x = track.scrollLeft, best = 0, d = Infinity;
      slides.forEach(function (sl, i) {
        var dist = Math.abs(sl.offsetLeft - slides[0].offsetLeft - x);
        if (dist < d) { d = dist; best = i; }
      });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) best = slides.length - 1;
      cur = best;
      paint(pg, cur, slides.length);
      if (prev) prev.disabled = cur === 0;
      if (next) next.disabled = cur === slides.length - 1;
    }
    var raf = 0;
    track.addEventListener("scroll", function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    if (prev) prev.addEventListener("click", function () { go(cur - 1); });
    if (next) next.addEventListener("click", function () { go(cur + 1); });
    track.addEventListener("keydown", function (e) {
      if (window.innerWidth > 767) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    });
    window.addEventListener("resize", sync);
    sync();
  });

  /* ---------- FAQ accordion (one open at a time) ---------- */
  var acc = $("[data-accordion]");
  if (acc) {
    var items = $$(".acc-item", acc);
    var set = function (item, open) {
      var b = $(".acc-btn", item), p = document.getElementById(b.getAttribute("aria-controls"));
      item.classList.toggle("is-open", open);
      b.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) p.removeAttribute("hidden"); else p.setAttribute("hidden", "");
    };
    items.forEach(function (item) {
      $(".acc-btn", item).addEventListener("click", function () {
        var open = !item.classList.contains("is-open");
        items.forEach(function (o) { if (o !== item) set(o, false); });
        set(item, open);
      });
    });
  }
})();
