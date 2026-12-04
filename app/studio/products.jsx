// Sameer Studio — Products and Sale tabs.
// Products: full CRUD. Cost price is stored in the separate
// sameer_product_costs table (owner-only, never public). Sale price +
// is_on_sale drive the SALE badge and crossed-out price on the public
// site automatically. The verified TikTok sale (8500 → 3500, no
// product named) is never attached to a product here either.

"use client";

import { useEffect, useMemo, useState } from "react";
import { getStudioClient, slugify, uploadProductPhoto } from "../../lib/studio";
import { formatPrice } from "../../lib/products";

function emptyForm(categories) {
  return {
    id: null,
    slug: "",
    title: "",
    kind: "gents",
    category: categories[0]?.name || "Shalwar Kameez",
    note: "",
    views: "",
    tiktok_url: "",
    ask: "",
    price_pkr: "",
    cost_price_pkr: "",
    sale_price_pkr: "",
    is_on_sale: false,
    is_new: false,
    photo_url: "",
    active: true,
    sort_order: 10,
  };
}

function ProductForm({ initial, categories, onClose, reload }) {
  const sb = getStudioClient();
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const numOrNull = (v) => {
    if (v === "" || v === null || v === undefined) return null;
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setStatus("A title is needed.");
    setSaving(true);
    setStatus("Saving…");
    const slug = form.slug || slugify(form.title);
    let photoUrl = form.photo_url || null;
    if (file) {
      const up = await uploadProductPhoto(slug, file);
      if (up.error) {
        setSaving(false);
        return setStatus(
          `Photo upload failed: ${up.error}. The product was NOT saved yet — create the sameer-product-photos bucket (see Setup on the Dashboard) or paste a photo URL instead.`
        );
      }
      photoUrl = up.url;
    }
    const row = {
      slug,
      title: form.title.trim(),
      kind: form.kind,
      category: form.category || null,
      note: form.note || "",
      views: form.views || "",
      tiktok_url: form.tiktok_url || null,
      ask: form.ask || `Salam Sameer Garments, I want the ${form.title.trim()}. What is the price?`,
      price_pkr: numOrNull(form.price_pkr),
      sale_price_pkr: numOrNull(form.sale_price_pkr),
      is_on_sale: Boolean(form.is_on_sale),
      is_new: Boolean(form.is_new),
      photo_url: photoUrl,
      active: Boolean(form.active),
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };
    const { error } = form.id
      ? await sb.from("sameer_products").update(row).eq("id", form.id)
      : await sb.from("sameer_products").insert({ ...row, tile: (form.title.trim().slice(0, 2) || "SG").toUpperCase() });
    if (error) {
      setSaving(false);
      return setStatus(`Could not save: ${error.message}`);
    }
    const cost = numOrNull(form.cost_price_pkr);
    if (cost) {
      const { error: cErr } = await sb
        .from("sameer_product_costs")
        .upsert({ product_slug: slug, cost_price_pkr: cost, updated_at: new Date().toISOString() }, { onConflict: "product_slug" });
      if (cErr) {
        setSaving(false);
        return setStatus(`Product saved, but the cost price could not be saved: ${cErr.message}`);
      }
    } else if (form.id) {
      await sb.from("sameer_product_costs").delete().eq("product_slug", slug);
    }
    setSaving(false);
    setStatus("Saved.");
    reload();
    onClose();
  };

  return (
    <form className="st-panel st-form" onSubmit={save}>
      <h3>{form.id ? `Edit — ${form.title}` : "Add product"}</h3>
      <div className="st-grid-2">
        <label className="st-field">
          <span>Title *</span>
          <input value={form.title} onChange={(e) => set({ title: e.target.value, slug: form.id ? form.slug : slugify(e.target.value) })} required />
        </label>
        <label className="st-field">
          <span>Slug (web address name)</span>
          <input value={form.slug} onChange={(e) => set({ slug: slugify(e.target.value) })} disabled={Boolean(form.id)} />
        </label>
        <label className="st-field">
          <span>Category</span>
          <select value={form.category} onChange={(e) => set({ category: e.target.value })}>
            {categories.map((c) => (
              <option key={c.id || c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="st-field">
          <span>Type</span>
          <select value={form.kind} onChange={(e) => set({ kind: e.target.value })}>
            <option value="gents">Gents shop</option>
            <option value="ladies">Ladies shop</option>
          </select>
        </label>
        <label className="st-field">
          <span>Price (Rs) — blank = no price shown</span>
          <input type="number" min="1" value={form.price_pkr} onChange={(e) => set({ price_pkr: e.target.value })} placeholder="e.g. 2999" />
        </label>
        <label className="st-field">
          <span>Cost price (Rs) — private, dashboard only</span>
          <input type="number" min="1" value={form.cost_price_pkr} onChange={(e) => set({ cost_price_pkr: e.target.value })} placeholder="What the shop paid" />
        </label>
        <label className="st-field">
          <span>Sale price (Rs)</span>
          <input type="number" min="1" value={form.sale_price_pkr} onChange={(e) => set({ sale_price_pkr: e.target.value })} placeholder="e.g. 1999" />
        </label>
        <label className="st-field">
          <span>TikTok views (e.g. 29.2K views — only if verified)</span>
          <input value={form.views} onChange={(e) => set({ views: e.target.value })} placeholder="Leave blank if unknown" />
        </label>
      </div>
      <label className="st-field">
        <span>Note / description</span>
        <input value={form.note} onChange={(e) => set({ note: e.target.value })} />
      </label>
      <label className="st-field">
        <span>TikTok video URL</span>
        <input value={form.tiktok_url} onChange={(e) => set({ tiktok_url: e.target.value })} placeholder="https://www.tiktok.com/@sameer.garments1/video/…" />
      </label>
      <label className="st-field">
        <span>Photo — upload a new one</span>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <label className="st-field">
        <span>…or photo URL (used when no file is uploaded)</span>
        <input value={form.photo_url} onChange={(e) => set({ photo_url: e.target.value })} placeholder="/products/slug.jpg or https://…" />
      </label>
      <div className="st-checks">
        <label>
          <input type="checkbox" checked={form.is_on_sale} onChange={(e) => set({ is_on_sale: e.target.checked })} /> On sale
        </label>
        <label>
          <input type="checkbox" checked={form.is_new} onChange={(e) => set({ is_new: e.target.checked })} /> New in
        </label>
        <label>
          <input type="checkbox" checked={form.active} onChange={(e) => set({ active: e.target.checked })} /> Visible on the site
        </label>
        <label className="st-field st-field-inline">
          <span>Sort order</span>
          <input type="number" value={form.sort_order} onChange={(e) => set({ sort_order: e.target.value })} />
        </label>
      </div>
      {status && <p className="st-status">{status}</p>}
      <div className="st-actions">
        <button type="submit" className="btn btn-black" disabled={saving}>{saving ? "Saving…" : "Save product"}</button>
        <button type="button" className="btn btn-outline-dark" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

export default function ProductsTab({ products, costs, categories, reload }) {
  const sb = getStudioClient();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [status, setStatus] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => `${p.title} ${p.category} ${p.note}`.toLowerCase().includes(q));
  }, [products, query]);

  const toggleActive = async (p) => {
    const { error } = await sb.from("sameer_products").update({ active: !p.active, updated_at: new Date().toISOString() }).eq("id", p.id);
    if (error) setStatus(`Could not update: ${error.message}`);
    else reload();
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone. Past orders keep their own copy of the item.`)) return;
    const { error } = await sb.from("sameer_products").delete().eq("id", p.id);
    if (error) setStatus(`Could not delete: ${error.message}`);
    else {
      await sb.from("sameer_product_costs").delete().eq("product_slug", p.slug);
      reload();
    }
  };

  const startEdit = (p) => {
    setAdding(false);
    setEditing({
      id: p.id,
      slug: p.slug,
      title: p.title,
      kind: p.kind,
      category: p.category || categories[0]?.name || "Shalwar Kameez",
      note: p.note || "",
      views: p.views || "",
      tiktok_url: p.tiktok_url || "",
      ask: p.ask || "",
      price_pkr: p.price_pkr ?? "",
      cost_price_pkr: costs[p.slug] ?? "",
      sale_price_pkr: p.sale_price_pkr ?? "",
      is_on_sale: Boolean(p.is_on_sale),
      is_new: Boolean(p.is_new),
      photo_url: p.photo_url || "",
      active: p.active,
      sort_order: p.sort_order ?? 0,
    });
  };

  return (
    <div>
      <div className="st-toolbar">
        <input className="st-search" placeholder="Search products…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
        <button type="button" className="btn btn-black" onClick={() => { setEditing(null); setAdding(true); }}>+ Add product</button>
      </div>
      {status && <p className="st-error">{status}</p>}
      {(adding || editing) && (
        <ProductForm
          initial={adding ? emptyForm(categories) : editing}
          categories={categories}
          onClose={() => { setAdding(false); setEditing(null); }}
          reload={reload}
        />
      )}
      <p className="st-note">{visible.length} product{visible.length === 1 ? "" : "s"} · no price is shown until the shop confirms one · cost prices are private to this panel.</p>
      <div className="st-list">
        {visible.map((p) => (
          <article key={p.id} className="st-row">
            {p.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="st-thumb" src={p.photo_url} alt="" />
            ) : (
              <span className="st-thumb st-thumb-tile">{(p.title || "SG").slice(0, 2).toUpperCase()}</span>
            )}
            <div className="st-row-main">
              <h3>{p.title}</h3>
              <p>
                {p.category || "—"} · {formatPrice(p.price_pkr) || "No price yet"}
                {p.is_on_sale && p.sale_price_pkr ? ` · SALE ${formatPrice(p.sale_price_pkr)}` : ""}
                {costs[p.slug] ? ` · cost ${formatPrice(costs[p.slug])}` : " · cost not set"}
              </p>
              <p className="st-note">{p.is_on_sale ? "On sale" : "Not on sale"} · {p.active ? "Visible" : "Hidden"} · order {p.sort_order}</p>
            </div>
            <div className="st-row-actions">
              <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => startEdit(p)}>Edit</button>
              <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => toggleActive(p)}>{p.active ? "Hide" : "Show"}</button>
              <button type="button" className="btn btn-outline-dark btn-sm st-danger" onClick={() => remove(p)}>Delete</button>
            </div>
          </article>
        ))}
        {visible.length === 0 && <p className="st-empty">No products match. Add one above, or run the dashboard SQL first if the table is missing.</p>}
      </div>
    </div>
  );
}

export function SaleTab({ products, reload }) {
  const sb = getStudioClient();
  const [edits, setEdits] = useState({});
  const [status, setStatus] = useState("");
  useEffect(() => {
    const e = {};
    for (const p of products) e[p.slug] = { sale_price: p.sale_price_pkr ?? "", is_on_sale: Boolean(p.is_on_sale) };
    setEdits(e);
  }, [products]);

  const saveSale = async (p) => {
    const e = edits[p.slug] || {};
    const sale = e.sale_price === "" || e.sale_price === null ? null : Number(e.sale_price);
    if (e.is_on_sale && (!sale || sale <= 0)) return setStatus(`Set a sale price for "${p.title}" before putting it on sale.`);
    if (e.is_on_sale && p.price_pkr && sale >= Number(p.price_pkr)) return setStatus(`The sale price for "${p.title}" must be lower than its price (${formatPrice(p.price_pkr)}).`);
    const { error } = await sb
      .from("sameer_products")
      .update({ sale_price_pkr: sale, is_on_sale: Boolean(e.is_on_sale), updated_at: new Date().toISOString() })
      .eq("id", p.id);
    if (error) setStatus(`Could not save: ${error.message}`);
    else {
      setStatus(`Saved — "${p.title}" ${e.is_on_sale ? "is now on sale" : "is no longer on sale"}.`);
      reload();
    }
  };

  const onSale = products.filter((p) => p.is_on_sale);
  return (
    <div>
      <p className="st-note">
        Put a product on sale and the site shows its sale price with the old price crossed out, plus a SALE badge — automatically. Leave the sale price blank and the product keeps its regular price (or no price, if none is set).
      </p>
      {status && <p className="st-status">{status}</p>}
      <p className="st-note"><strong>{onSale.length} on sale now.</strong></p>
      <div className="st-list">
        {products.map((p) => {
          const e = edits[p.slug] || { sale_price: "", is_on_sale: false };
          return (
            <article key={p.id} className="st-row st-row-sale">
              <div className="st-row-main">
                <h3>{p.title}</h3>
                <p>
                  Price {formatPrice(p.price_pkr) || "not set yet"}
                  {p.is_on_sale && p.sale_price_pkr ? ` → sale ${formatPrice(p.sale_price_pkr)}` : ""}
                </p>
              </div>
              <div className="st-row-actions st-sale-actions">
                <label className="st-field st-field-inline">
                  <span>Sale Rs</span>
                  <input
                    type="number"
                    min="1"
                    value={e.sale_price}
                    onChange={(ev) => setEdits((prev) => ({ ...prev, [p.slug]: { ...prev[p.slug], sale_price: ev.target.value } }))}
                    placeholder="e.g. 1999"
                  />
                </label>
                <label className="st-check">
                  <input
                    type="checkbox"
                    checked={Boolean(e.is_on_sale)}
                    onChange={(ev) => setEdits((prev) => ({ ...prev, [p.slug]: { ...prev[p.slug], is_on_sale: ev.target.checked } }))}
                  />{" "}
                  On sale
                </label>
                <button type="button" className="btn btn-black btn-sm" onClick={() => saveSale(p)}>Save</button>
              </div>
            </article>
          );
        })}
        {products.length === 0 && <p className="st-empty">No products yet.</p>}
      </div>
    </div>
  );
}
