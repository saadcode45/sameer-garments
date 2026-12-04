"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ProductCard, { IconPlay, Price } from "./ProductCard";
import Shop from "./Shop";
import TabBar from "./TabBar";
import {
  ADDRESS,
  HERO_IMAGES,
  PHONE_DISPLAY,
  PHONE_TEL,
  TIKTOK,
  TIKTOK_HANDLE,
  WA_DISPLAY,
  categories as bundledCategories,
  effectivePrice,
  formatPrice,
  shopLabel,
  waGeneral,
  waLink,
} from "../lib/products";
import { logOrderIntent } from "../lib/supabase";

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function IconPhone() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

function IconTikTok() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
    </svg>
  );
}

function IconWhatsApp() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

// Sameer Garments as a mobile web app: seven pages, one per tab,
// reached by hash routes (#/home, #/gents, #/ladies, #/shop, #/new,
// #/visit, #/cart) so the browser Back button works between pages
// and each page has its own address. No long single-page scroll.
// `settings` / `categories` / `filters` come from Supabase when the
// dashboard tables exist (edited in /studio); otherwise the bundled
// values are used, so the site always works.
const PAGES = ["home", "gents", "ladies", "shop", "new", "visit", "cart"];

function pageFromHash() {
  if (typeof window === "undefined") return "home";
  const id = window.location.hash.replace(/^#\/?/, "").split("/")[0];
  return PAGES.includes(id) ? id : "home";
}

const TRENDING_SLUGS = [
  "classic-white-shalwar-kameez",
  "midnight-embroidered-formal",
  "espresso-waistcoat-set",
  "azure-printed-lawn-3-piece",
];

export default function AppShell({ products, settings, categories: liveCategories, filters }) {
  const S = settings || {};
  const waNum = S.wa_number || "923147876224";
  const waDisp = S.wa_display || WA_DISPLAY;
  const waL = (m) => `https://wa.me/${waNum}?text=${encodeURIComponent(m)}`;
  const waGen = waL("Assalam-o-Alaikum Sameer Garments, I want to order. Please share prices.");
  const cats = liveCategories?.length ? liveCategories : bundledCategories;
  const shopFilters = filters?.length ? filters : null;
  const [tab, setTab] = useState("home");
  const [heroFront, setHeroFront] = useState("ladies");
  const [shopFilter, setShopFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  // Cart: [{slug, qty}], persisted in localStorage. Checkout is
  // WhatsApp only — one message with the whole bag, no account,
  // no payment on the site.
  const [cart, setCart] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const heroRef = useRef(null);

  useEffect(() => {
    setTab(pageFromHash());
    const onHash = () => {
      setTab(pageFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("sameer-cart");
      if (raw) setCart(JSON.parse(raw));
    } catch {}
    setCartLoaded(true);
  }, []);
  useEffect(() => {
    if (!cartLoaded) return;
    try {
      localStorage.setItem("sameer-cart", JSON.stringify(cart));
    } catch {}
  }, [cart, cartLoaded]);

  const addToCart = (product) => {
    setCart((c) => {
      const found = c.find((x) => x.slug === product.slug);
      if (found) return c.map((x) => (x.slug === product.slug ? { ...x, qty: x.qty + 1 } : x));
      return [...c, { slug: product.slug, qty: 1 }];
    });
  };
  const setQty = (slug, qty) => {
    setCart((c) =>
      qty <= 0 ? c.filter((x) => x.slug !== slug) : c.map((x) => (x.slug === slug ? { ...x, qty } : x))
    );
  };
  const cartItems = useMemo(
    () =>
      cart
        .map((ci) => {
          const p = products.find((x) => x.slug === ci.slug);
          return p ? { ...p, qty: ci.qty } : null;
        })
        .filter(Boolean),
    [cart, products]
  );
  const cartCount = cartItems.reduce((n, i) => n + i.qty, 0);
  const cartTotal = cartItems.reduce((n, i) => n + (Number(effectivePrice(i)) || 0) * i.qty, 0);
  const cartWaLink = waL(
    `Assalam-o-Alaikum Sameer Garments, I want to order:\n${cartItems
      .map((i) => {
        const line = formatPrice((effectivePrice(i) || 0) * i.qty);
        return line ? `• ${i.title} x${i.qty} — ${line}` : `• ${i.title} x${i.qty}`;
      })
      .join("\n")}${cartTotal > 0 ? `\nTotal: ${formatPrice(cartTotal)}` : ""}\nPlease confirm my order.`
  );

  const goPage = (id) => {
    setShopFilter("All");
    if (window.location.hash !== `#/${id}`) window.location.hash = `#/${id}`;
    else {
      setTab(id);
      window.scrollTo({ top: 0 });
    }
  };
  const goCategory = (shop, filter) => {
    setShopFilter(filter);
    const id = shop === "gents" || shop === "ladies" ? shop : "shop";
    if (window.location.hash !== `#/${id}`) window.location.hash = `#/${id}`;
    else {
      setTab(id);
      window.scrollTo({ top: 0 });
    }
  };
  const goShop = (filter = "All") => {
    setShopFilter(filter);
    goPage("shop");
  };

  const gents = useMemo(() => products.filter((p) => p.shop === "gents"), [products]);
  const ladies = useMemo(() => products.filter((p) => p.shop === "ladies"), [products]);
  const newIn = useMemo(() => products.filter((p) => p.isNew), [products]);
  const trending = useMemo(
    () => TRENDING_SLUGS.map((s) => products.find((p) => p.slug === s)).filter(Boolean),
    [products]
  );
  const related = useMemo(() => {
    if (!selected) return [];
    return products
      .filter((p) => p.slug !== selected.slug && (p.shop === selected.shop || p.category === selected.category))
      .slice(0, 4);
  }, [selected, products]);

  // Subtle 3D tilt on the hero visual (pointer devices only).
  const onHeroMove = (e) => {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
  };
  const onHeroLeave = () => {
    const el = heroRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <>
      <header className="header">
        {S.announcement ? <div className="announce">{S.announcement}</div> : null}
        <div className="container header-inner">
          <a className="brand" href="#/home" aria-label="Sameer Garments — home">
            <span className="brand-name">Sameer <em>Garments</em></span>
            <span className="brand-sub">Chowk Azam · Layyah</span>
          </a>
          <div className="header-actions">
            <a className="icon-btn" href={PHONE_TEL} aria-label={`Call the shop ${PHONE_DISPLAY}`}>
              <IconPhone />
            </a>
            <a className="icon-btn" href={TIKTOK} target="_blank" rel="noreferrer" aria-label="Sameer Garments on TikTok">
              <IconTikTok />
            </a>
            <a className="wa-icon-btn" href={waGen} aria-label="Chat on WhatsApp — order on WhatsApp">
              <IconWhatsApp />
            </a>
          </div>
        </div>
      </header>
      <main id="top" className="app-shell">
        {/* ---------- HOME ---------- */}
        {tab === "home" && (
          <div className="view" key="home">
            <section className="hero">
              <div className="container">
                <p className="hero-eyebrow">{S.hero_eyebrow || "The Ivory Edit · Sadar Bazar"}</p>
                <h1 className="hero-title">
                  <span>{S.hero_title_1 || "Two shops."}</span>
                  <span>{S.hero_title_2 || "One standard of elegance."}</span>
                </h1>
                <p className="hero-sub">{S.hero_sub || "Dono shops, ek hi standard — Gents aur Ladies, Sadar Bazar, Chowk Azam mein ek hi chhat ke neeche. Apni pasand chunein, bag mein daalein, WhatsApp par order karein."}</p>
                <div className="hero-ctas">
                  <button className="btn btn-navy" onClick={() => goPage("gents")}>Shop Gents</button>
                  <button className="btn btn-outline-navy" onClick={() => goPage("ladies")}>Shop Ladies</button>
                  <a className="btn btn-whatsapp" href={waGen}>Order on WhatsApp</a>
                </div>
                <div
                  className="hero-visual"
                  ref={heroRef}
                  onPointerMove={onHeroMove}
                  onPointerLeave={onHeroLeave}
                >
                  <figure
                    className={`hero-card hero-card-ladies${heroFront === "ladies" ? " hero-card-front" : " hero-card-back"}`}
                    onClick={() => setHeroFront("ladies")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setHeroFront("ladies");
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label="Bring The Ladies Shop card to the front"
                    title="Tap to bring forward"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={HERO_IMAGES.ladies} alt="Ladies navy embroidered formal outfit with dupatta" />
                    <figcaption>The Ladies Shop</figcaption>
                  </figure>
                  <figure
                    className={`hero-card hero-card-gents${heroFront === "gents" ? " hero-card-front" : " hero-card-back"}`}
                    onClick={() => setHeroFront("gents")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setHeroFront("gents");
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label="Bring The Gents Shop card to the front"
                    title="Tap to bring forward"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={HERO_IMAGES.gents} alt="Gents navy waistcoat worn over a white kurta" />
                    <figcaption>The Gents Shop</figcaption>
                  </figure>
                  <span className="hero-chip">Sadar Bazar · Chowk Azam</span>
                </div>
                <p className="hero-tap-hint">Kisi bhi photo par tap karein — woh aage aa jayegi</p>
              </div>
            </section>

            <section className="trust-strip" aria-label="About the shops">
              <div className="container trust-grid">
                <div><strong>2 Shops</strong><span>Gents &amp; Ladies</span></div>
                <div><strong>Sadar Bazar</strong><span>Chowk Azam, Layyah</span></div>
                <div><strong>WhatsApp Order</strong><span>Ghar baithe order karein</span></div>
              </div>
            </section>

            <section className="section">
              <div className="container">
                <div className="view-head">
                  <p className="section-no">— No. 01</p>
                  <h2>Shop by Category</h2>
                  <p className="section-lead">Apni pasand ka section chunein — Gents ho ya Ladies, har category mein kuch na kuch khaas hai.</p>
                </div>
                <div className="cat-rail" aria-label="Shop by category">
                  {(cats || []).length
                    ? cats.map((c) => (
                        <button key={c.name} className="cat-rail-card" onClick={() => goCategory(c.shop || "shop", c.filter)}>
                          {c.photo_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={c.photo_url} alt={c.alt || c.name} loading="lazy" />
                          ) : (
                            <span className="cat-tile" aria-hidden="true">{c.tile}</span>
                          )}
                          <span className="cat-rail-name">{c.name}</span>
                          <span className="cat-rail-sub">{c.sub || c.note || ""}</span>
                        </button>
                      ))
                    : null}
                </div>
                <div className="swipe-hint" aria-hidden="true">Swipe →</div>

                <div className="view-head" style={{ marginTop: 36 }}>
                  <p className="section-no">— No. 02</p>
                  <h2>Trending Now</h2>
                  <p className="section-lead">Dono shops ke sab se pasandida pieces, ek jagah.</p>
                  <button className="view-more" onClick={() => goShop("All")}>View all →</button>
                </div>
                <div className="product-grid">
                  {trending.map((p, i) => (
                    <ProductCard key={p.slug} product={p} index={i} onSelect={setSelected} onAdd={addToCart} />
                  ))}
                </div>

                <div className="view-head" style={{ marginTop: 36 }}>
                  <p className="section-no">— No. 03</p>
                  <h2>New In</h2>
                  <p className="section-lead">Dono shops mein abhi abhi aaye naye designs.</p>
                  <button className="view-more" onClick={() => goPage("new")}>See all new →</button>
                </div>
                <div className="product-grid">
                  {newIn.slice(0, 4).map((p, i) => (
                    <ProductCard key={p.slug} product={p} index={i} onSelect={setSelected} onAdd={addToCart} />
                  ))}
                </div>

                <div className="view-head" style={{ marginTop: 36 }}>
                  <p className="section-no">— No. 04</p>
                  <h2>Why Sameer</h2>
                </div>
                <ol className="why-list">
                  <li><span className="why-num">01</span><div><h3>Two shops, one address</h3><p>The gents shop and the ladies shop sit side by side in Sadar Bazar, Chowk Azam — one trip covers the whole family.</p></div></li>
                  <li><span className="why-num">02</span><div><h3>His &amp; hers, under one roof</h3><p>Shalwar kameez, waistcoats and casual wear for him; embroidered formals, printed lawn and kurtis for her.</p></div></li>
                  <li><span className="why-num">03</span><div><h3>TikTok par bhi dekhiye</h3><p>Naye styles aur latest arrivals pehle {S.tiktok_handle || TIKTOK_HANDLE} par dekhiye — phir shop par aa kar le jaiye.</p></div></li>
                  <li><span className="why-num">04</span><div><h3>Walk in, or order from home</h3><p>Visit us in Sadar Bazar, or place the whole order on WhatsApp from wherever you are.</p></div></li>
                </ol>

                <div className="view-head" style={{ marginTop: 36 }}>
                  <p className="section-no">— No. 05</p>
                  <h2>Visit Us</h2>
                  <p className="section-lead">Dono shops Sadar Bazar mein side by side hain — khud aa kar dekh lein, ya ghar baithe WhatsApp par order karein.</p>
                  <button className="view-more" onClick={() => goPage("visit")}>Visit page →</button>
                </div>
                <div className="visit-teaser">
                  <div>
                    <h3>Sameer Garments</h3>
                    <p>{S.address || ADDRESS} — Gents &amp; Ladies shops. Call {PHONE_DISPLAY} or order on WhatsApp at {waDisp}.</p>
                  </div>
                  <a className="btn btn-navy btn-sm" href={waGen}>Order on WhatsApp</a>
                </div>
                <footer className="app-footer">
                  <p><strong>Sameer Garments</strong> — Gents &amp; Ladies, Sadar Bazar, Chowk Azam, Layyah.</p>
                  <p>Product photos are style images until the shop supplies its own photos.</p>
                </footer>
              </div>
            </section>
          </div>
        )}

        {/* ---------- GENTS ---------- */}
        {tab === "gents" && (
          <div className="view" key={`gents-${shopFilter}`}>
            <div className="container">
              <Shop
                products={gents}
                initialFilter={shopFilter}
                initialShop="gents"
                onSelect={setSelected}
                onAdd={addToCart}
                filters={shopFilters}
                showShopFilter={false}
                heading="The Gents Edit"
                eyebrow="The Gents Shop"
                lead="Sharp shalwar kameez, tailored waistcoats aur easy casual wear — Gents shop, Sadar Bazar se."
              />
            </div>
          </div>
        )}

        {/* ---------- LADIES ---------- */}
        {tab === "ladies" && (
          <div className="view" key={`ladies-${shopFilter}`}>
            <div className="container">
              <Shop
                products={ladies}
                initialFilter={shopFilter}
                initialShop="ladies"
                onSelect={setSelected}
                onAdd={addToCart}
                filters={shopFilters}
                showShopFilter={false}
                heading="The Ladies Edit"
                eyebrow="The Ladies Shop"
                lead="Embroidered formals, printed lawn aur kurtis — har din ke liye, Ladies shop, Sadar Bazar se."
              />
            </div>
          </div>
        )}

        {/* ---------- SHOP ---------- */}
        {tab === "shop" && (
          <div className="view" key={`shop-${shopFilter}`}>
            <div className="container">
              <Shop
                products={products}
                initialFilter={shopFilter}
                initialShop="all"
                onSelect={setSelected}
                onAdd={addToCart}
                filters={shopFilters}
              />
            </div>
          </div>
        )}

        {/* ---------- NEW IN ---------- */}
        {tab === "new" && (
          <div className="view" key="new">
            <div className="container">
              <Shop
                products={newIn}
                initialFilter="All"
                initialShop="all"
                onSelect={setSelected}
                onAdd={addToCart}
                filters={shopFilters}
                showShopFilter={false}
                heading="New In"
                eyebrow="Just Arrived"
                lead="Fresh pieces, dono shops se — bag mein daalein aur ek saath order karein."
              />
            </div>
          </div>
        )}

        {/* ---------- VISIT US ---------- */}
        {tab === "visit" && (
          <div className="view" key="visit">
            <section className="section section-tight">
              <div className="container">
                <p className="page-eyebrow">— Hum Se Miliye</p>
                <h1 className="page-title">Visit Us</h1>
                <p className="page-lead">Dono shops Sadar Bazar mein side by side hain — khud aaiye, call karein, ya ghar baithe WhatsApp par order karein.</p>
                <div className="visit-grid">
                  <div className="visit-card">
                    <h3>Sameer Garments</h3>
                    <div className="visit-row"><span className="visit-label">Address</span><span>{S.address || ADDRESS} — Gents &amp; Ladies shops.</span></div>
                    {S.hours ? <div className="visit-row"><span className="visit-label">Hours</span><span>{S.hours}</span></div> : null}
                    <div className="visit-row"><span className="visit-label">Call the shop</span><a href={PHONE_TEL}>{PHONE_DISPLAY}</a></div>
                    <div className="visit-row"><span className="visit-label">WhatsApp orders</span><a href={waGen}>{waDisp}</a></div>
                    <div className="visit-row"><span className="visit-label">TikTok</span><a href={TIKTOK} target="_blank" rel="noreferrer">{S.tiktok_handle || TIKTOK_HANDLE}</a></div>
                    <div className="visit-actions">
                      <a className="btn btn-whatsapp" href={waGen}>Order on WhatsApp</a>
                      <a className="btn btn-outline-navy" href={PHONE_TEL}>Call {PHONE_DISPLAY}</a>
                    </div>
                  </div>
                  <div className="visit-card">
                    <h3>Find us</h3>
                    <p style={{ margin: "0 0 12px", fontSize: 15, color: "var(--muted)" }}>
                      Gents aur Ladies — dono shops Sadar Bazar, Chowk Azam, Layyah mein side by side hain.
                    </p>
                    <a
                      className="btn btn-navy"
                      href="https://www.google.com/maps/search/?api=1&query=Sameer+Garments+Sadar+Bazar+Chowk+Azam+Layyah"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Get directions
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ---------- CART ---------- */}
        {tab === "cart" && (
          <div className="view" key="cart">
            <section className="section section-tight">
              <div className="container">
                <p className="page-eyebrow">— Aap Ki Pasand</p>
                <h1 className="page-title">Your Bag</h1>
                <p className="page-lead">Apni pasand ki cheezein chunein, bag mein daalein aur WhatsApp par order bhej dein.</p>
                {cartItems.length === 0 ? (
                  <div className="empty">
                    <h3>Abhi bag khaali hai</h3>
                    <p>Kuch pasand aaye to bag mein daalein — Gents ya Ladies, dono shops se chunein.</p>
                    <div className="empty-actions">
                      <button type="button" className="btn btn-navy" onClick={() => goShop("All")}>Shopping shuru karein</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="cart-list">
                      {cartItems.map((i) => (
                        <article key={i.slug} className="cart-item">
                          {i.photo_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img className="cart-thumb" src={i.photo_url} alt={i.title} />
                          ) : (
                            <span className="cart-thumb cart-thumb-tile" aria-hidden="true">{i.tile}</span>
                          )}
                          <div className="cart-main">
                            <h3>{i.title}</h3>
                            {formatPrice(effectivePrice(i)) ? <p>{formatPrice(effectivePrice(i))}</p> : null}
                          </div>
                          <div className="cart-qty" aria-label={`Quantity for ${i.title}`}>
                            <button type="button" className="qty-btn" onClick={() => setQty(i.slug, i.qty - 1)} aria-label="Decrease quantity">−</button>
                            <span className="qty-num">{i.qty}</span>
                            <button type="button" className="qty-btn" onClick={() => setQty(i.slug, i.qty + 1)} aria-label="Increase quantity">+</button>
                          </div>
                          <div className="cart-line">
                            <strong>{formatPrice((effectivePrice(i) || 0) * i.qty) || "—"}</strong>
                            <button type="button" className="cart-remove" onClick={() => setQty(i.slug, 0)}>Remove</button>
                          </div>
                        </article>
                      ))}
                    </div>
                    {cartTotal > 0 ? (
                      <div className="cart-total">
                        <span>Total</span>
                        <strong>{formatPrice(cartTotal)}</strong>
                      </div>
                    ) : null}
                    <a
                      className="btn btn-whatsapp btn-block"
                      style={{ marginTop: 16 }}
                      href={cartWaLink}
                      onClick={() => logOrderIntent({ title: "Cart order", total: cartTotal })}
                    >
                      {cartTotal > 0 ? `Send Order on WhatsApp — ${formatPrice(cartTotal)}` : "Send Order on WhatsApp"}
                    </a>
                    <button type="button" className="btn btn-outline-navy btn-block" style={{ marginTop: 10 }} onClick={() => goShop("All")}>
                      Continue shopping
                    </button>
                  </>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ---------- Product detail sheet (shared by all pages) ---------- */}
        {selected && (
          <div className="sheet-backdrop" onClick={() => setSelected(null)}>
            <div className="sheet" role="dialog" aria-modal="true" aria-label={selected.title} onClick={(e) => e.stopPropagation()}>
              <button className="sheet-close" onClick={() => setSelected(null)} aria-label="Close product">
                <IconClose />
              </button>
              <div className="sheet-media">
                {selected.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selected.photo_url} alt={selected.alt || selected.title} />
                ) : (
                  <span className="product-tile" aria-hidden="true">{selected.tile}</span>
                )}
                {selected.is_on_sale && selected.sale_price_pkr ? (
                  <span className="badge badge-sale">Sale</span>
                ) : selected.isNew ? (
                  <span className="badge badge-new">New</span>
                ) : null}
              </div>
              <div className="sheet-body">
                <p className="product-cat">{selected.category} · {shopLabel(selected.shop)}</p>
                <h3>{selected.title}</h3>
                <p className="sheet-note">{selected.note}</p>
                {formatPrice(effectivePrice(selected)) ? (
                  <div className="sheet-price-row">
                    <Price product={selected} />
                    <span className="sheet-price-hint">Order on WhatsApp</span>
                  </div>
                ) : null}
                <button
                  type="button"
                  className="btn btn-outline-navy btn-block"
                  onClick={() => addToCart(selected)}
                >
                  {formatPrice(effectivePrice(selected)) ? `Add to Bag — ${formatPrice(effectivePrice(selected))}` : "Add to Bag"}
                </button>
                <a
                  className="btn btn-whatsapp btn-block"
                  href={waLink(selected.ask)}
                  onClick={() => logOrderIntent({ slug: selected.slug, title: selected.title, total: effectivePrice(selected) })}
                >
                  {formatPrice(effectivePrice(selected)) ? `Order on WhatsApp — ${formatPrice(effectivePrice(selected))}` : "Order on WhatsApp"}
                </a>
                {selected.tiktok_url && (
                  <a className="btn btn-outline-navy btn-block" href={selected.tiktok_url} target="_blank" rel="noreferrer">
                    <IconPlay /> Watch on TikTok
                  </a>
                )}
                <p className="sheet-meta">
                  {S.address || ADDRESS} · WhatsApp {waDisp} · Koi account nahi chahiye — seedha WhatsApp par order karein.
                </p>
                {related.length > 0 && (
                  <div className="related">
                    <h4>Aap ko ye bhi pasand aa sakte hain</h4>
                    <div className="related-list">
                      {related.map((r) => (
                        <button key={r.slug} className="related-item" onClick={() => setSelected(r)}>
                          <span className="related-tile" aria-hidden="true">{r.tile}</span>
                          <span className="related-name">{r.title}</span>
                          {formatPrice(effectivePrice(r)) ? <span className="related-price">{formatPrice(effectivePrice(r))}</span> : null}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <TabBar active={tab} onSelect={goPage} cartCount={cartCount} />
      </main>
    </>
  );
}
