// Supabase catalogue for Sameer Garments.
// Project: dzqmpwjarunwjskmjzcm (shared project, Mumbai ap-south-1)
// — https://dzqmpwjarunwjskmjzcm.supabase.co
// Tables: public.sameer_products, sameer_categories, sameer_settings
// (see supabase/sameer_dashboard.sql — run it once in the SQL editor).
// Until the tables exist this returns null and the site uses the
// bundled catalogue in lib/products.js, so the site always works.
// Reads use the publishable anon key only
// (NEXT_PUBLIC_SUPABASE_ANON_KEY). RLS allows anon SELECT on public
// fields only; cost prices live in a separate owner-only table and
// are never read here. Writes go through the owner-only /studio
// dashboard — there is no /admin route.
//
// Price flow: a price is just the `price_pkr` column on a row. Set it
// in Supabase (or in /studio) and the site shows "Rs X,XXX" on the
// very next request — the public fetches below are `cache: "no-store"`
// and the storefront route is force-dynamic, so a price edit is never
// hidden behind a stale prerendered page. (An earlier 60s ISR cache
// did exactly that: after prices were added in Supabase the live site
// kept serving the pre-price HTML, and a browser hard reload cannot
// clear a server-side cache — that is why prices "didn't show" even
// though the DB already had them.) Leave it empty and the product
// shows no price at all. A sale price (`sale_price_pkr` + `is_on_sale`)
// shows with the old price crossed out. No price is ever invented
// by the site — every bundled product ships with price_pkr null.

export async function fetchCatalogue() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(
      `${url}/rest/v1/sameer_products?select=*&active=eq.true&order=sort_order.asc`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          Accept: "application/json",
        },
        // No-store: a price/category edit in /studio must show on the
        // next request, never sit behind a stale cached render.
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return {
      gents: rows.filter((r) => r.kind === "gents"),
      ladies: rows.filter((r) => r.kind === "ladies"),
      categories: rows.filter((r) => r.kind === "category"),
      rows,
    };
  } catch {
    return null;
  }
}

// Map a Supabase row onto the unified product shape in lib/products.js.
export function rowToProduct(r, fallback) {
  const base = fallback || {};
  return {
    slug: r.slug,
    title: r.title,
    shop: r.kind === "ladies" ? "ladies" : "gents",
    category: r.category || base.category || "Shalwar Kameez",
    tags: r.category ? [r.category] : base.tags || [],
    note: r.note || base.note || "",
    tile: r.tile || base.tile || (r.title || "").slice(0, 2).toUpperCase(),
    alt: base.alt || r.title,
    isNew: Boolean(r.is_new ?? base.isNew ?? false),
    price_pkr: r.price_pkr ?? base.price_pkr ?? null,
    sale_price_pkr: r.sale_price_pkr ?? base.sale_price_pkr ?? null,
    is_on_sale: Boolean(r.is_on_sale ?? base.is_on_sale ?? false),
    photo_url: r.photo_url || base.photo_url || null,
    tiktok_url: r.tiktok_url || base.tiktok_url || null,
    ask: r.ask || base.ask || `Assalam-o-Alaikum! I saw the "${r.title}" on the Sameer Garments website. Please share its price and details.`,
    sort_order: r.sort_order ?? base.sort_order ?? 0,
  };
}

// Public site settings (WhatsApp number, address, hero text), edited
// in /studio. Returns a key->value map, or null when the table is
// missing — the site then uses the bundled values.
export async function fetchSettings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/sameer_settings?select=key,value`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const map = {};
    for (const r of rows) map[r.key] = r.value;
    return map;
  } catch {
    return null;
  }
}

// Editable categories (drives the Shop filter chips). Returns rows
// shaped like lib/products.js `categories`, or null when missing.
export async function fetchCategories() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(
      `${url}/rest/v1/sameer_categories?select=*&order=sort_order.asc`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.map((r) => ({
      tile: r.tile || (r.name || "SG").slice(0, 2).toUpperCase(),
      name: r.name,
      note: r.note || "",
      sub: r.note || "",
      shop: r.shop || "gents",
      filter: r.name,
      photo_url: r.photo_url || null,
      alt: r.name,
    }));
  } catch {
    return null;
  }
}

// Record a "WhatsApp tap" — a customer tapping Order on WhatsApp.
// Fire-and-forget: never blocks navigation, never throws, and never
// counts as a sale. The intents table is INSERT-only for anon, so the
// public site can record a tap but can never read intents back.
export async function logOrderIntent({ slug = null, title = null, total = null } = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  try {
    await fetch(`${url}/rest/v1/sameer_order_intents`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        product_slug: slug,
        product_title: title,
        cart_total_pkr: total === null || total === undefined ? null : Math.round(Number(total)) || null,
      }),
    });
  } catch {
    // Intents are best-effort only.
  }
}
