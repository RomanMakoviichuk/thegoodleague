/* The Good League — site behaviour (no dependencies) */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");
  /* The site animates for everyone (client's call, 20 Dec). ?motion=off turns animation off for the session. */
  var reduceMotion = false;
  try {
    if (/[?&]motion=off\b/.test(location.search)) sessionStorage.setItem("tgl-motion", "off");
    if (/[?&]motion=on\b/.test(location.search)) sessionStorage.removeItem("tgl-motion");
    reduceMotion = sessionStorage.getItem("tgl-motion") === "off";
  } catch (e) {}

  /* ---------- Header: shadow on scroll ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Active nav link ---------- */
  var path = location.pathname.replace(/index\.html$/, "");
  document.querySelectorAll(".nav a, .menu a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href) return;
    /* "Talent" stays highlighted on category and profile pages too */
    if (href === "/thegoodleague/" ? path === "/thegoodleague/" : path.indexOf(href) === 0) a.setAttribute("aria-current", "page");
  });

  /* ---------- Full-screen mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  if (toggle && menu) {
    var lastFocus = null;
    var focusables = function () { return menu.querySelectorAll("a, button"); };
    var open = function () {
      lastFocus = document.activeElement;
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add("is-open"); });
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("menu-open");
      var f = focusables(); if (f.length) f[0].focus();
    };
    var close = function () {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
      setTimeout(function () { menu.hidden = true; }, reduceMotion ? 0 : 300);
      if (lastFocus) lastFocus.focus();
    };
    toggle.addEventListener("click", function () {
      toggle.getAttribute("aria-expanded") === "true" ? close() : open();
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("[data-menu-close]") || e.target.closest("a")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (menu.hidden) return;
      if (e.key === "Escape") { close(); return; }
      if (e.key === "Tab") {           /* keep focus inside the menu */
        var f = focusables(), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 960 && !menu.hidden) close();
    });
  }

  /* ---------- Hero slow crossfade ---------- */
  var slides = document.querySelectorAll(".hero__slide");
  var counter = document.querySelector("[data-hero-count]");
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };
  if (counter) counter.innerHTML = "<b>01</b> / " + pad2(slides.length);
  if (slides.length > 1 && !reduceMotion) {
    var current = 0;
    setInterval(function () {
      slides[current].classList.remove("is-active");
      current = (current + 1) % slides.length;
      slides[current].classList.add("is-active");
      if (counter) counter.innerHTML = "<b>" + pad2(current + 1) + "</b> / " + pad2(slides.length);
    }, 6500);
  }

  /* ---------- Talent grids (re-rendered live from talent.js) ---------- */
  var talent = window.GL_TALENT || [];
  var R = window.GLRender;
  if (R && talent.length) {
    document.querySelectorAll("[data-talent-grid]").forEach(function (el) {
      el.innerHTML = R.grid(talent, el.getAttribute("data-talent-grid"));
    });
  }

  /* ---------- Contact: pre-fill from a profile's "Enquire" button ---------- */
  var enquiry = document.getElementById("enquiry-message");
  if (enquiry) {
    var req = new URLSearchParams(location.search).get("talent");
    var who = talent.filter(function (t) { return t.slug === req; })[0];
    if (who) {
      var subj = document.getElementById("enquiry-subject");
      if (subj) subj.value = "Booking enquiry: " + who.name;
      enquiry.value = "Hello,\n\nWe would like to check availability for " + who.name + ".\n\nProject / client:\nDates:\nLocation:\nUsage:\n";
    }
  }
  /* ---------- Forms: client-side validation ---------- */
  document.querySelectorAll("form[data-validate]").forEach(function (form) {
    form.setAttribute("novalidate", "");
    var status = form.querySelector(".form-status");

    var setError = function (field, msg) {
      var wrap = field.closest(".field");
      var out = wrap && wrap.querySelector(".field__error");
      field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (out) out.textContent = msg || "";
    };

    var check = function (field) {
      var v = field.type === "file" ? null : field.value.trim();
      if (field.type === "checkbox") {
        if (field.required && !field.checked) return "Please tick this box to continue.";
        return "";
      }
      if (field.type === "file") {
        var n = field.files ? field.files.length : 0;
        var min = +field.getAttribute("data-min-files") || 0;
        var max = +field.getAttribute("data-max-files") || 99;
        if (n < min) return "Please choose at least " + min + " photos.";
        if (n > max) return "Please choose no more than " + max + " photos.";
        for (var i = 0; i < n; i++) {
          if (!/^image\//.test(field.files[i].type)) return "Photos must be image files (JPG or PNG).";
          if (field.files[i].size > 10 * 1024 * 1024) return "Each photo must be under 10 MB.";
        }
        return "";
      }
      if (field.required && !v) return "This field is required.";
      if (!v) return "";
      if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Please enter a valid email address.";
      if (field.type === "tel" && !/^[+()\d\s-]{7,20}$/.test(v)) return "Please enter a valid phone number.";
      if (field.type === "date") {
        var dt = new Date(v);
        if (isNaN(dt.getTime()) || dt > new Date() || (field.min && v < field.min)) return "Please enter a valid date.";
      }
      if (field.type === "number") {
        var num = +v, lo = field.min !== "" ? +field.min : -Infinity, hi = field.max !== "" ? +field.max : Infinity;
        if (isNaN(num) || num < lo || num > hi) return field.getAttribute("data-range-msg") || ("Please enter a number between " + lo + " and " + hi + ".");
      }
      return "";
    };

    var fields = form.querySelectorAll("input, textarea, select");
    fields.forEach(function (f) {
      var ev = (f.type === "file" || f.type === "checkbox") ? "change" : "blur";
      f.addEventListener(ev, function () { setError(f, check(f)); });
    });

    form.addEventListener("submit", function (e) {
      var firstBad = null;
      fields.forEach(function (f) {
        if (f.type === "hidden" || f.type === "submit") return;
        var msg = check(f);
        setError(f, msg);
        if (msg && !firstBad) firstBad = f;
      });
      if (firstBad) {
        e.preventDefault();
        firstBad.focus();
        if (status) { status.textContent = "Please check the highlighted fields."; status.className = "form-status is-error"; }
        return;
      }
      /* PLACEHOLDER: no form backend yet. While the form's data-placeholder
         attribute is present, nothing is sent anywhere. Remove that attribute
         once the action URL points to Formspree / Netlify Forms / similar. */
      if (form.hasAttribute("data-placeholder")) {
        e.preventDefault();
        if (status) {
          status.innerHTML = form.getAttribute("data-placeholder-msg") ||
            "Thank you. Our online form is being set up &mdash; please email <a href=\"mailto:hello@thegoodleague.co.uk\">hello@thegoodleague.co.uk</a> in the meantime.";
          status.className = "form-status is-ok";
        }
      }
    });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Lightbox (profile galleries) ---------- */
  var items = document.querySelectorAll("[data-lightbox]");
  if (items.length) {
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML =
      '<div class="lightbox__bar"><span class="lightbox__count"></span><button type="button" class="lightbox__close">Close</button></div>' +
      '<div class="lightbox__stage"><img alt=""></div>' +
      '<p class="lightbox__caption"></p>' +
      '<button type="button" class="lightbox__nav lightbox__prev" aria-label="Previous photo">&larr;</button>' +
      '<button type="button" class="lightbox__nav lightbox__next" aria-label="Next photo">&rarr;</button>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector("img"), lbCap = lb.querySelector(".lightbox__caption"), lbCount = lb.querySelector(".lightbox__count");
    var group = [], idx = 0, opener = null;
    var show = function (i) {
      idx = (i + group.length) % group.length;
      var src = group[idx].querySelector("img");
      lbImg.src = src.currentSrc || src.src;
      lbImg.alt = src.alt;
      lbCap.innerHTML = group[idx].getAttribute("data-caption") || "";
      lbCount.textContent = pad2(idx + 1) + " / " + pad2(group.length);
    };
    var openLb = function (btn) {
      opener = btn;
      group = Array.prototype.slice.call(btn.closest("[data-gallery]").querySelectorAll("[data-lightbox]"));
      show(group.indexOf(btn));
      lb.hidden = false;
      requestAnimationFrame(function () { lb.classList.add("is-open"); });
      document.body.classList.add("lightbox-open");
      lb.querySelector(".lightbox__close").focus();
    };
    var closeLb = function () {
      lb.classList.remove("is-open");
      document.body.classList.remove("lightbox-open");
      setTimeout(function () { lb.hidden = true; }, reduceMotion ? 0 : 350);
      if (opener) opener.focus();
    };
    items.forEach(function (btn) { btn.addEventListener("click", function () { openLb(btn); }); });
    lb.querySelector(".lightbox__close").addEventListener("click", closeLb);
    lb.querySelector(".lightbox__prev").addEventListener("click", function () { show(idx - 1); });
    lb.querySelector(".lightbox__next").addEventListener("click", function () { show(idx + 1); });
    lb.querySelector(".lightbox__stage").addEventListener("click", function (e) { if (e.target === e.currentTarget) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "Tab") {
        var f = lb.querySelectorAll("button"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Footer wordmark: always exactly fits the page width ---------- */
  var wordmark = document.querySelector(".footer__word");
  window.GLFitWordmark = function () {
    if (!wordmark) return;
    wordmark.style.fontSize = "";                       /* start from the CSS size */
    var box = wordmark.clientWidth;
    var text = wordmark.scrollWidth;
    if (text > box && box > 0) {
      var fs = parseFloat(getComputedStyle(wordmark).fontSize);
      wordmark.style.fontSize = Math.floor(fs * box / text * 0.98) + "px";
    }
  };
  if (wordmark) {
    wordmark.style.overflow = "hidden";                 /* so scrollWidth reports the real text width */
    window.GLFitWordmark();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(window.GLFitWordmark);
    var fitTimer = null;
    window.addEventListener("resize", function () { clearTimeout(fitTimer); fitTimer = setTimeout(window.GLFitWordmark, 120); });
  }

  /* ---------- Profile measurements: CM / IN switch (remembered) ---------- */
  document.querySelectorAll(".measure").forEach(function (box) {
    function setUnit(u) {
      box.setAttribute("data-units", u);
      box.querySelectorAll("[data-unit]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-unit") === u)); });
      box.querySelectorAll("[data-cm]").forEach(function (el) { el.textContent = el.getAttribute("data-" + u); });
      try { localStorage.setItem("tgl-units", u); } catch (e) {}
    }
    box.querySelectorAll("[data-unit]").forEach(function (b) {
      b.addEventListener("click", function () { setUnit(b.getAttribute("data-unit")); });
    });
    var saved = null; try { saved = localStorage.getItem("tgl-units"); } catch (e) {}
    if (saved === "in") setUnit("in");
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
