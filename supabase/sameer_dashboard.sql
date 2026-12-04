-- Sameer Garments — full dashboard migration
-- Run ONCE in the Supabase dashboard SQL editor for project
-- dzqmpwjarunwjskmjzcm (https://dzqmpwjarunwjskmjzcm.supabase.co).
-- This is a SEPARATE set of tables from BNF (sameer_* vs bnf_*) in
-- the same shared project — BNF tables are untouched.
--
-- Security model:
--   * Public site (anon key): SELECT only, active products /
--     categories / settings. Cost prices live in a SEPARATE table
--     (sameer_product_costs) with NO anon policy at all, so no public
--     request can ever read a cost price or a profit figure.
--   * Owner: the signed-in Supabase Auth user whose email is
--     saadxj8@gmail.com. All writes require that exact email in the
--     JWT (auth.jwt() ->> 'email'). Anyone else — including any other
--     signed-in user — can read the public catalogue but cannot write.
--   * Order intents (a customer tapping "Order on WhatsApp") are
--     INSERT-only for anon: the public site can record a tap, but can
--     never read intents back. Confirmed orders live in
--     sameer_orders and are owner-only.
--   * The /studio panel itself is a login screen until that owner
--     account signs in. There is NO /admin route. There is NO
--     service-role key in the site code, ever.
--
-- Auth user (do in the Supabase dashboard, NOT in SQL):
--   Authentication > Users > Add user > saadxj8@gmail.com, set a
--   strong password, tick "Auto Confirm User". That is the only login.
--   (Do NOT reuse the BNF owner alifaheemlv@gmail.com here.)
-- Photo bucket: created below (storage.buckets insert). If the insert
-- is blocked, create a PUBLIC bucket named sameer-product-photos in
-- Storage instead and re-run from the "-- Storage" section.
--
-- Until this runs, the site keeps working on its bundled catalogue
-- (lib/products.js) and /studio shows exactly what is missing instead
-- of fake data. Nothing here invents a price: every seeded product
-- has price_pkr NULL, so the site shows no price until
-- the shop confirms a price in /studio. The seeded product photos
-- are the web-sourced style images from the design MVP — replace them
-- with the shop's own photos before showing the site to the shop
-- as final.

-- ============================================================
-- 1. Products (kind = which shop: 'gents' | 'ladies' | 'category')
-- ============================================================
create table if not exists public.sameer_products (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('gents', 'ladies', 'category')),
  slug text not null unique,
  title text not null,
  note text not null default '',
  tile text not null default '',
  views text not null default '',
  tiktok_url text,
  ask text not null default '',
  sort_order int not null default 0,
  active boolean not null default true,
  price_pkr int check (price_pkr is null or price_pkr > 0),
  photo_url text,
  category text,
  sale_price_pkr int check (sale_price_pkr is null or sale_price_pkr > 0),
  is_on_sale boolean not null default false,
  is_new boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.sameer_products
  add column if not exists sale_price_pkr int check (sale_price_pkr is null or sale_price_pkr > 0),
  add column if not exists is_on_sale boolean not null default false,
  add column if not exists is_new boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();

-- Seeded from the approved MVP B catalogue. price_pkr is NULL on
-- purpose: no price is shown until the shop confirms one.
insert into public.sameer_products (kind, slug, title, note, tile, ask, sort_order, category, price_pkr, photo_url, is_new) values
('gents', 'classic-white-shalwar-kameez', 'Classic White Shalwar Kameez', 'A classic white shalwar kameez — everyday eastern wear.', 'CW', 'Assalam-o-Alaikum! I saw the "Classic White Shalwar Kameez" (Shalwar Kameez, Gents shop) on the Sameer Garments website. Please share its price and details.', 1, 'Shalwar Kameez', null, '/images/classic-white-shalwar-kameez.jpg', false),
('gents', 'ivory-kameez-shalwar', 'Ivory Kameez Shalwar', 'Ivory kameez shalwar — soft, formal and easy to wear.', 'IK', 'Assalam-o-Alaikum! I saw the "Ivory Kameez Shalwar" (Shalwar Kameez, Gents shop) on the Sameer Garments website. Please share its price and details.', 2, 'Shalwar Kameez', null, '/images/ivory-kameez-shalwar.jpg', false),
('gents', 'espresso-waistcoat-set', 'Espresso Waistcoat Set', 'Dark brown waistcoat over a white kurta and shalwar.', 'EW', 'Assalam-o-Alaikum! I saw the "Espresso Waistcoat Set" (Waistcoats, Gents shop) on the Sameer Garments website. Please share its price and details.', 3, 'Waistcoats', null, '/images/espresso-waistcoat-set.jpg', false),
('gents', 'fawn-formal-waistcoat', 'Fawn Formal Waistcoat', 'Fawn waistcoat over a white kurta — formal layering.', 'FW', 'Assalam-o-Alaikum! I saw the "Fawn Formal Waistcoat" (Waistcoats, Gents shop) on the Sameer Garments website. Please share its price and details.', 4, 'Waistcoats', null, '/images/fawn-formal-waistcoat.jpg', true),
('gents', 'slate-grey-waistcoat', 'Slate Grey Waistcoat', 'Grey waistcoat over a white kurta — formal layering.', 'SW', 'Assalam-o-Alaikum! I saw the "Slate Grey Waistcoat" (Waistcoats, Gents shop) on the Sameer Garments website. Please share its price and details.', 5, 'Waistcoats', null, '/images/slate-grey-waistcoat.jpg', false),
('gents', 'grey-polo-denim', 'Grey Polo & Denim', 'Light grey polo shirt with blue jeans — easy casual wear.', 'GP', 'Assalam-o-Alaikum! I saw the "Grey Polo & Denim" (Casual Wear, Gents shop) on the Sameer Garments website. Please share its price and details.', 6, 'Casual Wear', null, '/images/grey-polo-denim.jpg', true),
('ladies', 'midnight-embroidered-formal', 'Midnight Embroidered Formal', 'Navy blue heavily embroidered formal outfit with dupatta.', 'MF', 'Assalam-o-Alaikum! I saw the "Midnight Embroidered Formal" (Embroidered Formals, Ladies shop) on the Sameer Garments website. Please share its price and details.', 7, 'Embroidered Formals', null, '/images/midnight-embroidered-formal.jpg', false),
('ladies', 'cream-embroidered-kurti', 'Cream Embroidered Kurti', 'Cream kurti with colourful floral embroidery.', 'CK', 'Assalam-o-Alaikum! I saw the "Cream Embroidered Kurti" (Kurtis, Ladies shop) on the Sameer Garments website. Please share its price and details.', 8, 'Kurtis', null, '/images/cream-embroidered-kurti.jpg', false),
('ladies', 'blush-pink-kurta', 'Blush Pink Kurta', 'Light pink embroidered kurta — everyday elegance.', 'BK', 'Assalam-o-Alaikum! I saw the "Blush Pink Kurta" (Kurtis, Ladies shop) on the Sameer Garments website. Please share its price and details.', 9, 'Kurtis', null, '/images/blush-pink-kurta.jpg', false),
('ladies', 'azure-printed-lawn-3-piece', 'Azure Printed Lawn 3-Piece', 'Blue floral printed lawn suit with a cream dupatta.', 'AL', 'Assalam-o-Alaikum! I saw the "Azure Printed Lawn 3-Piece" (Lawn & Prints, Ladies shop) on the Sameer Garments website. Please share its price and details.', 10, 'Lawn & Prints', null, '/images/azure-printed-lawn-3-piece.jpg', true),
('ladies', 'floral-printed-3-piece', 'Floral Printed 3-Piece', 'Colourful floral printed three-piece suit with a red dupatta.', 'FP', 'Assalam-o-Alaikum! I saw the "Floral Printed 3-Piece" (Lawn & Prints, Ladies shop) on the Sameer Garments website. Please share its price and details.', 11, 'Lawn & Prints', null, '/images/floral-printed-3-piece.jpg', false),
('ladies', 'patterned-frock-ensemble', 'Patterned Frock Ensemble', 'Vibrant patterned three-piece outfit with a draped shawl.', 'PF', 'Assalam-o-Alaikum! I saw the "Patterned Frock Ensemble" (Lawn & Prints, Ladies shop) on the Sameer Garments website. Please share its price and details.', 12, 'Lawn & Prints', null, '/images/patterned-frock-ensemble.jpg', true),
('ladies', 'embroidered-net-formal', 'Embroidered Net Formal', 'Embroidered beige net formal dress with a pastel dupatta.', 'EN', 'Assalam-o-Alaikum! I saw the "Embroidered Net Formal" (Embroidered Formals, Ladies shop) on the Sameer Garments website. Please share its price and details.', 13, 'Embroidered Formals', null, '/images/embroidered-net-formal.jpg', false)
on conflict (slug) do nothing;

-- ============================================================
-- 2. Cost prices — SEPARATE table, owner-only, never public
-- ============================================================
create table if not exists public.sameer_product_costs (
  product_slug text primary key,
  cost_price_pkr int not null check (cost_price_pkr > 0),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 3. Categories (editable from the dashboard; drives Shop filters)
-- ============================================================
create table if not exists public.sameer_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  note text not null default '',
  tile text not null default '',
  shop text not null default 'gents' check (shop in ('gents', 'ladies')),
  photo_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

insert into public.sameer_categories (name, note, tile, shop, photo_url, sort_order) values
('Shalwar Kameez', 'Gents · Everyday Eastern', 'SK', 'gents', '/images/cat-shalwar-kameez.jpg', 1),
('Waistcoats', 'Gents · Formal Layering', 'WC', 'gents', '/images/cat-waistcoats.jpg', 2),
('Casual Wear', 'Gents · Polos & Denim', 'CW', 'gents', '/images/cat-casual-wear.jpg', 3),
('Lawn & Prints', 'Ladies · Three-Piece Suits', 'LP', 'ladies', '/images/cat-lawn-prints.jpg', 4),
('Embroidered Formals', 'Ladies · Occasion Wear', 'EF', 'ladies', '/images/cat-embroidered-formals.jpg', 5),
('Kurtis', 'Ladies · Everyday Elegance', 'KU', 'ladies', '/images/cat-kurtis.jpg', 6)
on conflict (name) do nothing;

-- ============================================================
-- 4. Orders — confirmed WhatsApp orders, recorded by the owner.
--    items: [{slug, title, qty, price_pkr, cost_price_pkr|null}]
--    total_pkr is computed by the dashboard from items; cost_total_pkr
--    is null when any item has no known cost (profit then "unknown").
-- ============================================================
create table if not exists public.sameer_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null default '',
  customer_phone text not null default '',
  items jsonb not null default '[]'::jsonb,
  total_pkr int not null default 0,
  cost_total_pkr int,
  status text not null default 'new' check (status in ('new', 'paid', 'delivered', 'cancelled')),
  source text not null default 'whatsapp' check (source in ('whatsapp', 'manual')),
  note text not null default '',
  created_at timestamptz not null default now()
);

-- ============================================================
-- 5. Order intents — a customer tapping "Order on WhatsApp" on the
--    public site. NOT a sale: shown separately in the dashboard as
--    "WhatsApp taps (not confirmed sales)".
-- ============================================================
create table if not exists public.sameer_order_intents (
  id uuid primary key default gen_random_uuid(),
  product_slug text,
  product_title text,
  cart_total_pkr int,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 6. Settings — public site content the owner can edit
-- ============================================================
create table if not exists public.sameer_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.sameer_settings (key, value) values
('wa_number', '923147876224'),
('wa_display', '0314-7876224'),
('address', 'Sadar Bazar, Chowk Azam, Layyah'),
('hours', ''),
('hero_eyebrow', 'The Ivory Edit · Sadar Bazar'),
('hero_title_1', 'Two shops.'),
('hero_title_2', 'One standard of elegance.'),
('hero_sub', 'Dono shops, ek hi standard — Gents aur Ladies, Sadar Bazar, Chowk Azam mein ek hi chhat ke neeche. Apni pasand chunein, bag mein daalein, WhatsApp par order karein.'),
('tiktok_handle', '@sameer.garments1'),
('announcement', '')
on conflict (key) do nothing;

-- ============================================================
-- 7. Row Level Security — owner-only writes, public read where safe
-- ============================================================
alter table public.sameer_products enable row level security;
alter table public.sameer_product_costs enable row level security;
alter table public.sameer_categories enable row level security;
alter table public.sameer_orders enable row level security;
alter table public.sameer_order_intents enable row level security;
alter table public.sameer_settings enable row level security;

create policy "Public read sameer_products"
  on public.sameer_products for select
  to anon, authenticated
  using (active = true);
create policy "Owner all sameer_products"
  on public.sameer_products for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com');

-- Costs: NO public policy at all. Only the owner can read or write.
create policy "Owner all sameer_product_costs"
  on public.sameer_product_costs for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com');

create policy "Public read sameer_categories"
  on public.sameer_categories for select
  to anon, authenticated
  using (true);
create policy "Owner all sameer_categories"
  on public.sameer_categories for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com');

-- Orders: owner only. No anon access of any kind.
create policy "Owner all sameer_orders"
  on public.sameer_orders for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com');

-- Intents: anon may INSERT only (record a tap); only the owner reads.
create policy "Public insert sameer_order_intents"
  on public.sameer_order_intents for insert
  to anon, authenticated
  with check (true);
create policy "Owner all sameer_order_intents"
  on public.sameer_order_intents for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com');

create policy "Public read sameer_settings"
  on public.sameer_settings for select
  to anon, authenticated
  using (true);
create policy "Owner all sameer_settings"
  on public.sameer_settings for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'saadxj8@gmail.com');

-- ============================================================
-- 8. Storage — product photos bucket (public read, owner-only write)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('sameer-product-photos', 'sameer-product-photos', true)
on conflict (id) do nothing;

create policy "Public read sameer product photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'sameer-product-photos');

create policy "Owner write sameer product photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'sameer-product-photos'
    and (auth.jwt() ->> 'email') = 'saadxj8@gmail.com');

create policy "Owner update sameer product photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'sameer-product-photos'
    and (auth.jwt() ->> 'email') = 'saadxj8@gmail.com');

create policy "Owner delete sameer product photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'sameer-product-photos'
    and (auth.jwt() ->> 'email') = 'saadxj8@gmail.com');
