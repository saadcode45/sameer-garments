import AppShell from "./AppShell";
import { fetchCatalogue, fetchCategories, fetchSettings, rowToProduct } from "../lib/supabase";
import { PRODUCTS, categories as bundledCategories } from "../lib/products";

// The storefront must never be prerendered at build time: it reads
// live prices from Supabase, and a build-time render would freeze
// whatever prices existed at deploy time. Force-dynamic + no-store
// fetches (lib/supabase.js) mean every request shows current DB
// prices, including a price added in /studio minutes ago.
export const dynamic = "force-dynamic";

// Sameer Garments as a mobile web app: AppShell holds the header, the
// seven hash-routed pages (Home / Gents / Ladies / Shop / New In /
// Visit Us / Cart) and the bottom tab bar — no long single-page scroll.
// Catalogue, categories and site settings come from Supabase when the
// dashboard tables are seeded; otherwise the bundled catalogue is
// used. Either way the site shows only verified details — no invented
// prices, products or testimonials. Cost prices are never fetched
// here: they live in an owner-only table the public site cannot read.
export default async function Home() {
  const [live, settings, liveCategories] = await Promise.all([
    fetchCatalogue(),
    fetchSettings(),
    fetchCategories(),
  ]);
  let products = PRODUCTS;
  if (live?.rows?.length) {
    const shopRows = live.rows.filter((r) => r.kind !== "category");
    const mapped = shopRows.map((r) => {
      const fallback = PRODUCTS.find((p) => p.slug === r.slug);
      return rowToProduct(r, fallback);
    });
    if (mapped.length) products = mapped.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }

  const baseCategories = liveCategories?.length ? liveCategories : bundledCategories;
  // A category card opens its filter when a product matches it;
  // anything else with no products opens "All" instead of a dead end.
  const categories = baseCategories.map((c) => ({
    ...c,
    filter:
      products.some((p) => p.tags.includes(c.filter) || p.category === c.filter)
        ? c.filter
        : "All",
  }));
  const filters = ["All", ...new Set(categories.map((c) => c.filter).filter((f) => f && f !== "All"))];

  return <AppShell products={products} settings={settings} categories={categories} filters={filters} />;
}
