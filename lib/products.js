// Bundled catalogue for Sameer Garments.
// Source: the approved MVP B (Ivory Editorial) design, built
// 2026-12-03 from the shop's verified details. These 13 pieces are
// STYLE PLACEHOLDERS from the design MVP — the photos are web-sourced
// style images, not the shop's own product photos, and must be swapped
// for the shop's own photos in /studio before the site is shown to the
// shop as final.
//
// NO invented prices: every product has price_pkr null, so the site
// shows "Price on WhatsApp" everywhere. A price appears only when the
// shop confirms one in /studio (or in Supabase). No invented sales,
// discounts, sizes, colours or testimonials.

export const WA_NUMBER = "923147876224";
export const WA_DISPLAY = "0314-7876224";
export const PHONE_DISPLAY = "0303-8447258";
export const PHONE_TEL = "tel:+923038447258";
export const TIKTOK = "https://www.tiktok.com/@sameer.garments1";
export const TIKTOK_HANDLE = "@sameer.garments1";
export const ADDRESS = "Sadar Bazar, Chowk Azam, Layyah";

export function waLink(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const waGeneral = waLink(
  "Assalam-o-Alaikum Sameer Garments, I want to order. Please share prices."
);

export function formatPrice(pricePkr) {
  if (pricePkr === null || pricePkr === undefined || pricePkr === "") return null;
  const n = Number(pricePkr);
  if (!Number.isFinite(n) || n <= 0) return null;
  return `Rs ${n.toLocaleString("en-PK")}`;
}

// The price a customer actually pays: the sale price when the product
// is on sale, otherwise the regular price. Cost price is never part of
// the public product shape — it lives in sameer_product_costs,
// owner-only, and is never sent to the public site.
export function effectivePrice(p) {
  if (!p) return null;
  if (p.is_on_sale && p.sale_price_pkr) return Number(p.sale_price_pkr);
  return p.price_pkr ?? null;
}

export function shopLabel(shop) {
  return shop === "ladies" ? "Ladies" : "Gents";
}

// `shop` is "gents" | "ladies" (which of the two shops the piece is
// from). `category` is the filter key. `tile` is the monogram shown
// when a product has no photo yet.
export const PRODUCTS = [
  {
    slug: "classic-white-shalwar-kameez",
    title: "Classic White Shalwar Kameez",
    shop: "gents",
    category: "Shalwar Kameez",
    tags: ["Shalwar Kameez"],
    note: "A classic white shalwar kameez — everyday eastern wear.",
    tile: "CW",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/classic-white-shalwar-kameez.jpg",
    alt: "Man wearing a classic white shalwar kameez",
    ask: "Assalam-o-Alaikum! I saw the \"Classic White Shalwar Kameez\" (Shalwar Kameez, Gents shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 1,
  },
  {
    slug: "ivory-kameez-shalwar",
    title: "Ivory Kameez Shalwar",
    shop: "gents",
    category: "Shalwar Kameez",
    tags: ["Shalwar Kameez"],
    note: "Ivory kameez shalwar — soft, formal and easy to wear.",
    tile: "IK",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/ivory-kameez-shalwar.jpg",
    alt: "Man wearing an ivory white kameez shalwar indoors",
    ask: "Assalam-o-Alaikum! I saw the \"Ivory Kameez Shalwar\" (Shalwar Kameez, Gents shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 2,
  },
  {
    slug: "espresso-waistcoat-set",
    title: "Espresso Waistcoat Set",
    shop: "gents",
    category: "Waistcoats",
    tags: ["Waistcoats"],
    note: "Dark brown waistcoat over a white kurta and shalwar.",
    tile: "EW",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/espresso-waistcoat-set.jpg",
    alt: "Man wearing a dark brown waistcoat over a white kurta and shalwar",
    ask: "Assalam-o-Alaikum! I saw the \"Espresso Waistcoat Set\" (Waistcoats, Gents shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 3,
  },
  {
    slug: "fawn-formal-waistcoat",
    title: "Fawn Formal Waistcoat",
    shop: "gents",
    category: "Waistcoats",
    tags: ["Waistcoats"],
    note: "Fawn waistcoat over a white kurta — formal layering.",
    tile: "FW",
    isNew: true,
    price_pkr: null,
    photo_url: "/images/fawn-formal-waistcoat.jpg",
    alt: "Man wearing a fawn waistcoat over a white kurta beside an arched screen",
    ask: "Assalam-o-Alaikum! I saw the \"Fawn Formal Waistcoat\" (Waistcoats, Gents shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 4,
  },
  {
    slug: "slate-grey-waistcoat",
    title: "Slate Grey Waistcoat",
    shop: "gents",
    category: "Waistcoats",
    tags: ["Waistcoats"],
    note: "Grey waistcoat over a white kurta — formal layering.",
    tile: "SW",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/slate-grey-waistcoat.jpg",
    alt: "Man wearing a grey waistcoat over a white kurta in a study room",
    ask: "Assalam-o-Alaikum! I saw the \"Slate Grey Waistcoat\" (Waistcoats, Gents shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 5,
  },
  {
    slug: "grey-polo-denim",
    title: "Grey Polo & Denim",
    shop: "gents",
    category: "Casual Wear",
    tags: ["Casual Wear"],
    note: "Light grey polo shirt with blue jeans — easy casual wear.",
    tile: "GP",
    isNew: true,
    price_pkr: null,
    photo_url: "/images/grey-polo-denim.jpg",
    alt: "Man wearing a light grey polo shirt with blue jeans",
    ask: "Assalam-o-Alaikum! I saw the \"Grey Polo & Denim\" (Casual Wear, Gents shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 6,
  },
  {
    slug: "midnight-embroidered-formal",
    title: "Midnight Embroidered Formal",
    shop: "ladies",
    category: "Embroidered Formals",
    tags: ["Embroidered Formals"],
    note: "Navy blue heavily embroidered formal outfit with dupatta.",
    tile: "MF",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/midnight-embroidered-formal.jpg",
    alt: "Woman wearing a navy blue heavily embroidered formal outfit with dupatta",
    ask: "Assalam-o-Alaikum! I saw the \"Midnight Embroidered Formal\" (Embroidered Formals, Ladies shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 7,
  },
  {
    slug: "cream-embroidered-kurti",
    title: "Cream Embroidered Kurti",
    shop: "ladies",
    category: "Kurtis",
    tags: ["Kurtis"],
    note: "Cream kurti with colourful floral embroidery.",
    tile: "CK",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/cream-embroidered-kurti.jpg",
    alt: "Woman wearing a cream kurti with colourful floral embroidery",
    ask: "Assalam-o-Alaikum! I saw the \"Cream Embroidered Kurti\" (Kurtis, Ladies shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 8,
  },
  {
    slug: "blush-pink-kurta",
    title: "Blush Pink Kurta",
    shop: "ladies",
    category: "Kurtis",
    tags: ["Kurtis"],
    note: "Light pink embroidered kurta — everyday elegance.",
    tile: "BK",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/blush-pink-kurta.jpg",
    alt: "Woman wearing a light pink embroidered kurta",
    ask: "Assalam-o-Alaikum! I saw the \"Blush Pink Kurta\" (Kurtis, Ladies shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 9,
  },
  {
    slug: "azure-printed-lawn-3-piece",
    title: "Azure Printed Lawn 3-Piece",
    shop: "ladies",
    category: "Lawn & Prints",
    tags: ["Lawn & Prints"],
    note: "Blue floral printed lawn suit with a cream dupatta.",
    tile: "AL",
    isNew: true,
    price_pkr: null,
    photo_url: "/images/azure-printed-lawn-3-piece.jpg",
    alt: "Woman wearing a blue floral printed lawn suit with a cream dupatta",
    ask: "Assalam-o-Alaikum! I saw the \"Azure Printed Lawn 3-Piece\" (Lawn & Prints, Ladies shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 10,
  },
  {
    slug: "floral-printed-3-piece",
    title: "Floral Printed 3-Piece",
    shop: "ladies",
    category: "Lawn & Prints",
    tags: ["Lawn & Prints"],
    note: "Colourful floral printed three-piece suit with a red dupatta.",
    tile: "FP",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/floral-printed-3-piece.jpg",
    alt: "Woman wearing a colourful floral printed three-piece suit with a red dupatta",
    ask: "Assalam-o-Alaikum! I saw the \"Floral Printed 3-Piece\" (Lawn & Prints, Ladies shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 11,
  },
  {
    slug: "patterned-frock-ensemble",
    title: "Patterned Frock Ensemble",
    shop: "ladies",
    category: "Lawn & Prints",
    tags: ["Lawn & Prints"],
    note: "Vibrant patterned three-piece outfit with a draped shawl.",
    tile: "PF",
    isNew: true,
    price_pkr: null,
    photo_url: "/images/patterned-frock-ensemble.jpg",
    alt: "Woman wearing a vibrant patterned three-piece outfit with a draped shawl",
    ask: "Assalam-o-Alaikum! I saw the \"Patterned Frock Ensemble\" (Lawn & Prints, Ladies shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 12,
  },
  {
    slug: "embroidered-net-formal",
    title: "Embroidered Net Formal",
    shop: "ladies",
    category: "Embroidered Formals",
    tags: ["Embroidered Formals"],
    note: "Embroidered beige net formal dress with a pastel dupatta.",
    tile: "EN",
    isNew: false,
    price_pkr: null,
    photo_url: "/images/embroidered-net-formal.jpg",
    alt: "Woman wearing an embroidered beige net formal dress with a pastel dupatta",
    ask: "Assalam-o-Alaikum! I saw the \"Embroidered Net Formal\" (Embroidered Formals, Ladies shop) on the Sameer Garments website. Please share its price and details.",
    sort_order: 13,
  },
];

// Filter chips shown above the product grid. Counts are computed live.
export const FILTERS = [
  "All",
  "Shalwar Kameez",
  "Waistcoats",
  "Casual Wear",
  "Embroidered Formals",
  "Kurtis",
  "Lawn & Prints",
];

export function matchesFilter(product, filter) {
  if (filter === "All") return true;
  return product.tags.includes(filter) || product.category === filter;
}

// Shop-by-category ranges. Tapping one opens that shop's page
// filtered to the category.
export const categories = [
  { tile: "SK", name: "Shalwar Kameez", note: "Gents · Everyday Eastern", sub: "Gents · Everyday Eastern", shop: "gents", filter: "Shalwar Kameez", photo_url: "/images/cat-shalwar-kameez.jpg", alt: "Man in a white shalwar kameez" },
  { tile: "WC", name: "Waistcoats", note: "Gents · Formal Layering", sub: "Gents · Formal Layering", shop: "gents", filter: "Waistcoats", photo_url: "/images/cat-waistcoats.jpg", alt: "Man in a grey waistcoat over a white kurta" },
  { tile: "CW", name: "Casual Wear", note: "Gents · Polos & Denim", sub: "Gents · Polos & Denim", shop: "gents", filter: "Casual Wear", photo_url: "/images/cat-casual-wear.jpg", alt: "Man in a polo shirt and jeans" },
  { tile: "LP", name: "Lawn & Prints", note: "Ladies · Three-Piece Suits", sub: "Ladies · Three-Piece Suits", shop: "ladies", filter: "Lawn & Prints", photo_url: "/images/cat-lawn-prints.jpg", alt: "Woman in a floral printed three-piece suit" },
  { tile: "EF", name: "Embroidered Formals", note: "Ladies · Occasion Wear", sub: "Ladies · Occasion Wear", shop: "ladies", filter: "Embroidered Formals", photo_url: "/images/cat-embroidered-formals.jpg", alt: "Woman in an embroidered net formal dress" },
  { tile: "KU", name: "Kurtis", note: "Ladies · Everyday Elegance", sub: "Ladies · Everyday Elegance", shop: "ladies", filter: "Kurtis", photo_url: "/images/cat-kurtis.jpg", alt: "Woman in a pink embroidered kurta" },
];

export const HERO_IMAGES = {
  ladies: "/images/hero-ladies-navy-embroidered-formal-outfit-wi.jpg",
  gents: "/images/hero-gents-navy-waistcoat-worn-over-a-white-k.jpg",
  shop: "/images/hero-inside-a-clothing-shop-with-rails-of-gar.jpg",
};
