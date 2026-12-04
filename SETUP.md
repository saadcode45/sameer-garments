# Sameer Garments — live setup (owner steps)

Next.js 14 + Supabase + Vercel, same architecture as BNF. The site works
without any of these steps (bundled catalogue), but the /studio dashboard
needs them.

## 1. Supabase SQL — run once
- Supabase project **dzqmpwjarunwjskmjzcm** → SQL Editor → paste and run
  `supabase/sameer_dashboard.sql` (creates `sameer_products`,
  `sameer_product_costs`, `sameer_categories`, `sameer_orders`,
  `sameer_order_intents`, `sameer_settings` + the public
  `sameer-product-photos` bucket + owner-only RLS).
- If the bucket insert is blocked, create a PUBLIC bucket named
  `sameer-product-photos` in Storage and re-run from the Storage section.

## 2. Owner account — Supabase Auth
- Authentication → Users → Add user → **saadxj8@gmail.com**, set a strong
  password, tick **Auto Confirm User**. This is the only /studio login.
- Do NOT use the BNF owner (alifaheemlv@gmail.com) here.
- The password is set in Supabase and is not recorded anywhere in this repo.

## 3. Supabase Auth URLs (so password reset lands on /studio)
- Authentication → URL Configuration → Site URL:
  `https://sameer-garments.vercel.app`
- Redirect URLs: add `https://sameer-garments.vercel.app/studio`

## 4. GitHub + Vercel
- New public repo under **saadcode45** named `sameer-garments`, push this
  folder (do NOT push `.env.local` — it is gitignored).
- Vercel → Add New Project → import that repo → project name
  `sameer-garments`, default Next.js settings, no build command override.
- Environment variables (Production):
  - `NEXT_PUBLIC_SUPABASE_URL` = `https://dzqmpwjarunwjskmjzcm.supabase.co`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the project's publishable anon key
    (same shared project as BNF — see `.env.local` locally, never commit it)
- Deploy. Live URL: `https://sameer-garments.vercel.app`

## 5. Verify (on a real phone, 360/390px)
- Home, Gents, Ladies, Shop, New In, Visit Us, Cart tabs all visible,
  no sideways scroll. Every product says "Price on WhatsApp".
- /studio: sign in as saadxj8@gmail.com → Dashboard shows Rs 0 / 0 orders
  (honest empty state). "Forgot password?" sends a reset email; the link
  opens /studio with a "Set a new password" form.

## 6. Before showing the shop
- In /studio → Products: swap the style photos for the shop's own product
  photos, and add a price only for pieces the shop has confirmed.
- The 13 bundled products are style placeholders from the design MVP.
