/* The Good League: motion layer (no dependencies)
 *
 *  1. Intro: black curtain with the wordmark, once per browser session
 *  2. Page transitions: curtain wipes over on internal links, wipes off on the next page
 *  3. Headings: words rise out of a mask as they scroll into view
 *  4. Images: clip-path reveal with a slow counter-zoom, staggered across grids
 *  5. Parallax: hero slides, the "break" image, profile headers
 *  6. Scroll-linked: progress bar, marquee skews with scroll speed, footer wordmark slides in
 *  7. Header hides on scroll down, returns on scroll up
 *  8. Desktop only: "View" cursor bubble over talent, magnetic buttons
 *
 * Everything is skipped when the visitor asks for reduced motion.
 */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var doc = document.documentElement;

  /* ?motion=on previews the animations on a machine with animations turned off
     (e.g. Windows "Animation effects" off); remembered for the browser session */
  var forced = false;
  try {
    if (/[?&]motion=on\b/.test(location.search)) sessionStorage.setItem("tgl-motion", "on");
    if (/[?&]motion=off\b/.test(location.search)) sessionStorage.removeItem("tgl-motion");
    forced = sessionStorage.getItem("tgl-motion") === "on";
  } catch (e) {}
  if (reduce && !forced) return;
  if (reduce && forced) doc.classList.add("motion-forced");

  var body = document.body;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  doc.classList.add("motion");

  /* ---------- 1 + 2. Curtain: intro and page transitions ---------- */
  var curtain = document.createElement("div");
  curtain.className = "curtain";
  curtain.setAttribute("aria-hidden", "true");
  curtain.innerHTML = '<div class="curtain__word"><span><span>The Good</span></span><span><span>League</span></span></div>';
  body.appendChild(curtain);

  var KEY_INTRO = "tgl-intro-seen";
  var KEY_NAV = "tgl-nav";
  var store = (function () { try { return window.sessionStorage; } catch (e) { return null; } })();
  var arrivingFromLink = store && store.getItem(KEY_NAV) === "1";
  var firstVisit = store ? !store.getItem(KEY_INTRO) : false;
  if (store) { store.removeItem(KEY_NAV); store.setItem(KEY_INTRO, "1"); }

  function lift() {
    /* double rAF so the covered state paints before it animates away */
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      curtain.classList.add("is-leaving");
      body.classList.add("is-ready");
    }); });
  }

  if (firstVisit) {
    curtain.classList.add("is-cover", "is-intro");
    setTimeout(lift, 1500);
  } else if (arrivingFromLink) {
    curtain.classList.add("is-cover");
    lift();
  } else {
    body.classList.add("is-ready");
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download")) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; /* same page / #anchor */
    if (/\.(jpe?g|png|webp|pdf|zip)$/i.test(url.pathname)) return;
    e.preventDefault();
    if (store) store.setItem(KEY_NAV, "1");
    /* park the curtain below the screen without animating, then sweep it up */
    curtain.style.transition = "none";
    curtain.className = "curtain";
    void curtain.offsetWidth;
    curtain.style.transition = "";
    curtain.classList.add("is-entering");
    setTimeout(function () { location.href = url.href; }, 520);
  });

  /* back/forward cache: never come back to a covered page */
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      curtain.classList.remove("is-entering", "is-cover", "is-intro");
      curtain.classList.add("is-leaving");
      body.classList.add("is-ready");
    }
  });

  /* ---------- 3. Split headings into words ---------- */
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var i = 0;
    nodes.forEach(function (node) {
      var parts = node.nodeValue.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var w = document.createElement("span");
        w.className = "tx-w";
        var inner = document.createElement("span");
        inner.className = "tx-i";
        inner.style.transitionDelay = (i++ * 0.07).toFixed(2) + "s";
        inner.textContent = p;
        w.appendChild(inner);
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
    el.classList.add("tx");
  }

  var headings = document.querySelectorAll(
    ".display:not([data-animate-title]):not(.talent-hero__name), .cats__name, .footer__strap"
  );
  headings.forEach(function (h) {
    if (h.closest(".menu") || h.closest(".curtain")) return;
    h.removeAttribute("data-reveal");   /* the word animation replaces the generic fade-up */
    h.classList.remove("is-visible");
    splitWords(h);
  });

  /* ---------- 4. Image reveals ---------- */
  var mediaSel = ".card__media, .book__item, .cats__thumb, .about-figure, .join__media, .editorial__item";
  function tagMedia(root) {
    root.querySelectorAll(mediaSel).forEach(function (m) {
      if (m.classList.contains("rv")) return;
      m.classList.add("rv");
      /* stagger by position in the row */
      var li = m.closest("li, .book__item") || m;
      var parent = li.parentElement;
      if (parent) {
        var idx = Array.prototype.indexOf.call(parent.children, li);
        var cols = Math.max(1, Math.round(parent.clientWidth / Math.max(1, li.clientWidth || 1)));
        m.style.setProperty("--d", ((idx % cols) * 0.09).toFixed(2) + "s");
      }
      io.observe(m);
    });
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });

  document.querySelectorAll(".tx").forEach(function (h) { io.observe(h); });
  tagMedia(document);

  /* talent grids are re-rendered by main.js; catch any later DOM changes too */
  new MutationObserver(function (muts) {
    muts.forEach(function (m) { if (m.addedNodes.length) tagMedia(m.target); });
  }).observe(body, { childList: true, subtree: true });

  /* ---------- 5 + 6 + 7. One scroll loop ---------- */
  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  body.appendChild(bar);

  var header = document.querySelector(".site-header");
  var heroImgs = document.querySelectorAll(".hero__slide img");
  var hero = document.querySelector(".hero");
  var breaks = document.querySelectorAll(".break img");
  var topImgs = document.querySelectorAll(".talent-hero__img");
  var marquee = document.querySelector(".marquee__track");
  var footWord = document.querySelector(".footer__word");

  var lastY = window.scrollY, velocity = 0, skew = 0, ticking = false;

  function frame() {
    ticking = false;
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = doc.scrollHeight - vh;
    var dy = y - lastY;
    lastY = y;

    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";

    /* header: hide going down past the first screen, show going up */
    if (header && !body.classList.contains("menu-open")) {
      if (y > vh * 0.6 && dy > 4) header.classList.add("is-hidden");
      else if (dy < -4 || y < vh * 0.6) header.classList.remove("is-hidden");
    }

    /* hero: image drifts slower than the page, content lifts and fades */
    if (hero && y < vh * 1.2) {
      heroImgs.forEach(function (img) { img.style.translate = "0 " + (y * 0.28).toFixed(1) + "px"; });
      hero.style.setProperty("--hero-p", Math.min(1, y / vh).toFixed(3));
    }

    /* profile header: image sinks behind the page as you scroll away */
    if (y < vh * 1.5) topImgs.forEach(function (img) { img.style.translate = "0 " + (y * 0.3).toFixed(1) + "px"; });

    /* break image: gentle parallax inside its (oversized) frame */
    breaks.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;      /* -1 .. 1 around centre */
      img.style.translate = "0 " + (p * -60).toFixed(1) + "px";
    });

    /* footer wordmark slides in as the footer arrives */
    if (footWord) {
      var fr = footWord.getBoundingClientRect();
      if (fr.top < vh && fr.bottom > 0) {
        /* tied to the distance left to the bottom of the page, so it always lands at 1 */
        var fp = Math.max(0, Math.min(1, 1 - (max - y) / (vh * 0.7)));
        footWord.style.setProperty("--fp", fp.toFixed(3));
      }
    }

    /* marquee skew follows scroll speed, eased back to zero */
    velocity = dy;
    if (marquee) {
      skew += (Math.max(-12, Math.min(12, velocity * 0.35)) - skew) * 0.2;
      marquee.parentElement.style.setProperty("--skew", skew.toFixed(2) + "deg");
      if (Math.abs(skew) > 0.05) request();
    }
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  request();

  /* ---------- 8. Desktop: cursor bubble + magnetic buttons ---------- */
  if (!finePointer) return;

  var cur = document.createElement("div");
  cur.className = "cursor";
  cur.setAttribute("aria-hidden", "true");
  cur.innerHTML = "<span>View</span>";
  body.appendChild(cur);

  var mx = -100, my = -100, cx = -100, cy = -100, curOn = false, raf = null;
  function loop() {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
    raf = (Math.abs(mx - cx) > 0.2 || Math.abs(my - cy) > 0.2) ? requestAnimationFrame(loop) : null;
  }
  document.addEventListener("pointermove", function (e) {
    mx = e.clientX; my = e.clientY;
    var t = e.target.closest && e.target.closest(".card__link, .cats a, .book__item");
    var on = !!t && !(e.target.closest(".heart"));
    if (on !== curOn) {
      curOn = on;
      cur.classList.toggle("is-on", on);
      if (on) cur.querySelector("span").textContent = t.classList.contains("book__item") ? "Open" : "View";
    }
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener("pointerleave", function () { curOn = false; cur.classList.remove("is-on"); });

  document.querySelectorAll(".btn, .sl-fab, .menu-toggle").forEach(function (b) {
    b.classList.add("magnetic");
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) * 0.22;
      var y = (e.clientY - r.top - r.height / 2) * 0.32;
      b.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
    });
    b.addEventListener("pointerleave", function () { b.style.translate = ""; });
  });
})();
