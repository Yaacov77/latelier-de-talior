# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated: Next.js (App Router, TypeScript), plain CSS. Chosen because the next phases (private admin for products, orders, delivery rounds and margins; online payment later) need a real app with a database (planned: Supabase) and free hosting (planned: Vercel).

## Users

- **Clientes**: mostly French-speaking women in Israel who discover L'atelier de Talior on Instagram, usually on their phone. They want to see the models, understand what each one means, and order quickly.
- **The maker (the owner)**: a single artisan who creates the jewelry, publishes new models from her phone, groups orders by area (e.g. Netanya) and delivers them by hand.

## Product Purpose

Phase 1 (this build): a showcase (vitrine) of the creations that turns Instagram interest into orders sent via WhatsApp or Instagram DM.
Later phases: a private space where the maker adds products (photo, name, sale price, cost), records orders (client, address, city/area, models, quantities), plans delivery rounds by area, and tracks revenue, margins, profit and best/worst sellers. Online payment comes last.

## Positioning

Bijoux et colliers « remplis de sens »: each model carries a Hebrew word (Haï, Ahava, Shalom, Mazal…) and the meaning behind it. Handmade, symbols of life and love.

## Operating Context

- Orders today: Instagram DM or WhatsApp. Delivery: hand delivery, grouped by area.
- Promotions are run on Instagram (e.g. -15 % Hanoucca with a promo code).
- Location of the atelier: not stated publicly (bio reads "Haï • Israel • Symboles" = themes). Language: French.

## Capabilities and Constraints

- Phase 1 order flow: "Commander" opens WhatsApp (pre-filled message naming the model) or Instagram DM.
- Product data must be structured (slug, name, Hebrew word, meaning, price, photo, availability) so it can move to a database without rework.
- Undecided: prices per model, WhatsApp number, delivery areas served, domain name.

## Brand Commitments

- Name: L'atelier de Talior. Instagram: @latelierdetalior.
- Logo: cream circle, gold arc, beaded gemstone colors, "חי" mark, "L'ATELIER de Talior" (public/logo.jpg, 150 px only — a high-resolution version is needed).
- Model names as she wrote them: Sweet Haï, Chaya, Liora, Shalom, Midnight Haï, Haktiva, Or, Ahava, Keshet, Mazal.

## Evidence on Hand

- 10 product photos from Instagram (public/bijoux/*.webp, 1440 px).
- Instagram bio text. No testimonials, no prices, no founder story yet: do not invent them.

## Product Principles

1. The jewelry and its meaning lead; the interface stays quiet.
2. Ordering is one tap away, on a phone.
3. Everything the maker does must be doable from her phone, simply.
4. Never invent facts (prices, reviews, story) — leave clear placeholders.
