"use client";

import { useEffect, useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import {
  FILTERS,
  matchesFilter,
  waLink,
} from "../lib/products";

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  );
}
function IconList() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </svg>
  );
}

// The Full Collection page: shop filter (All / Gents / Ladies),
// search, sort and a single swipeable category row — the category
// pills live in one horizontal scroll strip, never a tall wrapping
// block. Product detail opens through onSelect (the sheet lives in
// AppShell, so a product tapped anywhere opens the same detail).
// No price sorts: every product shows Price on WhatsApp until the
// shop confirms a price, so price ordering would be meaningless.
export default function Shop({
  products,
  initialFilter = "All",
  initialShop = "all",
  onSelect,
  onAdd,
  filters,
  heading = "The Full Collection",
  eyebrow = "Both Shops",
  lead = "Every featured piece from both shops, in one place. Filter by shop or category — prices are confirmed on WhatsApp.",
  showShopFilter = true,
}) {
  const FILTERS_LIST = filters?.length ? filters : FILTERS;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [shop, setShop] = useState(initialShop);
  const [sort, setSort] = useState("featured");
  const [layout, setLayout] = useState("grid");

  // Category pills are scoped to the shop this page shows, so a
  // Ladies page never shows Gents categories at 0 (and vice versa).
  // The scope is the page's shop (gents/ladies) when set, otherwise
  // the Shop page's current shop filter. Only categories with at
  // least one product in scope are shown, and counts are computed
  // over the scoped products so they always match what is shown.
  const scope = initialShop !== "all" ? initialShop : shop;
  const scopedProducts = useMemo(
    () => (scope === "all" ? products : products.filter((p) => p.shop === scope)),
    [products, scope]
  );
  const visibleFilters = useMemo(() => {
    const list = ["All"];
    for (const f of FILTERS_LIST.slice(1)) {
      if (scopedProducts.some((p) => matchesFilter(p, f))) list.push(f);
    }
    return list;
  }, [scopedProducts, FILTERS_LIST]);
  const counts = useMemo(() => {
    const c = { All: scopedProducts.length };
    for (const f of visibleFilters.slice(1)) c[f] = scopedProducts.filter((p) => matchesFilter(p, f)).length;
    return c;
  }, [scopedProducts, visibleFilters]);

  // If the scope narrows so the active category no longer exists
  // on this page (e.g. Shop page shop switched to Gents while
  // "Kurtis" was selected), fall back to All instead of showing
  // an empty grid.
  useEffect(() => {
    if (filter !== "All" && !visibleFilters.includes(filter)) setFilter("All");
  }, [visibleFilters, filter]);

  // Short, shop-specific placeholder that fits a 360px screen
  // without truncating mid-word.
  const searchPlaceholder =
    scope === "ladies"
      ? "Search formals, kurtis, lawn…"
      : scope === "gents"
        ? "Search shalwar kameez, waistcoats…"
        : "Search all styles…";

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => matchesFilter(p, filter));
    if (shop !== "all") list = list.filter((p) => p.shop === shop);
    if (q) {
      list = list.filter((p) =>
        `${p.title} ${p.category} ${p.note} ${p.tags.join(" ")}`.toLowerCase().includes(q)
      );
    }
    switch (sort) {
      case "newest":
        list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || (a.sort_order || 0) - (b.sort_order || 0));
        break;
      case "az":
        list = [...list].sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        list = [...list].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    }
    return list;
  }, [products, query, filter, shop, sort]);

  return (
    <div className="shop">
      <p className="page-eyebrow">— {eyebrow}</p>
      <h1 className="page-title">{heading}</h1>
      <p className="page-lead">{lead}</p>

      <div className="toolbar">
        <label className="search">
          <IconSearch />
          <input
            type="search"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
              <IconClose />
            </button>
          )}
        </label>
        <div className="toolbar-row">
          <label className="sort">
            <span>Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="az">Name A–Z</option>
            </select>
          </label>
          <div className="layout-toggle" role="group" aria-label="Shop layout">
            <button
              className={layout === "grid" ? "layout-active" : ""}
              onClick={() => setLayout("grid")}
              aria-pressed={layout === "grid"}
            >
              <IconGrid /> Grid
            </button>
            <button
              className={layout === "list" ? "layout-active" : ""}
              onClick={() => setLayout("list")}
              aria-pressed={layout === "list"}
            >
              <IconList /> List
            </button>
          </div>
        </div>

        {showShopFilter && (
          <>
            <p className="chips-label">Shop</p>
            <div className="chips chips-swipe" role="tablist" aria-label="Filter by shop">
              {["all", "gents", "ladies"].map((s) => (
                <button
                  key={s}
                  role="tab"
                  aria-selected={shop === s}
                  className={`chip${shop === s ? " chip-active" : ""}`}
                  onClick={() => setShop(s)}
                >
                  {s === "all" ? "All" : s === "gents" ? "Gents" : "Ladies"}
                </button>
              ))}
            </div>
          </>
        )}
        <p className="chips-label">Category</p>
        <div className="chips chips-swipe" role="tablist" aria-label="Filter by category">
          {visibleFilters.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              className={`chip${filter === f ? " chip-active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f} <span className="chip-count">{counts[f] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <h3>Nothing matches that search</h3>
          <p>Try a different word, or clear the search and browse the full collection. Prices are confirmed on WhatsApp.</p>
          <div className="empty-actions">
            <a className="btn btn-whatsapp btn-sm" href={waLink(`Assalam-o-Alaikum Sameer Garments, I want to see the ${filter}. What is the price?`)}>
              Ask on WhatsApp
            </a>
            <button className="btn btn-outline-dark btn-sm" onClick={() => { setQuery(""); setFilter("All"); setShop("all"); }}>
              Show all styles
            </button>
          </div>
        </div>
      ) : (
        <div className={`product-grid${layout === "list" ? " product-list" : ""}`}>
          {visible.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} layout={layout} onSelect={onSelect} onAdd={onAdd} />
          ))}
        </div>
      )}
    </div>
  );
}
