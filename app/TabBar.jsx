"use client";

// The app's main navigation: a fixed glass tab bar with 7 tabs —
// Home, Gents, Ladies, Shop, New In, Visit Us, Cart. Each tab opens
// its own hash-routed page (see AppShell), so the browser Back button
// works between pages. Labels are shown (9.5px) and the bar is a
// 7-column grid sized to fit a 360px phone with no sideways swipe —
// every tab, including Visit Us and Cart, is visible at once.
function IconHome() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </svg>
  );
}
function IconShirt() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z" />
    </svg>
  );
}
function IconDress() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 7 6l2 3-3 11a1 1 0 0 0 1 1.2h10a1 1 0 0 0 1-1.2L15 9l2-3-5-3Z" />
      <path d="M9 21v-6h6v6" />
    </svg>
  );
}
function IconBag() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z" />
      <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
    </svg>
  );
}
function IconSparkle() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v3m0 12v3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M3 12h3m12 0h3M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1" />
      <path d="M12 8.5 13.5 12 17 13.5 13.5 15 12 18.5 10.5 15 7 13.5 10.5 12 12 8.5Z" />
    </svg>
  );
}
function IconPin() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}
function IconCart() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="17" cy="20" r="1.4" />
      <path d="M3 3h2l2.6 12.4a1.5 1.5 0 0 0 1.5 1.1h7.9a1.5 1.5 0 0 0 1.5-1.2L20.5 7H6" />
    </svg>
  );
}

const TABS = [
  { id: "home", label: "Home", Icon: IconHome },
  { id: "gents", label: "Gents", Icon: IconShirt },
  { id: "ladies", label: "Ladies", Icon: IconDress },
  { id: "shop", label: "Shop", Icon: IconBag },
  { id: "new", label: "New In", Icon: IconSparkle },
  { id: "visit", label: "Visit Us", Icon: IconPin },
  { id: "cart", label: "Cart", Icon: IconCart },
];

export default function TabBar({ active, onSelect, cartCount = 0 }) {
  return (
    <nav className="tabbar" aria-label="Store navigation">
      {TABS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`tab${active === id ? " tab-active" : ""}`}
          onClick={() => onSelect(id)}
          aria-label={label}
          aria-current={active === id ? "page" : undefined}
        >
          <span className="tab-icon">
            <Icon />
            {id === "cart" && cartCount > 0 && <span className="tab-cart-badge">{cartCount}</span>}
          </span>
          <span className="tab-label">{label}</span>
          <span className="tab-dot" aria-hidden="true" />
        </button>
      ))}
    </nav>
  );
}
