-- Sameer Garments — RANDOM PLACEHOLDER prices
-- Run ONCE in the Supabase SQL Editor for project dzqmpwjarunwjskmjzcm.
-- User explicitly asked "Add randomly" on 2026-12-04.
-- WARNING: These are RANDOM placeholders, NOT the shop's real prices.
-- The shop MUST confirm/replace every price in /studio before
-- customers order at these prices. No sale price, no discount.
-- All 13 products previously had price_pkr NULL.

update public.sameer_products set price_pkr = 3249 where slug = 'classic-white-shalwar-kameez';
update public.sameer_products set price_pkr = 2499 where slug = 'ivory-kameez-shalwar';
update public.sameer_products set price_pkr = 4549 where slug = 'espresso-waistcoat-set';
update public.sameer_products set price_pkr = 4099 where slug = 'fawn-formal-waistcoat';
update public.sameer_products set price_pkr = 4299 where slug = 'slate-grey-waistcoat';
update public.sameer_products set price_pkr = 1749 where slug = 'grey-polo-denim';
update public.sameer_products set price_pkr = 5299 where slug = 'midnight-embroidered-formal';
update public.sameer_products set price_pkr = 2799 where slug = 'cream-embroidered-kurti';
update public.sameer_products set price_pkr = 3299 where slug = 'blush-pink-kurta';
update public.sameer_products set price_pkr = 4749 where slug = 'azure-printed-lawn-3-piece';
update public.sameer_products set price_pkr = 3649 where slug = 'floral-printed-3-piece';
update public.sameer_products set price_pkr = 4149 where slug = 'patterned-frock-ensemble';
update public.sameer_products set price_pkr = 5549 where slug = 'embroidered-net-formal';

-- Verify:
-- select slug, title, price_pkr from public.sameer_products order by sort_order;
