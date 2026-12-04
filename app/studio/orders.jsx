// Sameer Studio — Orders and Categories tabs.
// Orders are recorded by the owner because real orders happen on
// WhatsApp, outside the site. A confirmed order is paid or delivered;
// a "WhatsApp tap" (order intent) is listed separately and is NEVER
// counted as a sale. Profit = total − cost, and only where every item
// has a known cost price — otherwise profit shows as unknown, never
// a guessed number.

"use client";

import { useMemo, useState } from "react";
import { getStudioClient } from "../../lib/studio";
import { formatPrice } from "../../lib/products";

const STATUSES = ["new", "paid", "delivered", "cancelled"];

function effectivePrice(p) {
  return p.is_on_sale && p.sale_price_pkr ? Number(p.sale_price_pkr) : Number(p.price_pkr) || 0;
}

export default function OrdersTab({ orders, intents, products, costs, reload }) {
  const sb = getStudioClient();
  const [showForm, setShowForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [items, setItems] = useState([{ slug: products[0]?.slug || "", qty: 1 }]);
  const [status, setStatus] = useState("paid");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  const builtItems = useMemo(
    () =>
      items
        .filter((i) => i.slug)
        .map((i) => {
          const p = products.find((x) => x.slug === i.slug);
          const qty = Math.max(1, Number(i.qty) || 1);
          const price = p ? effectivePrice(p) : 0;
          return {
            slug: i.slug,
            title: p?.title || i.slug,
            qty,
            price_pkr: price || null,
            cost_price_pkr: costs[i.slug] ?? null,
          };
        }),
    [items, products, costs]
  );
  const total = builtItems.reduce((n, i) => n + (Number(i.price_pkr) || 0) * i.qty, 0);
  const costKnown = builtItems.length > 0 && builtItems.every((i) => i.cost_price_pkr !== null && i.cost_price_pkr !== undefined);
  const costTotal = costKnown ? builtItems.reduce((n, i) => n + Number(i.cost_price_pkr) * i.qty, 0) : null;

  const addOrder = async (e) => {
    e.preventDefault();
    if (builtItems.length === 0) return setMsg("Add at least one item.");
    const { error } = await sb.from("sameer_orders").insert({
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      items: builtItems,
      total_pkr: total,
      cost_total_pkr: costTotal,
      status,
      source: "whatsapp",
      note: note.trim(),
    });
    if (error) return setMsg(`Could not save: ${error.message}`);
    setMsg("Order saved.");
    setCustomerName("");
    setCustomerPhone("");
    setItems([{ slug: products[0]?.slug || "", qty: 1 }]);
    setNote("");
    setShowForm(false);
    reload();
  };

  const setOrderStatus = async (o, next) => {
    const { error } = await sb.from("sameer_orders").update({ status: next }).eq("id", o.id);
    if (error) setMsg(`Could not update: ${error.message}`);
    else reload();
  };

  const removeOrder = async (o) => {
    if (!window.confirm(`Delete this order (${formatPrice(o.total_pkr) || "no total"})? This cannot be undone.`)) return;
    const { error } = await sb.from("sameer_orders").delete().eq("id", o.id);
    if (error) setMsg(`Could not delete: ${error.message}`);
    else reload();
  };

  return (
    <div>
      <div className="st-toolbar">
        <p className="st-note" style={{ margin: 0 }}>
          Orders come in on WhatsApp — record them here when the customer confirms, and mark them paid / delivered. Nothing is counted as a sale until you record it.
        </p>
        <button type="button" className="btn btn-black" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Close form" : "+ Record order"}
        </button>
      </div>
      {msg && <p className="st-status">{msg}</p>}
      {showForm && (
        <form className="st-panel st-form" onSubmit={addOrder}>
          <h3>Record a WhatsApp order</h3>
          <div className="st-grid-2">
            <label className="st-field">
              <span>Customer name</span>
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            </label>
            <label className="st-field">
              <span>Customer phone</span>
              <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="03xx-xxxxxxx" />
            </label>
          </div>
          <h4>Items</h4>
          {items.map((it, idx) => (
            <div key={idx} className="st-item-row">
              <select value={it.slug} onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, slug: e.target.value } : x)))}>
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title} — {formatPrice(effectivePrice(p)) || "Price on WhatsApp"}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={it.qty}
                aria-label="Quantity"
                onChange={(e) => setItems((arr) => arr.map((x, i) => (i === idx ? { ...x, qty: e.target.value } : x)))}
              />
              <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setItems((arr) => arr.filter((_, i) => i !== idx))}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setItems((arr) => [...arr, { slug: products[0]?.slug || "", qty: 1 }])}>
            + Add item
          </button>
          <p className="st-note">
            Total: <strong>{formatPrice(total) || "Rs 0"}</strong> · Profit:{" "}
            <strong>{costTotal !== null ? formatPrice(total - costTotal) : "unknown — a cost price is missing"}</strong>
          </p>
          <div className="st-grid-2">
            <label className="st-field">
              <span>Status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="st-field">
              <span>Note</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. paid on JazzCash" />
            </label>
          </div>
          <div className="st-actions">
            <button type="submit" className="btn btn-black">Save order</button>
          </div>
        </form>
      )}

      <div className="st-list">
        {orders.map((o) => (
          <article key={o.id} className="st-row">
            <div className="st-row-main">
              <h3>
                {o.customer_name || "Walk-in customer"} {o.customer_phone ? `· ${o.customer_phone}` : ""}
              </h3>
              <p>
                {(o.items || []).map((i) => `${i.title} x${i.qty}`).join(", ") || "No items"}
              </p>
              <p>
                Total <strong>{formatPrice(o.total_pkr) || "—"}</strong> · Profit{" "}
                <strong>{o.cost_total_pkr !== null && o.cost_total_pkr !== undefined ? formatPrice((o.total_pkr || 0) - o.cost_total_pkr) : "unknown (cost missing)"}</strong> ·{" "}
                {new Date(o.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
              </p>
              {o.note && <p className="st-note">{o.note}</p>}
            </div>
            <div className="st-row-actions">
              <select value={o.status} aria-label="Order status" onChange={(e) => setOrderStatus(o, e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button type="button" className="btn btn-outline-dark btn-sm st-danger" onClick={() => removeOrder(o)}>Delete</button>
            </div>
          </article>
        ))}
        {orders.length === 0 && <p className="st-empty">No orders recorded yet. Record the first WhatsApp order above — the dashboard stays at Rs 0 until then.</p>}
      </div>

      <section className="st-panel" style={{ marginTop: 24 }}>
        <h3>WhatsApp taps — not confirmed sales</h3>
        <p className="st-note">
          Every time a customer taps “Order on WhatsApp” on the site, one tap is recorded here. These are not orders and are never counted in revenue or profit.
        </p>
        {intents.length === 0 ? (
          <p className="st-empty">No taps recorded yet.</p>
        ) : (
          <ol className="st-rank">
            {intents.slice(0, 20).map((i) => (
              <li key={i.id}>
                <span>{i.product_title || i.product_slug || "Cart order"}</span>
                <span>{new Date(i.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short" })}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

export function CategoriesTab({ categories, products, reload }) {
  const sb = getStudioClient();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState(null);
  const [reassign, setReassign] = useState({});

  const usage = useMemo(() => {
    const counts = {};
    for (const p of products) counts[p.category] = (counts[p.category] || 0) + 1;
    return counts;
  }, [products]);

  const addCategory = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const { error } = await sb.from("sameer_categories").insert({
      name: name.trim(),
      note: note.trim(),
      tile: (name.trim().slice(0, 2) || "SG").toUpperCase(),
      sort_order: (categories.length || 0) + 1,
    });
    if (error) setMsg(`Could not add: ${error.message}`);
    else {
      setName("");
      setNote("");
      setMsg("Category added.");
      reload();
    }
  };

  const saveRename = async (c) => {
    const { error } = await sb.from("sameer_categories").update({ name: editing.name.trim(), note: editing.note }).eq("id", c.id);
    if (error) return setMsg(`Could not rename: ${error.message}`);
    // Products store the category name, so rename them too.
    if (editing.name.trim() !== c.name) {
      await sb.from("sameer_products").update({ category: editing.name.trim() }).eq("category", c.name);
    }
    setEditing(null);
    setMsg("Category renamed (products moved with it).");
    reload();
  };

  const deleteCategory = async (c) => {
    const inUse = usage[c.name] || 0;
    if (inUse > 0) {
      const target = reassign[c.id];
      if (!target) return setMsg(`"${c.name}" is used by ${inUse} product${inUse === 1 ? "" : "s"} — pick a category to move them to first.`);
      const { error: mErr } = await sb.from("sameer_products").update({ category: target }).eq("category", c.name);
      if (mErr) return setMsg(`Could not move products: ${mErr.message}`);
    }
    if (!window.confirm(`Delete the category "${c.name}"?`)) return;
    const { error } = await sb.from("sameer_categories").delete().eq("id", c.id);
    if (error) setMsg(`Could not delete: ${error.message}`);
    else {
      setMsg("Category deleted.");
      reload();
    }
  };

  return (
    <div>
      <p className="st-note">Categories drive the Shop filter chips. Renaming a category renames it on the site too. Deleting a category that products use moves those products first — nothing is silently orphaned.</p>
      {msg && <p className="st-status">{msg}</p>}
      <form className="st-panel st-form" onSubmit={addCategory}>
        <h3>Add category</h3>
        <div className="st-grid-2">
          <label className="st-field">
            <span>Name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Hoodies" required />
          </label>
          <label className="st-field">
            <span>Note</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Short description for the category card" />
          </label>
        </div>
        <div className="st-actions">
          <button type="submit" className="btn btn-black">Add category</button>
        </div>
      </form>
      <div className="st-list">
        {categories.map((c) => {
          const inUse = usage[c.name] || 0;
          const isEditing = editing?.id === c.id;
          return (
            <article key={c.id} className="st-row">
              <div className="st-row-main">
                {isEditing ? (
                  <>
                    <input value={editing.name} aria-label="Category name" onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                    <input value={editing.note} aria-label="Category note" onChange={(e) => setEditing({ ...editing, note: e.target.value })} />
                  </>
                ) : (
                  <>
                    <h3>{c.name}</h3>
                    <p>{c.note || "—"}</p>
                  </>
                )}
                <p className="st-note">{inUse} product{inUse === 1 ? "" : "s"} in this category</p>
                {inUse > 0 && !isEditing && (
                  <label className="st-field st-field-inline">
                    <span>Move products to</span>
                    <select value={reassign[c.id] || ""} onChange={(e) => setReassign((r) => ({ ...r, [c.id]: e.target.value }))}>
                      <option value="">Choose…</option>
                      {categories.filter((x) => x.id !== c.id).map((x) => (
                        <option key={x.id} value={x.name}>{x.name}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <div className="st-row-actions">
                {isEditing ? (
                  <>
                    <button type="button" className="btn btn-black btn-sm" onClick={() => saveRename(c)}>Save</button>
                    <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setEditing({ id: c.id, name: c.name, note: c.note || "" })}>Rename</button>
                    <button type="button" className="btn btn-outline-dark btn-sm st-danger" onClick={() => deleteCategory(c)}>Delete</button>
                  </>
                )}
              </div>
            </article>
          );
        })}
        {categories.length === 0 && <p className="st-empty">No categories yet — run the dashboard SQL first, or add one above.</p>}
      </div>
    </div>
  );
}
