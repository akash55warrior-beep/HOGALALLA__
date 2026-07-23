# HOGALALLA — Premium Streetwear E-Commerce

A complete print-on-demand streetwear store built with React, Three.js, GSAP, and Supabase.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env
# Fill in your Supabase URL, anon key, WhatsApp number, and admin password.

# 3. Start dev server
npm run dev

# 4. Build for production
npm run build
```

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run the SQL in **supabase/schema.sql** (or create the tables manually in the SQL Editor)
3. Create a Storage bucket named `product-images` with public read access
4. Enable Google OAuth in Authentication > Providers
5. Copy your project URL and anon key into `.env`

## Schema

```sql
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric not null,
  old_price numeric,
  badge text,
  sizes text[] default '{S,M,L,XL}',
  image_url text,
  description text,
  created_at timestamptz default now()
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  name text not null,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz default now()
);

-- RLS policies
alter table products enable row level security;
alter table reviews enable row level security;

create policy "Public read" on products for select to anon using (true);
create policy "Public insert" on products for insert to anon with check (true);
create policy "Public delete" on products for delete to anon using (true);

create policy "Public read" on reviews for select to anon using (true);
create policy "Public insert" on reviews for insert to anon with check (true);
```

## Deploy

This project is configured for **Vercel** with zero manual config:
- Build command: `vite build`
- Output directory: `dist`

## Pending Integrations

- **Razorpay**: Add `VITE_RAZORPAY_KEY_ID` to `.env`, load Razorpay script in Checkout, uncomment the checkout flow.
- **Printify**: Add `PRINTIFY_API_KEY` and `PRINTIFY_SHOP_ID` to Supabase Edge Function secrets, map your products to Printify blueprint IDs, uncomment the Edge Function code.
- **Phone OTP**: UI shows "Coming Soon" — integrate with a provider like Twilio, MSG91, or Supabase Auth Phone when ready.

## Tech Stack

- React 18 + Vite + TailwindCSS
- React Router (SPA routing)
- Three.js (r128-compatible, shared renderer for performance)
- GSAP + ScrollTrigger (scroll reveals, hover interactions)
- Supabase (Auth, Postgres, Storage)
- Lucide React (icons)
