/*
 * THE GOOD LEAGUE — TALENT DATA
 * ==============================================================
 * This is the ONE file that controls every person on the website.
 * The home page, the Talent pages (Men / Women / Non-binary / Mature)
 * and every individual profile page are all built from this list.
 *
 * TO ADD SOMEONE:    copy one { ... } block, paste it, change the details.
 * TO REMOVE SOMEONE: delete their { ... } block (and the comma after it).
 * AFTERWARDS:        run  node tools/build-models.js   (see README.md)
 *
 * PHOTOS live in a folder per person:  site/assets/img/talent/<slug>/
 * and are written below as "<slug>/<file name>", e.g. "fabi/fabi-digital-1.jpg".
 *
 * FIELDS (required)
 *   slug          web address name: lower case, hyphens, no spaces -> /thegoodleague/talent/<slug>/
 *                 (must not be "men", "women", "non-binary" or "mature")
 *   name          name as shown on the site
 *   category      "men", "women", "non-binary" or "mature"
 *   disciplines   list, e.g. ["Model"], ["Model", "Actor"]
 *   location      e.g. "London"
 *   header        wide photo across the top of the profile page (landscape, ~2400 px wide)
 *   cover         photo used on the talent cards (portrait works best)
 *   digitals      list of digitals (simple, natural snapshots), can be []
 *   editorial     list of editorial photos, can be []
 *
 * FIELDS (optional: leave out if not needed)
 *   headerHasName true if the person's name is already part of the header image
 *                 (then the site does not print the name over it a second time)
 *   featured      true = also show on the home page
 *   instagram     Instagram handle WITHOUT the @   (link hidden when empty)
 *   tiktok        TikTok handle WITHOUT the @      (link hidden when empty)
 *   experience    one or two sentences about their experience
 *   height        centimetres (number) — feet/inches are worked out automatically
 *   bust / chest, waist, hips   centimetres (numbers)
 *   shoes         UK size as text, e.g. "6" or "9.5"
 *   shoesEu       EU size as text, e.g. "38.5" (shown big; UK size goes underneath)
 *   (the Measurements table is always shown; empty fields show a dash)
 *   hair, eyes    text
 *
 * The card on the Talent pages shows "cover", and swaps to the first other
 * digital/editorial photo when hovered.
 */
var GL_TALENT = [
  {
    slug: "brian", name: "Brian", category: "men", featured: true,
    disciplines: ["Model"], location: "London",
    header: "brian/brian-header.jpg", headerHasName: true,
    height: 187, chest: 96, waist: 78, hips: 94, shoes: "10", shoesEu: "44.5",
    cover: "brian/brian-editorial-1.jpg",
    digitals: [],
    editorial: [
      "brian/brian-editorial-1.jpg", "brian/brian-editorial-2.jpg", "brian/brian-editorial-3.jpg",
      "brian/brian-editorial-4.jpg", "brian/brian-editorial-5.jpg", "brian/brian-editorial-6.jpg",
      "brian/brian-editorial-7.jpg"
    ],
    instagram: "", tiktok: ""
  },
  {
    slug: "elias", name: "Elias", category: "men", featured: true,
    disciplines: ["Model"], location: "London",
    header: "elias/elias-header.jpg", headerHasName: true,
    height: 185, chest: 92, waist: 74, hips: 91, shoes: "9", shoesEu: "43",
    cover: "elias/elias-digital-1.jpg",
    digitals: [
      "elias/elias-digital-1.jpg", "elias/elias-digital-2.jpg", "elias/elias-digital-3.jpg",
      "elias/elias-digital-4.jpg", "elias/elias-digital-5.jpg"
    ],
    editorial: ["elias/elias-editorial-1.jpg"],
    instagram: "", tiktok: ""
  },
  {
    slug: "gabriel", name: "Gabriel", category: "non-binary", featured: true,
    disciplines: ["Model"], location: "London",
    header: "gabriel/gabriel-header.jpg", headerHasName: true,
    height: 180, bust: 84, waist: 68, hips: 90, shoes: "8", shoesEu: "42",
    cover: "gabriel/gabriel-editorial-1.jpg",
    digitals: [
      "gabriel/gabriel-digital-1.jpg", "gabriel/gabriel-digital-2.jpg", "gabriel/gabriel-digital-3.jpg",
      "gabriel/gabriel-digital-4.jpg", "gabriel/gabriel-digital-5.jpg"
    ],
    editorial: [
      "gabriel/gabriel-editorial-1.jpg", "gabriel/gabriel-editorial-2.jpg", "gabriel/gabriel-editorial-3.jpg",
      "gabriel/gabriel-editorial-4.jpg", "gabriel/gabriel-editorial-5.jpg", "gabriel/gabriel-editorial-6.jpg"
    ],
    instagram: "", tiktok: ""
  },
  {
    slug: "fabi", name: "Fabi", category: "women", featured: true,
    disciplines: ["Model"], location: "London",
    header: "fabi/fabi-header.jpg", headerHasName: true,
    height: 175, bust: 81, waist: 61, hips: 89, shoes: "6", shoesEu: "39",
    cover: "fabi/fabi-editorial-1.jpg",
    digitals: [
      "fabi/fabi-digital-1.jpg", "fabi/fabi-digital-2.jpg", "fabi/fabi-digital-3.jpg", "fabi/fabi-digital-4.jpg"
    ],
    editorial: ["fabi/fabi-editorial-1.jpg"],
    instagram: "", tiktok: ""
  },
  {
    slug: "ginger", name: "Ginger", category: "women", featured: true,
    disciplines: ["Model"], location: "London",
    header: "ginger/ginger-header.jpg", headerHasName: true,
    height: 177, bust: 82, waist: 62, hips: 90, shoes: "6.5", shoesEu: "40",
    cover: "ginger/ginger-digital-1.jpg",
    digitals: [
      "ginger/ginger-digital-1.jpg", "ginger/ginger-digital-2.jpg", "ginger/ginger-digital-3.jpg",
      "ginger/ginger-digital-4.jpg", "ginger/ginger-digital-5.jpg"
    ],
    editorial: ["ginger/ginger-editorial-1.jpg"],
    instagram: "", tiktok: ""
  }
];

/* Lets tools/build-models.js read this file. Do not remove. */
if (typeof module !== "undefined" && module.exports) { module.exports = GL_TALENT; }
