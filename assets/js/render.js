/*
 * Shared HTML templates for talent cards and profile pages.
 * Used in the browser (window.GLRender) AND by tools/build-models.js,
 * so the generated pages and the live pages always look identical.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.GLRender = api; }
})(this, function () {
  "use strict";

  var IMG_DIR = "/thegoodleague/assets/img/talent/";
  var CATEGORIES = {
    "men": { label: "Men", url: "/thegoodleague/talent/men/" },
    "women": { label: "Women", url: "/thegoodleague/talent/women/" },
    "non-binary": { label: "Non-binary", url: "/thegoodleague/talent/non-binary/" },
    "mature": { label: "Mature", url: "/thegoodleague/talent/mature/" }
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function img(file) { return IMG_DIR + encodeURI(file); }

  function feetInches(cm) {
    var totalIn = Math.round(cm / 2.54);
    return Math.floor(totalIn / 12) + "\u2032" + (totalIn % 12) + "\u2033";
  }
  function inches(cm) { return Math.round(cm / 2.54); }

  function categoryLabel(c) { return (CATEGORIES[c] || { label: c }).label; }
  function categoryUrl(c) { return (CATEGORIES[c] || { url: "/thegoodleague/talent/" }).url; }
  function profileUrl(t) { return "/thegoodleague/talent/" + encodeURIComponent(t.slug) + "/thegoodleague/"; }
  function disciplines(t) { return (t.disciplines || []).join(" / "); }

  /* Measurement rows (only fields that are filled in). */
  function measurements(t) {
    var rows = [];
    if (t.height) rows.push(["Height", feetInches(t.height) + " / " + t.height + " cm"]);
    if (t.bust) rows.push(["Bust", inches(t.bust) + "\u2033 / " + t.bust]);
    if (t.chest) rows.push(["Chest", inches(t.chest) + "\u2033 / " + t.chest]);
    if (t.waist) rows.push(["Waist", inches(t.waist) + "\u2033 / " + t.waist]);
    if (t.hips) rows.push(["Hips", inches(t.hips) + "\u2033 / " + t.hips]);
    if (t.shoes) rows.push(["Shoes", "UK " + t.shoes]);
    if (t.hair) rows.push(["Hair", t.hair]);
    if (t.eyes) rows.push(["Eyes", t.eyes]);
    return rows;
  }

  function allPhotos(t) {
    return [].concat(t.digitals || [], t.editorial || [], t.gallery || []);
  }

  function card(t, i) {
    var second = allPhotos(t).filter(function (g) { return g !== t.cover; })[0];
    var stats = measurements(t).slice(0, 5).map(function (r) { return "<span>" + esc(r[0]) + " " + esc(r[1].split(" / ")[1] || r[1]) + "</span>"; });
    if (!stats.length) stats = ["<span>" + esc(categoryLabel(t.category)) + "</span>", "<span>" + esc(t.location || "") + "</span>"];
    return (
      '<li class="card" data-reveal>' +
        '<a class="card__link" href="' + profileUrl(t) + '">' +
          '<span class="card__media">' +
            '<img class="card__img" src="' + img(t.cover) + '" alt="' + esc(t.name) + ", " + esc(disciplines(t)) + ', The Good League London" width="600" height="800" loading="lazy" decoding="async">' +
            (second ? '<img class="card__img card__img--alt" src="' + img(second) + '" alt="" width="600" height="800" loading="lazy" decoding="async">' : "") +
            '<span class="card__stats" aria-hidden="true">' + stats.join("") + "</span>" +
          "</span>" +
          '<span class="card__caption">' +
            '<span class="card__index" aria-hidden="true">' + pad((i || 0) + 1) + "</span>" +
            '<span class="card__name">' + esc(t.name) + "</span>" +
            '<span class="card__meta">' + esc(categoryLabel(t.category)) + " &mdash; " + esc(disciplines(t)) + "</span>" +
          "</span>" +
        "</a>" +
      "</li>"
    );
  }

  /* filter: "all", "featured", or a category key */
  function select(list, filter) {
    return list.filter(function (t) {
      if (filter === "all") return true;
      if (filter === "featured") return !!t.featured;
      return t.category === filter;
    });
  }

  function grid(list, filter) {
    var items = select(list, filter);
    if (!items.length) {
      /* Empty category. COPY: placeholder line (not from the content doc). */
      return '<li class="grid__empty"><p>We’re building this roster now and would love to meet you.</p>' +
        '<a class="btn" href="/thegoodleague/join-us/">Join The Good League</a></li>';
    }
    return items.map(card).join("");
  }

  /* dims(file) -> [width, height] (optional; used by the page builder) */
  function bookItem(t, file, label, i, total, dims) {
    var d = (dims && dims(file)) || [600, 800];
    return '<button type="button" class="book__item" data-lightbox data-caption="' + esc(t.name) + " &mdash; " + label + " " + (i + 1) + " / " + total + '" data-reveal>' +
      '<img src="' + img(file) + '" alt="' + esc(t.name) + ", " + label.toLowerCase() + " " + (i + 1) + '" width="' + d[0] + '" height="' + d[1] + '" loading="lazy" decoding="async">' +
      '<span class="visually-hidden">Open larger</span></button>';
  }

  function book(t, key, title, dims) {
    var files = t[key] || [];
    if (!files.length) return "";
    var label = key === "digitals" ? "Digital" : "Editorial";
    var cls = key === "digitals" ? "book__digitals" : "book__editorials book__editorials--" + Math.min(files.length, 3);
    return '<section class="book" aria-labelledby="' + key + '-title">' +
      '<div class="book__head"><h2 class="book__title display" id="' + key + '-title">' + title + '</h2><span class="book__count">(' + pad(files.length) + ")</span></div>" +
      '<div class="' + cls + '" data-gallery>' +
        files.map(function (f, i) { return bookItem(t, f, label, i, files.length, dims); }).join("") +
      "</div></section>";
  }

  function profile(t, dims) {
    var hd = (dims && t.header && dims(t.header)) || [2400, 1000];
    var baked = !!t.headerHasName;
    var facts = [["Category", '<a href="' + categoryUrl(t.category) + '">' + esc(categoryLabel(t.category)) + "</a>"]];
    if (t.disciplines && t.disciplines.length) facts.push(["Discipline", esc(disciplines(t))]);
    if (t.location) facts.push(["Based", esc(t.location)]);
    if (t.tiktok) facts.push(["TikTok", '<a href="https://www.tiktok.com/@' + encodeURIComponent(t.tiktok) + '" target="_blank" rel="noopener">@' + esc(t.tiktok) + "</a>"]);
    if (t.instagram) facts.push(["Instagram", '<a href="https://www.instagram.com/' + encodeURIComponent(t.instagram) + '/thegoodleague/" target="_blank" rel="noopener">@' + esc(t.instagram) + "</a>"]);
    var m = measurements(t).map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("");
    return (
      '<section class="talent-hero' + (baked ? " talent-hero--baked" : "") + '">' +
        (t.header ? '<img class="talent-hero__img" src="' + img(t.header) + '" alt="' + esc(t.name) + ', The Good League" width="' + hd[0] + '" height="' + hd[1] + '" fetchpriority="high">' : "") +
        (baked ? "" : '<p class="talent-hero__name display" aria-hidden="true">' + esc(t.name) + "</p>") +
      "</section>" +
      '<div class="wrap">' +
        '<div class="talent-title">' +
          "<div>" +
            '<nav class="crumbs" aria-label="Breadcrumb"><a href="/thegoodleague/talent/">Talent</a> &nbsp;/&nbsp; <a href="' + categoryUrl(t.category) + '">' + esc(categoryLabel(t.category)) + "</a></nav>" +
            '<h1 class="display">' + esc(t.name) + "</h1>" +
          "</div>" +
          "<div>" +
            '<dl class="talent-facts">' + facts.map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>"; }).join("") + "</dl>" +
            '<div class="talent-actions"><a class="btn btn--solid" href="/thegoodleague/contact/?talent=' + encodeURIComponent(t.slug) + '">Enquire about ' + esc(t.name.split(" ")[0]) + '</a><a class="link-line" href="' + categoryUrl(t.category) + '">All ' + esc(categoryLabel(t.category)) + "</a></div>" +
          "</div>" +
        "</div>" +
        (m ? '<dl class="talent-measure" aria-label="Measurements">' + m + "</dl>" : "") +
        (t.experience ? '<p class="talent-intro">' + esc(t.experience) + "</p>" : "") +
        book(t, "digitals", "Digitals", dims) +
        book(t, "editorial", "<em>Editorial</em>", dims) +
      "</div>"
    );
  }

  return {
    esc: esc, img: img, card: card, grid: grid, select: select, profile: profile,
    measurements: measurements, allPhotos: allPhotos, feetInches: feetInches, disciplines: disciplines,
    categoryLabel: categoryLabel, categoryUrl: categoryUrl, profileUrl: profileUrl,
    CATEGORIES: CATEGORIES
  };
});
