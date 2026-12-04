// Sameer Studio — owner-only dashboard at /studio (NOT /admin).
// The old open /admin page is deleted. This panel shows a login screen
// until the owner (saadxj8@gmail.com) signs in with Supabase Auth;
// every write is then checked again by Row Level Security in the
// database, so the login is enforced twice — in the UI and in the DB.
// With zero recorded orders the dashboard honestly shows Rs 0 / 0
// orders. Nothing here invents a sale, a price or a view.

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  OWNER_EMAIL,
  getStudioClient,
  studioConfigured,
  studioConsumeRecovery,
  studioRequestPasswordReset,
  studioSession,
  studioSetupStatus,
  studioSignIn,
  studioSignOut,
  studioUpdatePassword,
} from "../../lib/studio";
import { TIKTOK, WA_DISPLAY, formatPrice } from "../../lib/products";
import ProductsTab, { SaleTab } from "./products";
import OrdersTab, { CategoriesTab } from "./orders";

const TABS = [
  ["dashboard", "Dashboard"],
  ["products", "Products"],
  ["sale", "Sale"],
  ["categories", "Categories"],
  ["orders", "Orders"],
  ["settings", "Settings"],
];

const PERIODS = [
  ["today", "Today"],
  ["7d", "7 days"],
  ["30d", "30 days"],
  ["all", "All time"],
];

function periodStart(period) {
  const now = new Date();
  if (period === "today") return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === "7d") return new Date(now.getTime() - 7 * 86400000);
  if (period === "30d") return new Date(now.getTime() - 30 * 86400000);
  return new Date(0);
}

function Stat({ label, value, sub }) {
  return (
    <div className="st-stat">
      <p className="st-stat-label">{label}</p>
      <p className="st-stat-value">{value}</p>
      {sub && <p className="st-stat-sub">{sub}</p>}
    </div>
  );
}

// Revenue buckets for the sales chart, built only from recorded paid
// orders — never invented. Today = hourly, 7/30 days = daily,
// All time = monthly (last 6 months when there are no orders yet, so
// the chart still has an honest empty axis to fill in later).
function chartBuckets(period, paid) {
  const now = new Date();
  if (period === "today") {
    const buckets = Array.from({ length: 24 }, (_, h) => ({ key: String(h), label: `${h}:00`, value: 0 }));
    for (const o of paid) {
      const d = new Date(o.created_at);
      if (d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
        buckets[d.getHours()].value += Number(o.total_pkr) || 0;
      }
    }
    return { buckets, labels: ["12am", "6am", "12pm", "6pm", "11pm"] };
  }
  if (period === "7d" || period === "30d") {
    const days = period === "7d" ? 7 : 30;
    const buckets = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      buckets.push({ key: d.toDateString(), label: d.toLocaleDateString("en-PK", { day: "numeric", month: "short" }), value: 0 });
    }
    for (const o of paid) {
      const b = buckets.find((x) => x.key === new Date(o.created_at).toDateString());
      if (b) b.value += Number(o.total_pkr) || 0;
    }
    return { buckets, labels: [buckets[0]?.label, buckets[Math.floor(buckets.length / 2)]?.label, buckets[buckets.length - 1]?.label] };
  }
  const earliest = paid.length ? new Date(Math.min(...paid.map((o) => new Date(o.created_at).getTime()))) : null;
  const startM = earliest
    ? new Date(earliest.getFullYear(), earliest.getMonth(), 1)
    : new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const buckets = [];
  let cur = new Date(startM.getFullYear(), startM.getMonth(), 1);
  while (cur <= now && buckets.length < 12) {
    buckets.push({
      key: `${cur.getFullYear()}-${cur.getMonth()}`,
      label: cur.toLocaleDateString("en-PK", { month: "short", year: "2-digit" }),
      value: 0,
    });
    cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
  }
  for (const o of paid) {
    const d = new Date(o.created_at);
    const b = buckets.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (b) b.value += Number(o.total_pkr) || 0;
  }
  return { buckets, labels: [buckets[0]?.label, buckets[buckets.length - 1]?.label] };
}

function SetupNotice({ status }) {
  const missing = Object.entries(status).filter(([, v]) => v === "missing");
  const denied = Object.entries(status).filter(([, v]) => v === "denied");
  if (missing.length === 0 && denied.length === 0) return null;
  const labels = {
    products: "sameer_products table",
    categories: "sameer_categories table",
    orders: "sameer_orders table",
    intents: "sameer_order_intents table",
    settings: "sameer_settings table",
    costs: "sameer_product_costs table",
    photos: "sameer-product-photos storage bucket",
  };
  return (
    <div className="st-notice">
      <h3>Setup still needed</h3>
      <p>
        The dashboard code is live, but the database is not ready yet. Run{" "}
        <code>supabase/sameer_dashboard.sql</code> once in the Supabase dashboard
        (project dzqmpwjarunwjskmjzcm → SQL Editor), then create the owner
        account (Authentication → Add user → {OWNER_EMAIL}, tick “Auto Confirm
        User”) and the storage bucket if the SQL could not create it.
      </p>
      <ul>
        {missing.map(([k]) => (
          <li key={k}>Missing: {labels[k] || k}</li>
        ))}
        {denied.map(([k]) => (
          <li key={k}>No access: {labels[k] || k} — check the RLS policies in sameer_dashboard.sql</li>
        ))}
      </ul>
      <p className="st-note">Until then the public site keeps working on its bundled catalogue, and the numbers below stay at zero.</p>
    </div>
  );
}

function DashboardTab({ products, orders, intents, setup, settings, costs, setTab, reload }) {
  const [period, setPeriod] = useState("30d");
  const [confirmingPrices, setConfirmingPrices] = useState(false);
  const start = periodStart(period);
  const confirmed = useMemo(
    () =>
      orders.filter(
        (o) => o.status !== "cancelled" && o.source !== "intent" && new Date(o.created_at) >= start
      ),
    [orders, start]
  );
  const paid = useMemo(() => confirmed.filter((o) => o.status === "paid" || o.status === "delivered"), [confirmed]);
  const revenue = paid.reduce((n, o) => n + (Number(o.total_pkr) || 0), 0);
  const knownCost = paid.filter((o) => o.cost_total_pkr !== null && o.cost_total_pkr !== undefined);
  const profit = knownCost.reduce((n, o) => n + (Number(o.total_pkr) || 0) - (Number(o.cost_total_pkr) || 0), 0);
  const unknownCostCount = paid.length - knownCost.length;
  const avgOrder = paid.length ? Math.round(revenue / paid.length) : 0;
  const taps = useMemo(() => intents.filter((i) => new Date(i.created_at) >= start), [intents, start]);

  const topProducts = useMemo(() => {
    const bySlug = {};
    for (const o of paid) {
      for (const it of o.items || []) {
        const key = it.slug || it.title;
        bySlug[key] = bySlug[key] || { title: it.title, qty: 0, revenue: 0 };
        bySlug[key].qty += Number(it.qty) || 0;
        bySlug[key].revenue += (Number(it.price_pkr) || 0) * (Number(it.qty) || 0);
      }
    }
    return Object.values(bySlug).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [paid]);

  const newIn = useMemo(
    () => [...products].filter((p) => p.isNew).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).slice(0, 5),
    [products]
  );

  // Sales chart data — paid orders only, bucketed for the period.
  const periodLabel = (PERIODS.find(([id]) => id === period) || ["", ""])[1];
  const chart = useMemo(() => chartBuckets(period, paid), [period, paid]);
  const chartMax = Math.max(...chart.buckets.map((b) => b.value), 0);

  // Recent activity — newest first, capped at 5 each.
  const recentOrders = useMemo(() => [...orders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5), [orders]);
  const recentTaps = useMemo(() => [...intents].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5), [intents]);

  // Getting-started checklist, computed from real data only. An item
  // clears itself when the underlying data is actually fixed — except
  // the sample prices, which no code can tell apart from real prices,
  // so the owner marks those confirmed by hand (saved in sameer_settings).
  const missingCost = products.filter((p) => costs[p.slug] === null || costs[p.slug] === undefined || costs[p.slug] === "");
  const missingPhoto = products.filter((p) => !p.photo_url);
  const missingDetails = [
    ["wa_number", "WhatsApp number"],
    ["address", "address"],
    ["hours", "hours"],
  ].filter(([k]) => !settings[k]);
  const pricesConfirmed = settings.prices_confirmed === "1";
  const checklist = [
    {
      id: "prices",
      done: pricesConfirmed,
      text: "Add prices only when the shop confirms them — every product currently shows Price on WhatsApp, and no price is shown until you add one in Products.",
      tab: "products",
      action: "Go to Products",
    },
    {
      id: "costs",
      done: products.length > 0 && missingCost.length === 0,
      text:
        missingCost.length > 0
          ? `Add cost prices — ${missingCost.length} product${missingCost.length === 1 ? "" : "s"} have no cost price, so profit is unknown for their orders.`
          : "Add cost prices for every product.",
      tab: "products",
      action: "Go to Products",
    },
    {
      id: "photos",
      done: products.length > 0 && missingPhoto.length === 0,
      text:
        missingPhoto.length > 0
          ? `Add product photos — ${missingPhoto.length} product${missingPhoto.length === 1 ? "" : "s"} have no photo yet.`
          : "Add a photo for every product.",
      tab: "products",
      action: "Go to Products",
    },
    {
      id: "details",
      done: missingDetails.length === 0,
      text:
        missingDetails.length > 0
          ? `Fill in the shop details — ${missingDetails.map(([, label]) => label).join(", ")} still missing in Settings.`
          : "Fill in the shop details (WhatsApp, address, hours).",
      tab: "settings",
      action: "Go to Settings",
    },
    {
      id: "first-order",
      done: orders.length > 0,
      text: "Record your first order — nothing counts as a sale until a WhatsApp order is recorded.",
      tab: "orders",
      action: "Go to Orders",
    },
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  const markPricesConfirmed = async () => {
    setConfirmingPrices(true);
    const sb = getStudioClient();
    const { error } = await sb.from("sameer_settings").upsert({ key: "prices_confirmed", value: "1" }, { onConflict: "key" });
    setConfirmingPrices(false);
    if (!error) reload();
  };

  const shortDate = (d) => new Date(d).toLocaleDateString("en-PK", { day: "numeric", month: "short" });

  return (
    <div>
      <SetupNotice status={setup} />
      <div className="st-periods" role="group" aria-label="Period">
        {PERIODS.map(([id, label]) => (
          <button key={id} type="button" className={period === id ? "st-period-active" : ""} onClick={() => setPeriod(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="st-hero">
        <p className="st-hero-label">Revenue · {periodLabel}</p>
        <p className="st-hero-value">{formatPrice(revenue) || "Rs 0"}</p>
        <p className="st-hero-sub">
          {paid.length} paid / delivered order{paid.length === 1 ? "" : "s"}
          {unknownCostCount > 0 ? ` · profit unknown for ${unknownCostCount} (no cost price)` : ""}
        </p>
      </div>
      <div className="st-stats st-stats-small">
        <Stat
          label="Profit"
          value={unknownCostCount === 0 ? formatPrice(profit) || "Rs 0" : `${formatPrice(profit) || "Rs 0"}*`}
          sub={unknownCostCount > 0 ? `*profit unknown for ${unknownCostCount} order${unknownCostCount === 1 ? "" : "s"} (no cost price)` : "Sale price minus cost price"}
        />
        <Stat label="Orders" value={String(confirmed.length)} sub={`${orders.filter((o) => o.status === "new").length} new · ${orders.filter((o) => o.status === "cancelled").length} cancelled`} />
        <Stat label="Avg order" value={formatPrice(avgOrder) || "Rs 0"} sub="Paid / delivered only" />
        <Stat label="WhatsApp taps" value={String(taps.length)} sub="Customers who tapped Order — not confirmed sales" />
      </div>

      <div className="st-quick" aria-label="Quick actions">
        <button type="button" onClick={() => setTab("products")}>+ Add product</button>
        <button type="button" onClick={() => setTab("orders")}>Record order</button>
        <button type="button" onClick={() => setTab("sale")}>Put on sale</button>
        <a href="/" target="_blank" rel="noreferrer">View site ↗</a>
      </div>

      <section className="st-panel">
        <h3>Sales · {periodLabel}</h3>
        <p className="st-note">Revenue from paid / delivered orders only — nothing here is estimated.</p>
        <div className="st-chart" role="img" aria-label={paid.length === 0 ? "No sales in this period" : `Revenue ${periodLabel}: ${formatPrice(revenue) || "Rs 0"}`}>
          {chart.buckets.map((b) => (
            <div
              key={b.key}
              className={b.value > 0 ? "st-bar" : "st-bar st-bar-zero"}
              style={{ height: `${chartMax > 0 ? Math.max(4, Math.round((b.value / chartMax) * 100)) : 2}%` }}
              title={`${b.label}: ${formatPrice(b.value) || "Rs 0"}`}
            />
          ))}
        </div>
        <div className="st-chart-labels">
          {chart.labels.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>
        {paid.length === 0 && <p className="st-empty">No sales in this period yet — record your first WhatsApp order in the Orders tab and the chart fills in.</p>}
      </section>

      <section className="st-panel">
        <h3>Recent activity</h3>
        <h4>Latest orders</h4>
        {recentOrders.length === 0 ? (
          <p className="st-empty">No orders yet.</p>
        ) : (
          <div>
            {recentOrders.map((o) => (
              <button key={o.id} type="button" className="st-act-row" onClick={() => setTab("orders")}>
                <span>
                  <strong>{o.customer_name || "Walk-in customer"}</strong>
                  <span className="st-act-sub">
                    {(o.items || []).length} item{(o.items || []).length === 1 ? "" : "s"} · {o.status} · {shortDate(o.created_at)}
                  </span>
                </span>
                <span className="st-act-right">{formatPrice(o.total_pkr) || "Rs 0"}</span>
              </button>
            ))}
          </div>
        )}
        <h4>Latest WhatsApp taps</h4>
        {recentTaps.length === 0 ? (
          <p className="st-empty">No WhatsApp taps yet — taps are not confirmed sales.</p>
        ) : (
          <div>
            {recentTaps.map((i) => (
              <button key={i.id} type="button" className="st-act-row" onClick={() => setTab("orders")}>
                <span>
                  <strong>{i.product_title || i.product_slug || "Cart order"}</strong>
                  <span className="st-act-sub">Tapped Order on WhatsApp · {shortDate(i.created_at)}</span>
                </span>
                <span className="st-act-right">Tap</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="st-panel">
        <h3>Getting started · {doneCount} of {checklist.length} done</h3>
        {doneCount === checklist.length ? (
          <p className="st-empty">All set — prices confirmed, costs and photos in place, shop details filled, first order recorded.</p>
        ) : (
          <div>
            {checklist.map((c) => (
              <div key={c.id} className={c.done ? "st-check-item st-check-done" : "st-check-item"}>
                <span className="st-check-mark" aria-hidden="true">{c.done ? "✓" : "○"}</span>
                <span className="st-check-text">{c.text}</span>
                {!c.done && c.id === "prices" && (
                  <button type="button" className="btn btn-black btn-sm" disabled={confirmingPrices} onClick={markPricesConfirmed}>
                    {confirmingPrices ? "Saving…" : "Mark confirmed"}
                  </button>
                )}
                {!c.done && c.id !== "prices" && (
                  <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setTab(c.tab)}>
                    {c.action}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="st-panels">
        <section className="st-panel">
          <h3>Top products</h3>
          {topProducts.length === 0 ? (
            <p className="st-empty">No confirmed orders yet — top products will appear here once orders are recorded.</p>
          ) : (
            <ol className="st-rank">
              {topProducts.map((p) => (
                <li key={p.title}>
                  <span>{p.title}</span>
                  <span>
                    {p.qty} sold · {formatPrice(p.revenue)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className="st-panel">
          <h3>New in</h3>
          <p className="st-note">Products marked “New in” on the site — set the flag in Products.</p>
          {newIn.length === 0 ? (
            <p className="st-empty">Nothing marked New in yet.</p>
          ) : (
            <ol className="st-rank">
              {newIn.map((p) => (
                <li key={p.slug}>
                  <span>{p.title}</span>
                  <span>{p.category}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

const SETTING_FIELDS = [
  ["wa_number", "WhatsApp number (with country code, e.g. 923147876224)", "text"],
  ["wa_display", "WhatsApp number shown on the site (e.g. 0314-7876224)", "text"],
  ["address", "Shop address", "text"],
  ["hours", "Opening hours (leave blank if not set)", "text"],
  ["hero_eyebrow", "Hero eyebrow line", "text"],
  ["hero_title_1", "Hero title — line 1", "text"],
  ["hero_title_2", "Hero title — line 2", "text"],
  ["hero_sub", "Hero subtitle", "text"],
  ["tiktok_handle", "TikTok handle", "text"],
  ["announcement", "Announcement bar (blank = hidden)", "text"],
];

function SettingsTab({ settings, reload }) {
  const sb = getStudioClient();
  const [vals, setVals] = useState(settings);
  const [status, setStatus] = useState("");
  useEffect(() => setVals(settings), [settings]);
  const save = async () => {
    setStatus("Saving…");
    const rows = Object.entries(vals).map(([key, value]) => ({ key, value: value ?? "" }));
    const { error } = await sb.from("sameer_settings").upsert(rows, { onConflict: "key" });
    if (error) setStatus(`Could not save: ${error.message}`);
    else {
      setStatus("Saved — the public site shows the new text within about a minute.");
      reload();
    }
  };
  return (
    <div className="st-panel">
      <h3>Site content</h3>
      <p className="st-note">These words appear on the public site. Save once and the site updates within about a minute — no rebuild.</p>
      {SETTING_FIELDS.map(([key, label]) => (
        <label key={key} className="st-field">
          <span>{label}</span>
          <input value={vals[key] || ""} onChange={(e) => setVals((v) => ({ ...v, [key]: e.target.value }))} />
        </label>
      ))}
      <div className="st-actions">
        <button type="button" className="btn btn-black" onClick={save}>Save settings</button>
        {status && <span className="st-status">{status}</span>}
      </div>
    </div>
  );
}

export default function StudioPage() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  // Password recovery: Supabase reset links land on /studio with a
  // recovery token in the URL hash (#access_token=...&type=recovery).
  // recoveryMode "ready" shows the set-new-password form instead of
  // the login/dashboard; recoveryError holds an expired/invalid token.
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryError, setRecoveryError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotBusy, setForgotBusy] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [setup, setSetup] = useState({});
  const [products, setProducts] = useState([]);
  const [costs, setCosts] = useState({});
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [intents, setIntents] = useState([]);
  const [settings, setSettings] = useState({});
  const [loadError, setLoadError] = useState("");

  const reload = useCallback(async () => {
    const sb = getStudioClient();
    if (!sb) return;
    setSetup(await studioSetupStatus());
    const [pRes, cRes, catRes, oRes, iRes, sRes] = await Promise.all([
      sb.from("sameer_products").select("*").neq("kind", "category").order("sort_order", { ascending: true }),
      sb.from("sameer_product_costs").select("*"),
      sb.from("sameer_categories").select("*").order("sort_order", { ascending: true }),
      sb.from("sameer_orders").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("sameer_order_intents").select("*").order("created_at", { ascending: false }).limit(50),
      sb.from("sameer_settings").select("*"),
    ]);
    if (pRes.error) setLoadError(pRes.error.message);
    else {
      setLoadError("");
      setProducts(pRes.data || []);
    }
    const costMap = {};
    for (const c of cRes.data || []) costMap[c.product_slug] = c.cost_price_pkr;
    setCosts(costMap);
    setCategories(catRes.data || []);
    setOrders(oRes.data || []);
    setIntents(iRes.data || []);
    const sMap = {};
    for (const s of sRes.data || []) sMap[s.key] = s.value;
    setSettings(sMap);
  }, []);

  useEffect(() => {
    let alive = true;
    // First catch a password-recovery token in the URL, if this visit
    // came from a reset email. Only then check the normal session.
    studioConsumeRecovery().then((rec) => {
      if (!alive) return;
      if (rec.recovery) setRecoveryMode(true);
      if (rec.error) {
        setRecoveryError(rec.error);
        setRecoveryMode(true);
      }
    });
    studioSession().then((u) => {
      if (!alive) return;
      setUser(u);
      setAuthLoading(false);
      if (u) reload();
    });
    const sb = getStudioClient();
    const { data: sub } = sb
      ? sb.auth.onAuthStateChange((_e, session) => {
          const u = session?.user?.email?.toLowerCase() === OWNER_EMAIL ? session.user : null;
          setUser(u);
          if (u) reload();
        })
      : { data: null };
    return () => {
      alive = false;
      sub?.subscription?.unsubscribe();
    };
  }, [reload]);

  const signIn = async (e) => {
    e.preventDefault();
    setAuthError("");
    const { error } = await studioSignIn(email, password);
    if (error) setAuthError(error);
    else setPassword("");
  };

  const requestReset = async () => {
    setForgotBusy(true);
    setAuthError("");
    const { error } = await studioRequestPasswordReset();
    setForgotBusy(false);
    if (error) setAuthError(error);
    else setForgotSent(true);
  };

  const saveNewPassword = async (e) => {
    e.preventDefault();
    setRecoveryStatus("");
    if (newPassword.length < 6) {
      setRecoveryStatus("Use at least 6 characters for the new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setRecoveryStatus("The two passwords do not match.");
      return;
    }
    setRecoveryStatus("Saving…");
    const { error } = await studioUpdatePassword(newPassword);
    if (error) {
      setRecoveryStatus(`Could not set the new password: ${error}`);
      return;
    }
    // Password set — enter the dashboard with the fresh session.
    setNewPassword("");
    setConfirmPassword("");
    setRecoveryMode(false);
    setRecoveryError("");
    const u = await studioSession();
    setUser(u);
    if (u) reload();
  };

  if (authLoading) {
    return (
      <main className="st-login-wrap">
        <p>Loading studio…</p>
      </main>
    );
  }

  if (!studioConfigured) {
    return (
      <main className="st-login-wrap">
        <div className="st-login">
          <h1>Sameer Studio</h1>
          <p>Supabase is not configured on this site (missing env vars). Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel → Project Settings → Environment Variables, then redeploy.</p>
        </div>
      </main>
    );
  }

  if (recoveryMode) {
    return (
      <main className="st-login-wrap">
        <form className="st-login" onSubmit={saveNewPassword}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="st-login-logo">Sameer <em>Garments</em></div>
          <h1>Set a new password</h1>
          <p className="st-note">For the owner account {OWNER_EMAIL}. After saving, you go straight into the studio.</p>
          {recoveryError ? (
            <>
              <p className="st-error">{recoveryError}</p>
              <button
                type="button"
                className="btn btn-black btn-block"
                disabled={forgotBusy}
                onClick={async () => {
                  setForgotBusy(true);
                  const { error } = await studioRequestPasswordReset();
                  setForgotBusy(false);
                  if (error) setRecoveryError(error);
                  else {
                    setRecoveryError("");
                    setForgotSent(true);
                  }
                }}
              >
                {forgotBusy ? "Sending…" : "Send a new reset link"}
              </button>
              {forgotSent && <p className="st-note">Check your email — the new link is valid for 60 minutes.</p>}
            </>
          ) : (
            <>
              <label className="st-field">
                <span>New password</span>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" required />
              </label>
              <label className="st-field">
                <span>Confirm new password</span>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required />
              </label>
              {recoveryStatus && <p className={recoveryStatus === "Saving…" ? "st-note" : "st-error"}>{recoveryStatus}</p>}
              <button type="submit" className="btn btn-black btn-block">Save new password</button>
            </>
          )}
        </form>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="st-login-wrap">
        <form className="st-login" onSubmit={signIn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="st-login-logo">Sameer <em>Garments</em></div>
          <h1>Sameer Studio</h1>
          <p className="st-note">Owner only. Sign in to manage products, sales, orders and the site.</p>
          <label className="st-field">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
          </label>
          <label className="st-field">
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </label>
          {authError && <p className="st-error">{authError}</p>}
          <button type="submit" className="btn btn-black btn-block">Sign in</button>
          <p className="st-note">
            <button type="button" className="st-link" disabled={forgotBusy} onClick={requestReset}>
              {forgotBusy ? "Sending…" : "Forgot password?"}
            </button>
            {forgotSent && <span> Check your email — the reset link is valid for 60 minutes.</span>}
          </p>
          <p className="st-note">
            No account yet? Create it in Supabase → Authentication → Add user → {OWNER_EMAIL} (tick “Auto Confirm User”). The public site is unaffected — this login only opens the studio.
          </p>
        </form>
      </main>
    );
  }

  return (
    <main className="st-shell">
      <header className="st-topbar">
        <div className="st-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img  alt="" />
          <div>
            <strong>Sameer Studio</strong>
            <span>Sameer Garments · Gents &amp; Ladies</span>
          </div>
        </div>
        <div className="st-user">
          <span>{user.email}</span>
          <a className="st-link" href="/" target="_blank" rel="noreferrer">View site ↗</a>
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={async () => {
              await studioSignOut();
              setUser(null);
            }}
          >
            Sign out
          </button>
        </div>
      </header>
      <nav className="st-tabs" aria-label="Studio sections">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" className={tab === id ? "st-tab-active" : ""} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="st-content">
        {loadError && (
          <div className="st-notice">
            <h3>Could not load products</h3>
            <p>{loadError}</p>
            <p className="st-note">If the table does not exist yet, run supabase/sameer_dashboard.sql in the Supabase SQL Editor.</p>
          </div>
        )}
        {tab === "dashboard" && <DashboardTab products={products} orders={orders} intents={intents} setup={setup} settings={settings} costs={costs} setTab={setTab} reload={reload} />}
        {tab === "products" && <ProductsTab products={products} costs={costs} categories={categories} reload={reload} />}
        {tab === "sale" && <SaleTab products={products} reload={reload} />}
        {tab === "categories" && <CategoriesTab categories={categories} products={products} reload={reload} />}
        {tab === "orders" && <OrdersTab orders={orders} intents={intents} products={products} costs={costs} reload={reload} />}
        {tab === "settings" && <SettingsTab settings={settings} reload={reload} />}
      </div>
      <footer className="st-foot">
        <span>
          WhatsApp {WA_DISPLAY} · TikTok <a href={TIKTOK} target="_blank" rel="noreferrer">@sameer.garments1</a>
        </span>
        <span>Cost prices and profit are visible only here — never on the public site.</span>
      </footer>
    </main>
  );
}
