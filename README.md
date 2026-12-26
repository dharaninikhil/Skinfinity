# Skinfinity

K-Beauty E-commerce platform.

Skinfinity is a single-page e-commerce front end for Korean beauty products:
product catalog, category and skin-concern browsing, search, cart and wishlist,
and user profiles backed by Supabase (Postgres + Auth + Row Level Security).

> **Tech-stack note.** The project is built with React + TypeScript + Vite and a
> Supabase (Postgres) backend — not with Java/Spring Boot/MySQL. This README and
> the other docs reflect the repository as it is. The resume is a separate
> document and should be kept consistent with this reality.

## Features

- Product catalog loaded from Supabase (`products` table), with NEW arrivals,
  categories and skin concerns.
- Search across products (name / description).
- Shopping cart (local-first for anonymous users, persisted to `localStorage`,
  product snapshots included so carts survive reloads).
- Wishlist (local-first for anonymous users, backed by the `wishlists` table for
  authenticated users).
- Authentication (email/password) and profiles with skin type, created/updated
  on first sign-in and account edit.
- Row Level Security on every table.

## Tech stack

| Layer      | Technology |
|------------|------------|
| UI          | React 18, TypeScript, Vite, Tailwind CSS, framer-motion, lucide-react |
| Backend     | Supabase (Postgres + Auth + Row Level Security) |
| Data access | `@supabase/supabase-js` (client-side) |
| Tooling     | ESLint, TypeScript, Vite |

## Getting started

### Prerequisites

- Node.js 18+ and npm
- A Supabase project (or local Supabase) with the migrations applied

### Setup

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Configure the environment:

   ```bash
   cp .env.example .env
   ```

   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase
   dashboard (Project Settings → API). The app falls back to a placeholder client
   with an error in the console when these are missing.

3. Apply the database schema (SQL migrations under `supabase/migrations/`)
   to your Supabase project.

4. Start the dev server:

   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Type-check the app (`tsc --noEmit`) |
| `npm run lint` | Lint the source (ESLint) |

## Project structure

```
├── public/
│   ├── assets/            # images served at /assets/* (hero, categories, concerns, placeholder)
│   └── favicon.svg        # site icon
├── src/
│   ├── lib/
│   │   ├── supabase.ts    # Supabase client + shared types/helpers (Product, Profile, WishlistRow)
│   │   └── products.ts    # product image fallback helpers
│   ├── contexts/          # AuthContext, CartContext, WishlistContext
│   ├── components/        # Navbar, ProductCard, CartDrawer
│   ├── pages/             # Home, Category, Concern, Search, Cart, Checkout,
│   │                      # Wishlist, Profile, Login, Info
│   ├── App.tsx            # page routing (app-state based, no client router)
│   └── main.tsx           # entry point
└── supabase/
    └── migrations/        # Postgres schema (products, categories, skin_concerns,
                           # product_concerns, profiles, cart_items, wishlists)
```

## Data model

- `categories` / `skin_concerns` — browsing taxonomy (public read)
- `products` — catalog (public read)
- `product_concerns` — many-to-many products ↔ skin concerns
- `profiles` — per-user profile rows (own data only, RLS)
- `cart_items` — schema reserved for server-side carts (the current app uses a
  local-first cart persisted in `localStorage`)
- `wishlists` — per-user saved products (own rows only, RLS)

## Deployment

The app is a static front-end. `npm run build` outputs `dist/`, which can be
hosted on any static host (Vercel, Netlify, Cloudflare Pages, …). The Supabase
project and env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) must be
configured in the host's environment.

CI for GitHub Actions is not configured yet; the build must pass before
merging. See `.github/copilot-instructions.md` for architecture notes.
