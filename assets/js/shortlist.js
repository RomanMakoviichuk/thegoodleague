/* The Good League: shortlist ("heart" system)
 * Visitors tap the heart on any talent card or profile to add that person to a
 * shortlist. The list is kept in the browser (localStorage), so it survives page
 * changes. The green "Shortlist" button opens a panel where they review the list
 * and send it to the agency to ask about price and availability.
 *
 * Sending: there is no form backend yet, so "Send enquiry" opens the visitor's
 * email app with a ready-written email to SHORTLIST_EMAIL. To receive it straight
 * into the inbox without an email app, point the form at Formspree or similar
 * (see README).
 */
(function () {
  "use strict";

  var SHORTLIST_EMAIL = "hello@thegoodleague.co.uk";
  var KEY = "tgl-shortlist";
  var SITE = location.origin;
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2.1 0 3.7 1.2 4.8 2.9C13.1 5.2 14.7 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>';

  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  function has(slug) { return load().some(function (t) { return t.slug === slug; }); }
  function esc(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function toggle(item) {
    var list = load();
    var i = -1;
    list.forEach(function (t, n) { if (t.slug === item.slug) i = n; });
    if (i > -1) list.splice(i, 1); else list.push(item);
    save(list);
    refresh(i === -1);
  }

  /* ---------- Hearts on talent cards ---------- */
  function slugFromHref(href) {
    var m = /\/talent\/([^\/]+)\/?$/.exec(href || "");
    return m ? decodeURIComponent(m[1]) : null;
  }
  function decorateCards() {
    document.querySelectorAll(".card").forEach(function (card) {
      if (card.querySelector(".heart")) return;
      var link = card.querySelector(".card__link");
      if (!link) return;
      var slug = slugFromHref(link.getAttribute("href"));
      if (!slug) return;
      var nameEl = card.querySelector(".card__name");
      var imgEl = card.querySelector(".card__img");
      var item = {
        slug: slug,
        name: nameEl ? nameEl.textContent.trim() : slug,
        img: imgEl ? imgEl.getAttribute("src") : "",
        url: link.getAttribute("href")
      };
      var b = document.createElement("button");
      b.type = "button";
      b.className = "heart";
      b.setAttribute("data-slug", slug);
      b.innerHTML = HEART;
      b.addEventListener("click", function (e) { e.preventDefault(); toggle(item); });
      card.appendChild(b);
    });
  }

  /* ---------- Button on profile pages ---------- */
  function decorateProfile() {
    var actions = document.querySelector(".talent-actions");
    if (!actions || actions.querySelector(".heart-btn")) return;
    var slug = slugFromHref(location.pathname.replace(/index\.html$/, ""));
    if (!slug) return;
    var h1 = document.querySelector(".talent-title h1");
    var img = document.querySelector(".book__item img, .talent-hero__img");
    var item = { slug: slug, name: h1 ? h1.textContent.trim() : slug, img: img ? img.getAttribute("src") : "", url: "/thegoodleague/talent/" + encodeURIComponent(slug) + "/thegoodleague/" };
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn heart-btn";
    b.setAttribute("data-slug", slug);
    b.addEventListener("click", function () { toggle(item); });
    actions.insertBefore(b, actions.children[1] || null);
  }

  /* ---------- Floating button + panel ---------- */
  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "sl-fab";
  fab.hidden = true;
  document.body.appendChild(fab);

  var panel = document.createElement("div");
  panel.className = "sl-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "Your shortlist");
  panel.innerHTML =
    '<div class="sl-panel__box">' +
      '<div class="sl-panel__top"><h2 class="display">Shortlist</h2><button type="button" class="sl-close">Close</button></div>' +
      '<p class="sl-panel__intro">Send us your shortlist and we’ll come back to you with price and availability.</p>' +
      '<ul class="sl-list"></ul>' +
      '<form class="sl-form" novalidate>' +
        '<div><label for="sl-name">Your name</label><input id="sl-name" name="name" type="text" autocomplete="name" required></div>' +
        '<div><label for="sl-company">Company / brand</label><input id="sl-company" name="company" type="text" autocomplete="organization"></div>' +
        '<div><label for="sl-email">Email</label><input id="sl-email" name="email" type="email" autocomplete="email" required></div>' +
        '<div><label for="sl-project">Project, dates &amp; usage</label><textarea id="sl-project" name="project"></textarea></div>' +
        '<p class="sl-error" aria-live="polite"></p>' +
        '<button type="submit" class="btn">Send enquiry</button>' +
        '<p class="sl-note">This opens your email app with the enquiry ready to send to ' + SHORTLIST_EMAIL + '.</p>' +
      "</form>" +
    "</div>";
  document.body.appendChild(panel);

  var listEl = panel.querySelector(".sl-list");
  var form = panel.querySelector(".sl-form");
  var errEl = panel.querySelector(".sl-error");
  var lastFocus = null;

  function renderList() {
    var list = load();
    listEl.innerHTML = list.length ? list.map(function (t) {
      return '<li>' + (t.img ? '<img src="' + esc(t.img) + '" alt="">' : "<span></span>") +
        '<a href="' + esc(t.url) + '">' + esc(t.name) + "</a>" +
        '<button type="button" data-remove="' + esc(t.slug) + '">Remove</button></li>';
    }).join("") : '<li><span></span><span class="sl-note">Your shortlist is empty. Tap the heart on anyone you like.</span><span></span></li>';
  }

  function refresh(bump) {
    var list = load();
    document.querySelectorAll("[data-slug]").forEach(function (b) {
      var on = has(b.getAttribute("data-slug"));
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (b.classList.contains("heart")) {
        b.setAttribute("aria-label", (on ? "Remove from" : "Add to") + " shortlist");
      } else {
        b.innerHTML = HEART + (on ? "Shortlisted" : "Add to shortlist");
      }
    });
    fab.innerHTML = HEART + "Shortlist (" + list.length + ")";
    fab.hidden = list.length === 0;
    if (bump && !fab.hidden) { fab.classList.remove("is-bump"); void fab.offsetWidth; fab.classList.add("is-bump"); }
    if (!panel.hidden) renderList();
  }

  function openPanel() {
    lastFocus = document.activeElement;
    renderList();
    errEl.textContent = "";
    panel.hidden = false;
    requestAnimationFrame(function () { panel.classList.add("is-open"); });
    document.body.classList.add("menu-open");
    panel.querySelector(".sl-close").focus();
  }
  function closePanel() {
    panel.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    setTimeout(function () { panel.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  }

  fab.addEventListener("click", openPanel);
  panel.querySelector(".sl-close").addEventListener("click", closePanel);
  panel.addEventListener("click", function (e) {
    if (e.target === panel) { closePanel(); return; }
    var rm = e.target.closest("[data-remove]");
    if (rm) {
      save(load().filter(function (t) { return t.slug !== rm.getAttribute("data-remove"); }));
      refresh(false);
      renderList();
    }
  });
  document.addEventListener("keydown", function (e) { if (!panel.hidden && e.key === "Escape") closePanel(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var list = load();
    var name = form.elements["name"].value.trim(), email = form.elements["email"].value.trim();
    if (!list.length) { errEl.textContent = "Your shortlist is empty."; return; }
    if (!name) { errEl.textContent = "Please add your name."; form.elements["name"].focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { errEl.textContent = "Please enter a valid email address."; form.elements["email"].focus(); return; }
    errEl.textContent = "";
    var lines = [
      "Hello The Good League,",
      "",
      "I'd like to ask about price and availability for this shortlist:",
      ""
    ].concat(list.map(function (t, i) { return (i + 1) + ". " + t.name + " - " + SITE + t.url; })).concat([
      "",
      "Name: " + name,
      "Company / brand: " + form.elements["company"].value.trim(),
      "Email: " + email,
      "",
      "Project, dates & usage:",
      form.elements["project"].value.trim(),
      ""
    ]);
    var subject = "Shortlist enquiry: " + list.map(function (t) { return t.name; }).join(", ");
    location.href = "mailto:" + SHORTLIST_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
  });

  decorateCards();
  decorateProfile();
  refresh(false);
  /* Keep other open tabs in step */
  window.addEventListener("storage", function (e) { if (e.key === KEY) refresh(false); });
})();
