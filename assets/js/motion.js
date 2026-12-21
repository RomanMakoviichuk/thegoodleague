/* The Good League: motion layer
 *
 * Libraries (CDN, loaded just before this file):
 *   GSAP 3 + ScrollTrigger + SplitText   https://gsap.com
 *   Lenis (smooth scrolling)              https://lenis.darkroom.engineering
 *
 * What it does
 *   - Preloader (first visit per session): counter 0 -> 100, wordmark, split-panel reveal
 *   - Page transitions: two-layer curtain (green, black) on internal links
 *   - Page intro: header and nav drop in, hero image settles, hero title chars rise
 *   - Smooth inertial scrolling (Lenis) synced with ScrollTrigger
 *   - Headings split into chars that rise out of line masks as they scroll in
 *   - Statement paragraph: words light up as you scroll through it
 *   - Images: clip-path wipe + counter-zoom, then drift (parallax) inside their frames
 *   - Cards stagger in; 3D tilt on hover
 *   - Marquee speed and direction follow your scroll
 *   - Category list: a floating photo follows the cursor
 *   - Footer wordmark rises letter by letter
 *   - Desktop: custom cursor (dot + ring, "View" over talent), magnetic buttons, rolling nav text
 *
 * ?motion=off in any URL switches it all off for the session (?motion=on back on).
 * If the libraries fail to load, the site stays fully usable and static.
 */
(function () {
  "use strict";

  var doc = document.documentElement;
  var body = document.body;
  var off = false;
  try { off = sessionStorage.getItem("tgl-motion") === "off"; } catch (e) {}
  if (off || !window.gsap || !window.ScrollTrigger || !window.SplitText) { doc.classList.remove("pt-cover"); return; }

  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  gsap.registerPlugin(ST, window.SplitText);
  /* no automatic refresh on window "load": it can land in the middle of a smooth scroll and throw
     the page back to the top. Images carry width/height, so the layout does not shift as they load. */
  ST.config({ autoRefreshEvents: "visibilitychange,DOMContentLoaded,resize" });
  doc.classList.add("gsap-on");

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var EASE = "expo.out";
  var store = (function () { try { return sessionStorage; } catch (e) { return null; } })();

  /* ---------- Smooth scroll ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on("scroll", ST.update);
    ST.addEventListener("refresh", function () { lenis.resize(); });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    /* overlays keep their own native scrolling; page scroll pauses while they are open */
    var markPrevent = function () {
      document.querySelectorAll(".menu, .lightbox, .sl-panel, .sl-panel__box").forEach(function (el) { el.setAttribute("data-lenis-prevent", ""); });
    };
    markPrevent();
    new MutationObserver(function () {
      markPrevent();
      var locked = body.classList.contains("menu-open") || body.classList.contains("lightbox-open");
      locked ? lenis.stop() : lenis.start();
    }).observe(body, { attributes: true, attributeFilter: ["class"], childList: true });
    /* in-page anchors glide */
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      var target = document.querySelector(a.getAttribute("href"));
      if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
    });
  }

  /* ---------- Curtain (preloader + transitions) ---------- */
  var curtain = document.createElement("div");
  curtain.className = "pt";
  curtain.setAttribute("aria-hidden", "true");
  curtain.innerHTML =
    '<div class="pt__layer pt__layer--green"></div>' +
    '<div class="pt__layer pt__layer--black">' +
      '<div class="pt__word"><span>The Good</span><span>League</span></div>' +
      '<div class="pt__count"><span class="pt__num">000</span><span class="pt__bar"><i></i></span></div>' +
    "</div>";
  body.appendChild(curtain);
  var green = curtain.querySelector(".pt__layer--green");
  var black = curtain.querySelector(".pt__layer--black");
  var word = curtain.querySelector(".pt__word");
  var count = curtain.querySelector(".pt__count");
  var firstVisit = store ? !store.getItem("tgl-intro") : false;
  var fromLink = store ? store.getItem("tgl-nav") === "1" : false;
  if (store) { store.setItem("tgl-intro", "1"); store.removeItem("tgl-nav"); }

  /* covered from the very first frame on a first visit or at the end of a page transition */
  gsap.set([green, black], { yPercent: (firstVisit || fromLink) ? 0 : 100 });
  if (!firstVisit) { word.style.display = "none"; count.style.display = "none"; }
  doc.classList.remove("pt-cover");

  /* ---------- Build all the splits first (fonts must be ready for correct lines) ---------- */
  function ready(fn) {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fn); else fn();
  }

  ready(function () {
    var heroImgs = gsap.utils.toArray(".hero__slide img");
    var heroLines = gsap.utils.toArray("[data-animate-title] .hero__line-inner");
    var header = document.querySelector(".site-header");
    var navItems = gsap.utils.toArray(".site-header .logo, .site-header .nav li, .site-header .menu-toggle");

    /* hero title: split each line into chars */
    var heroChars = [];
    heroLines.forEach(function (l) {
      var s = window.SplitText.create(l, { type: "chars", charsClass: "ch" });
      heroChars = heroChars.concat(s.chars);
    });

    /* ---------- Page intro timeline ---------- */
    var intro = gsap.timeline({ paused: true, defaults: { ease: EASE } });
    if (header) intro.from(navItems, { yPercent: -120, opacity: 0, duration: 1.1, stagger: 0.06 }, 0.1);
    if (heroImgs.length) intro.fromTo(heroImgs, { scale: 1.35 }, { scale: 1, duration: 2.4, ease: "power3.out" }, 0);
    if (heroChars.length) {
      intro.from(heroChars, { yPercent: 120, rotate: 12, opacity: 0, duration: 1.3, stagger: 0.035 }, 0.15);
      intro.from(".hero__title, .hero__aside, .hero__content .btn, .hero__scroll", { y: 30, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.55);
    }

    /* ---------- Curtain behaviour ---------- */
    if (firstVisit) {
      gsap.set([green, black], { yPercent: 0 });
      var counter = { v: 0 };
      var pre = gsap.timeline({ defaults: { ease: EASE } });
      pre.from(word.children, { yPercent: 110, duration: 1, stagger: 0.12 }, 0.1)
        .from(count, { opacity: 0, duration: 0.6 }, 0.2)
        .to(counter, { v: 100, duration: 1.6, ease: "power2.inOut", onUpdate: function () {
          var n = Math.round(counter.v);
          curtain.querySelector(".pt__num").textContent = (n < 10 ? "00" : n < 100 ? "0" : "") + n;
          curtain.querySelector(".pt__bar i").style.transform = "scaleX(" + counter.v / 100 + ")";
        } }, 0.2)
        .to(word.children, { yPercent: -110, duration: 0.7, stagger: 0.06, ease: "power3.in" }, 1.9)
        .to(count, { opacity: 0, duration: 0.4 }, 1.9)
        .to(black, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 2.3)
        .to(green, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 2.42)
        .add(function () { intro.play(); }, 2.75)
        .set(curtain, { display: "none" });
    } else if (fromLink) {
      word.style.display = "none"; count.style.display = "none";
      gsap.set([green, black], { yPercent: 0 });
      gsap.timeline()
        .to(black, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 0.05)
        .to(green, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 0.15)
        .add(function () { intro.play(); }, 0.35)
        .set(curtain, { display: "none" });
    } else {
      gsap.set(curtain, { display: "none" });
      intro.play();
    }

    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin || url.protocol.indexOf("http") !== 0) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      if (/\.(jpe?g|png|webp|pdf|zip)$/i.test(url.pathname)) return;
      e.preventDefault();
      if (store) store.setItem("tgl-nav", "1");
      word.style.display = "none"; count.style.display = "none";
      gsap.set(curtain, { display: "block" });
      gsap.set([green, black], { yPercent: 100 });
      gsap.timeline({ onComplete: function () { location.href = url.href; } })
        .to(green, { yPercent: 0, duration: 0.6, ease: "expo.inOut" })
        .to(black, { yPercent: 0, duration: 0.6, ease: "expo.inOut" }, 0.1);
    });
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) { gsap.set(curtain, { display: "none" }); intro.progress(1); }
    });

    /* ---------- Hero on scroll ---------- */
    var hero = document.querySelector(".hero");
    if (hero) {
      gsap.to(".hero__slide", { yPercent: 22, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero__content", { yPercent: -30, opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom 20%", scrub: true } });
    }
    var tHero = document.querySelector(".talent-hero");
    if (tHero) {
      gsap.from(".talent-hero__img", { scale: 1.25, duration: 2.2, ease: "power3.out", delay: 0.2 });
      gsap.to(".talent-hero__img", { yPercent: 18, ease: "none", scrollTrigger: { trigger: tHero, start: "top top", end: "bottom top", scrub: true } });
    }

    /* ---------- Headings: chars out of line masks ---------- */
    gsap.utils.toArray(".display:not([data-animate-title]), .cats__name, .footer__strap, .statement__kicker").forEach(function (h) {
      if (h.closest(".menu, .pt, .hero")) return;
      h.removeAttribute("data-reveal");
      var isKicker = h.classList.contains("statement__kicker");
      var s = window.SplitText.create(h, { wordsClass: "wd", type: isKicker ? "lines" : "lines,words,chars", mask: "lines", linesClass: "tl" });
      gsap.from(isKicker ? s.lines : s.chars, {
        yPercent: 115, rotate: isKicker ? 0 : 8, opacity: 0, duration: 1.2, ease: EASE,
        stagger: isKicker ? 0.08 : { each: 0.025, from: "start" },
        scrollTrigger: { trigger: h, start: "top 88%", once: true }
      });
    });

    /* ---------- Statement: words light up on scroll ---------- */
    gsap.utils.toArray(".statement .lead").forEach(function (p) {
      var s = window.SplitText.create(p, { type: "words" });
      gsap.fromTo(s.words, { opacity: 0.12 }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: p, start: "top 85%", end: "bottom 45%", scrub: true }
      });
      var body2 = p.closest("[data-reveal]");
      if (body2) body2.removeAttribute("data-reveal");
    });

    /* ---------- Body copy: lines slide up ---------- */
    gsap.utils.toArray(".page-head .strap, .section-head__side p, .prose-lead, .join__body .strap, .contact-hero .strap, .talent-intro").forEach(function (p) {
      var s = window.SplitText.create(p, { type: "lines", mask: "lines", linesClass: "tl" });
      gsap.from(s.lines, { yPercent: 100, duration: 1.1, ease: EASE, stagger: 0.08, scrollTrigger: { trigger: p, start: "top 90%", once: true } });
    });

    /* ---------- Images: wipe in, then drift ---------- */
    function revealImage(frame, img, delay) {
      gsap.fromTo(img, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.3, transition: "none" }, {
        clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.6, ease: "expo.inOut", delay: delay || 0,
        scrollTrigger: { trigger: frame, start: "top 90%", once: true },
        onComplete: function () { gsap.set(img, { clearProps: "clipPath,transition" }); }
      });
    }
    function wireCards(root) {
      ST.batch(root.querySelectorAll(".card:not(.mo)"), {
        start: "top 92%", once: true,
        onEnter: function (cards) {
          cards.forEach(function (c, i) {
            c.classList.add("mo");
            gsap.from(c, { y: 90, opacity: 0, duration: 1.3, ease: EASE, delay: i * 0.1 });
            var imgs = c.querySelectorAll(".card__img");
            gsap.fromTo(imgs, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.3, transition: "none" }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.6, ease: "expo.inOut", delay: i * 0.1,
              onComplete: function () { gsap.set(imgs, { clearProps: "clipPath,scale,transform,transition" }); } });
            var name = c.querySelector(".card__name");
            if (name) gsap.from(name, { yPercent: 100, opacity: 0, duration: 1, ease: EASE, delay: 0.35 + i * 0.1 });
          });
        }
      });
      if (fine) root.querySelectorAll(".card__media:not(.tilt)").forEach(function (m) {
        m.classList.add("tilt");
        var rx = gsap.quickTo(m, "rotationX", { duration: 0.6, ease: "power3" });
        var ry = gsap.quickTo(m, "rotationY", { duration: 0.6, ease: "power3" });
        m.addEventListener("pointermove", function (e) {
          var r = m.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 10);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
        });
        m.addEventListener("pointerleave", function () { rx(0); ry(0); });
      });
    }
    wireCards(document);
    /* grids can re-render (talent.js); hearts get added by shortlist.js */
    new MutationObserver(function (muts) {
      muts.forEach(function (mu) { mu.addedNodes.forEach(function (n) { if (n.nodeType === 1 && (n.matches(".card") || n.querySelector && n.querySelector(".card:not(.mo)"))) wireCards(n.parentElement || document); }); });
    }).observe(body, { childList: true, subtree: true });

    gsap.utils.toArray(".book__item").forEach(function (b, i) {
      b.removeAttribute("data-reveal");
      var img = b.querySelector("img");
      if (img) revealImage(b, img, (i % 4) * 0.08);
    });
    gsap.utils.toArray(".split__media .frame img, .about-figure img, .join__media img, .editorial img").forEach(function (img) {
      var frame = img.parentElement;
      revealImage(frame, img, 0);
      gsap.to(img, { yPercent: -8, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
    });
    gsap.utils.toArray("[data-reveal] .frame, .split__media").forEach(function (el) {
      var r = el.closest("[data-reveal]"); if (r) r.removeAttribute("data-reveal");
    });

    /* break: zooming image + chars */
    gsap.utils.toArray(".break").forEach(function (b) {
      var img = b.querySelector("img");
      if (img) gsap.fromTo(img, { scale: 1.3, yPercent: -10 }, { scale: 1, yPercent: 10, ease: "none", scrollTrigger: { trigger: b, start: "top bottom", end: "bottom top", scrub: true } });
    });

    /* ---------- Category list ---------- */
    gsap.utils.toArray(".cats li").forEach(function (li, i) {
      li.removeAttribute("data-reveal");
      gsap.from(li, { opacity: 0, x: -40, duration: 1.2, ease: EASE, delay: i * 0.08, scrollTrigger: { trigger: li, start: "top 92%", once: true } });
    });
    var cats = document.querySelector(".cats");
    if (cats && fine) {
      var flo = document.createElement("div");
      flo.className = "cats-float";
      flo.innerHTML = "<img alt=\"\">";
      body.appendChild(flo);
      gsap.set(flo, { scale: 0 });
      var fImg = flo.querySelector("img");
      var fx = gsap.quickTo(flo, "x", { duration: 0.6, ease: "power3" });
      var fy = gsap.quickTo(flo, "y", { duration: 0.6, ease: "power3" });
      var fr = gsap.quickTo(flo, "rotation", { duration: 0.8, ease: "power3" });
      var lastX = 0;
      cats.addEventListener("pointermove", function (e) { fx(e.clientX); fy(e.clientY); fr(Math.max(-12, Math.min(12, (e.clientX - lastX) * 0.6))); lastX = e.clientX; });
      cats.querySelectorAll("li").forEach(function (li) {
        var t = li.querySelector(".cats__thumb img");
        li.addEventListener("pointerenter", function () {
          if (!t) { gsap.to(flo, { scale: 0, opacity: 0, duration: 0.3 }); return; }
          fImg.src = t.currentSrc || t.src;
          gsap.to(flo, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)" });
        });
      });
      var hideFlo = function () { gsap.to(flo, { scale: 0, opacity: 0, duration: 0.4, ease: "power3.in", overwrite: "auto" }); };
      cats.addEventListener("pointerleave", hideFlo);
      /* the page can scroll out from under a still cursor: hide unless the pointer is still over the list */
      var px = -1, py = -1;
      document.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; }, { passive: true });
      window.addEventListener("scroll", function () {
        var el = px < 0 ? null : document.elementFromPoint(px, py);
        if (!el || !cats.contains(el)) hideFlo();
      }, { passive: true });
    }

    /* ---------- Marquee follows scroll velocity ---------- */
    var track = document.querySelector(".marquee__track");
    if (track) {
      track.style.animation = "none";
      var groupW = track.firstElementChild.getBoundingClientRect().width;
      var mx = 0, dir = 1, base = 1.1;
      gsap.ticker.add(function () {
        var v = lenis ? lenis.velocity : 0;
        if (v > 0.5) dir = 1; else if (v < -0.5) dir = -1;
        mx -= (base + Math.min(30, Math.abs(v) * 0.6)) * dir;
        if (mx <= -groupW) mx += groupW;
        if (mx > 0) mx -= groupW;
        track.style.transform = "translate3d(" + mx.toFixed(2) + "px,0,0) skewX(" + Math.max(-10, Math.min(10, -v * 0.4)).toFixed(2) + "deg)";
      });
      window.addEventListener("resize", function () { groupW = track.firstElementChild.getBoundingClientRect().width; });
    }

    /* ---------- Generic fade-up for everything else marked data-reveal ---------- */
    ST.batch("[data-reveal]:not(.card)", {
      start: "top 92%", once: true,
      onEnter: function (els) { gsap.fromTo(els, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: EASE, stagger: 0.1 }); }
    });
    gsap.utils.toArray(".label").forEach(function (l) {
      gsap.from(l, { x: -30, opacity: 0, duration: 1, ease: EASE, scrollTrigger: { trigger: l, start: "top 92%", once: true } });
    });
    gsap.utils.toArray(".statement__body > :not(.lead)").forEach(function (el, i) {
      gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: EASE, delay: i * 0.1, scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    });

    /* ---------- Profile details ---------- */
    gsap.utils.toArray(".talent-facts > div, .talent-measure > div, .measure__col, .talent-actions > *").forEach(function (el, i) {
      gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: EASE, delay: (i % 6) * 0.06, scrollTrigger: { trigger: el, start: "top 95%", once: true } });
    });

    /* ---------- Footer ---------- */
    var fw = document.querySelector(".footer__word");
    if (fw) {
      var fs = window.SplitText.create(fw, { type: "chars", mask: "chars" });
      if (window.GLFitWordmark) window.GLFitWordmark();   /* split letters run a little wider: refit */
      gsap.from(fs.chars, { yPercent: 110, ease: "none", stagger: 0.05, scrollTrigger: { trigger: fw, start: "top bottom", end: "bottom bottom", scrub: 1 } });
    }
    gsap.utils.toArray(".site-footer .footer__brand, .site-footer nav, .site-footer .footer__cols > *").forEach(function (el, i) {
      gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: EASE, delay: i * 0.08, scrollTrigger: { trigger: el, start: "top 95%", once: true } });
    });

    /* ---------- Scroll progress + header hide ---------- */
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    body.appendChild(bar);
    gsap.set(bar, { scaleX: 0 });
    gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
    if (header) {
      ST.create({
        start: "top -" + Math.round(window.innerHeight * 0.6),
        end: "max",
        onUpdate: function (self) {
          if (body.classList.contains("menu-open")) return;
          header.classList.toggle("is-hidden", self.direction === 1);
        },
        onLeaveBack: function () { header.classList.remove("is-hidden"); }
      });
    }

    /* ---------- Desktop extras ---------- */
    if (fine) {
      /* no custom cursor: the user asked for the normal pointer (20 Dec) */

      /* magnetic */
      document.querySelectorAll(".btn, .sl-fab, .heart, .menu-toggle").forEach(function (b) {
        var bx = gsap.quickTo(b, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        var by = gsap.quickTo(b, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        b.addEventListener("pointermove", function (e) {
          var r = b.getBoundingClientRect();
          bx((e.clientX - r.left - r.width / 2) * 0.3);
          by((e.clientY - r.top - r.height / 2) * 0.4);
        });
        b.addEventListener("pointerleave", function () { bx(0); by(0); });
      });

      /* rolling nav text */
      document.querySelectorAll(".site-header .nav a").forEach(function (a) {
        var txt = a.textContent.trim();
        a.setAttribute("aria-label", txt);
        a.innerHTML = '<span class="roll" aria-hidden="true"><span>' + txt + "</span><span>" + txt + "</span></span>";
      });
    }

    /* ScrollTrigger refreshes itself on window load and resize; no manual refresh here,
       a refresh in the middle of a smooth scroll can throw the page back to the top */
  });
})();
