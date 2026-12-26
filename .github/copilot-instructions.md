<!-- Repository-specific guidance for AI coding agents. Keep concise and actionable. -->
# Copilot / AI Agent Instructions

Purpose: Help AI contributors understand this codebase quickly — architecture, key patterns, developer workflows, and integration points.

**Quick Start**:
- **Dev server:** `npm run dev` (uses `vite`).
- **Build / preview:** `npm run build` and `npm run preview`.
- **Typecheck:** `npm run typecheck` (uses `tsconfig.app.json`).
- **Lint:** `npm run lint` (ESLint configured).

**Big Picture Architecture**:
- Lightweight single-page React + TypeScript app using Vite + Tailwind. Entry is `src/main.tsx` → `src/App.tsx`.
- No React Router — navigation is app-level state. `App` uses `useState('page')` and `onNavigate` hyphen-separated tokens (e.g. `category-cleansers`, `concern-wrinkles`, `search-{query}`, `home`, `cart`, `checkout`, `profile`, `login`, `wishlist`, and info pages: `terms`, `privacy`, `help`, `shipping`, `returns`, `contact`).
- Global providers wrap the app: `AuthProvider` → `WishlistProvider` → `CartProvider` (see `src/App.tsx`). Auth state is required before rendering UI.

**Backend / Data Layer**:
- Supabase client is created in `src/lib/supabase.ts`. Environment variables (via `import.meta.env`): `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Missing config logs an error and falls back to a placeholder client.
- All server operations use the `supabase` client from `src/lib/supabase.ts`. The file also exports the shared types (`Product`, `Category`, `SkinConcern`, `Profile`, `WishlistRow`, `WishlistItem`) and helpers (`isProduct`, `resolveWishlistProduct`, `wishlistItemProductId`).
- Database migrations live under `supabase/migrations/`. Column naming follows snake_case (e.g. `profiles.skin_type`, `products.stock_quantity`).
- There is no client-side API layer or custom REST backend — the browser talks directly to Supabase with RLS enforcing access.

**Key Patterns & Conventions (project-specific)**:
- Navigation: `onNavigate` with hyphen-separated tokens. In `App.tsx`, `category-x`, `concern-x` and `search-x` become `page` + `pageParam` (`rest.join('-')`), everything else sets the page directly.
- Cart: `CartContext` is local-first. State is `{ [productId]: { product, qty } }` (persisted to `localStorage` under `skinfinity_cart_v3`); product snapshots are stored so the cart survives reloads. Public API: `cartItems` (id → qty), `cartArray` (product + qty), `totalItems`, `addItem`, `removeItem`, `setQuantity`, `clearCart`. Quantities are clamped to `stock_quantity` (missing stock = unlimited).
- Wishlist: `WishlistContext`. Anonymous users keep the wishlist in `localStorage` (`skin_wishlist`); signed-in users sync to the `wishlists` table. Both the local and server shapes are normalized to `isProduct()` / `wishlistItemProductId()` helpers.
- Product images: `productImageSrc(product)` → `product.image_url` or `/assets/placeholder/product.svg`; attach `onError={handleProductImageError}` in `<img>` tags.
- Product cards: reuse `ProductCard` (most pages) rather than re-implementing the card markup. Keep its `qty`/`isWished`/`onAdd`/`onRemove` wiring from `useCart()`/`useWishlist()`.
- Auth: `useAuth()` throws outside `AuthProvider`. Sign-up writes the `profiles` row (upsert); when email confirmation is pending there is no session and the profile is skipped.
- Styling: Tailwind utility classes (see `tailwind.config.js` and `index.css`). Icons: lucide-react (excluded from `optimizeDeps` in `vite.config.ts`).
- Static assets live in `public/assets/` and are served at `/assets/*` (copied into the production build).

**Where to change/add features**:
- Data helpers / client-side server access: edit `src/lib/supabase.ts` (and `src/lib/products.ts`). Keep typed results; throw the Supabase error rather than swallowing it.
- Context-level state and side-effects: `src/contexts/*.tsx` — keep optimistic updates and always refresh from server on failure (current pattern).
- UI pages: `src/pages/*` (Home, Category, Concern, Search, Cart, Checkout, Profile, Login, Wishlist, Info). Use `onNavigate` to switch pages.

**Dev notes / gotchas**:
- There is no client-side router; adding one requires migrating `App.tsx` navigation logic and the nav call-sites.
- Env secrets must be provided via Vite env (`VITE_` prefix). Local development will fail without `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- DB column names are snake_case; keep naming consistent when inserting or selecting (e.g. `skin_type`).
- Cart and wishlist are local-first — anonymous users get an empty server-side state and never merge carts/orders into Supabase.
- Images in `public/` only — files under `src/` are not copied to `dist/`.
