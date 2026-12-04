"use client";

import { formatPrice, waLink } from "../lib/products";
import { useState } from "react";

export function IconPlay() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4.5v15l13-7.5-13-7.5Z" />
    </svg>
  );
}

export function Price({ product, pricePkr }) {
  // On sale: show the sale price with the old price crossed out.
  if (product && product.is_on_sale && product.sale_price_pkr) {
    return (
      <span className="price-wrap">
        <span className="price">{formatPrice(product.sale_price_pkr)}</span>
        {product.price_pkr ? <span className="price-old">{formatPrice(product.price_pkr)}</span> : null}
      </span>
    );
  }
  const formatted = formatPrice(pricePkr ?? (product ? product.price_pkr : null));
  if (formatted) return <span className="price">{formatted}</span>;
  return <span className="price-ask">Price on WhatsApp</span>;
}

// Compact product card, per the approved MVP B fix: small text so
// the card stays compact and both buttons fit side by side.
// Photo, ONE badge only, name, category + shop, Price on WhatsApp,
// + Add and Order. Detail sheet opens when the card is tapped.
// Photos are web-sourced style images from the design MVP — stand-ins
// until the shop supplies its own product photos.
export default function ProductCard({ product: p, index = 0, layout = "grid", onSelect, onAdd }) {
  const [added, setAdded] = useState(false);
  const handleAdd = (e) => {
    e.stopPropagation();
    onAdd?.(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };
  const handleOrder = (e) => {
    e.stopPropagation();
  };
  // ONE badge only: SALE wins when the product is on sale, otherwise
  // "New" for new arrivals.
  const badge =
    p.is_on_sale && p.sale_price_pkr ? (
      <span className="badge badge-sale">Sale</span>
    ) : p.isNew ? (
      <span className="badge badge-new">New</span>
    ) : null;
  return (
    <article
      className="product-card"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
      onClick={() => onSelect(p)}
    >
      <div className="product-media">
        {p.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.photo_url} alt={p.alt || p.title} loading="lazy" />
        ) : (
          <span className="product-tile" aria-hidden="true">{p.tile}</span>
        )}
        {badge}
      </div>
      <div className="product-body">
        <h3>{p.title}</h3>
        <p className="product-cat">{p.category}</p>
        <span className="price-note">Price on WhatsApp</span>
        {layout === "list" && <p className="product-note">{p.note}</p>}
        <div className="product-foot">
          <button type="button" className="add-btn" onClick={handleAdd} aria-label={`Add ${p.title} to bag`}>
            {added ? "✓ Added" : "+ Add"}
          </button>
          <a
            className="order-btn"
            href={waLink(p.ask)}
            onClick={handleOrder}
            aria-label={`Order ${p.title} on WhatsApp`}
          >
            Order
          </a>
        </div>
      </div>
    </article>
  );
}
