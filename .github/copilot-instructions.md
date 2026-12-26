<!-- Repository-specific guidance for AI coding agents. Keep concise and actionable. -->
# Copilot / AI Agent Instructions

Purpose: Help AI contributors understand this codebase quickly — architecture, key patterns, developer workflows, and integration points.

**Quick Start**:
- **Frontend dev server:** `npm run dev` (uses `vite`, serves on 5173).
- **Frontend build / preview:** `npm run build` and `npm run preview`.
- **Typecheck / lint:** `npm run typecheck` and `npm run lint`.
- **Backend:** `cd backend && mvn clean package && mvn spring-boot:run` (JDK 17+, Maven 3.9+, MySQL 8.x required).

**Big Picture Architecture**:
- Two-tier app: a React + TypeScript SPA (Vite + Tailwind) in the repo root and a real Java backend in `backend/`.
- The SPA talks to the Spring Boot API over **REST** — `src/lib/api.ts` is the single integration point. No third-party SaaS SDK (no Supabase).
- Navigation is app-state — `App` uses `useState('page')` and `onNavigate` hyphen-separated tokens (`category-x`, `concern-x`, `search-x`, `home`, `cart`, `checkout`, `profile`, `login`, `wishlist`, info pages `terms|privacy|help|shipping|returns|contact`).
- Global providers wrap the app: `AuthProvider` → `WishlistProvider` → `CartProvider` (see `src/main.tsx`). Auth state is required before rendering UI.

**Backend / Data Layer** (`backend/`):
- Spring Boot 3.4.2 · Java 17 · Spring Web · Spring Security · Spring Data JPA / Hibernate · MySQL · JWT (jjwt, HS256) · Lombok · Spring Validation.
- Entry: `backend/src/main/java/com/skinfinity/SkinfinityApplication.java`.
- Packages: `config` (Jackson snake_case + SecurityConfig/CORS/JWT filter), `security` (JwtService, filter, UserDetailsService), `auth` (register/login + JWT issuance), `user/profile` (app_users + profiles), `category/concern` (taxonomy), `product` (catalog), `wishlist/cart` (authenticated state), `seed` (demo categories/concerns on first boot), `common` (ApiException, ErrorResponse, GlobalExceptionHandler).
- All entities map to MySQL tables; `ddl-auto=update` in dev — do not use in production.
- Endpoints, DTOs, config and error format are documented in `backend/README.md`.
- JWT secret comes from the `JWT_SECRET` env var (required in production; has a clearly marked dev-only fallback).

**Frontend Data Access**:
- `src/lib/api.ts` — typed fetch client. Token storage: `skinfinity_token` in localStorage (`getToken/setToken/clearToken`). `ApiError` carries HTTP status.
- DTO naming is snake_case on the wire (Jackson `SNAKE_CASE` strategy); keep types in `src/lib/api.ts` in sync with DTOs in `backend/src/main/java/com/skinfinity/*/dto` and the entities.
- Catalog pages (`HomePage`, `CategoryPage`, `ConcernPage`, `SearchPage`) call `productsApi` / `categoriesApi` / `concernsApi`. `ProductCard` expects a `Product` from `src/lib/api.ts` — reuse it, don't re-implement card markup.
- Profile page uses `profileApi.get/update`.
- Wishlist: `WishlistContext` — anonymous users keep the wishlist in `localStorage` (`skin_wishlist`); signed-in users sync via the backend (`/api/wishlist`). `items` is always `Product[]`.
- Cart: `CartContext` is local-first (localStorage `skinfinity_cart_v3`); the cart REST API is available for server-side sync.
- Product images: `productImageSrc(product)` → `product.image_url` or `/assets/placeholder/product.svg`; attach `onError={handleProductImageError}` in `<img>` tags.

**Key Patterns & Conventions (project-specific)**:
- Navigation: `onNavigate` with hyphen-separated tokens; in `App.tsx`, `category-x`/`concern-x`/`search-x` become `page` + `pageParam` (`rest.join('-')`), everything else sets the page directly.
- Backend errors: every API error returns `{ status, error, message, details, timestamp }` — check `ApiError` in `src/lib/api.ts` and `GlobalExceptionHandler` in the backend.
- `src/lib/supabase.ts` no longer exists — never reintroduce it or the `@supabase/supabase-js` dependency.
- Auth: `useAuth()` throws outside `AuthProvider`; sign-up returns a token immediately, so the SPA logs the user in without email confirmation.
- Backend tests: `backend/src/test/java` unit tests (no Spring context boot without MySQL).

**Where to Change/Add Features**:
- New endpoint: add entity/repository/service/controller under the right `com.skinfinity` package, add DTO + mapping, add `/api/...` route, add permit/auth rules in `SecurityConfig`, add a typed method to `src/lib/api.ts`.
- UI pages: `src/pages/*` — use `onNavigate`; keep snake_case wire shapes in `src/lib/api.ts` types.
- Static assets: `public/assets/` — files under `src/` are not copied to `dist/`.

**Dev Notes / Gotchas**:
- Navigation is state-based (no router) — adding one requires migrating `App.tsx` and the call-sites.
- There is no committed `.env` — copy `.env.example`. The frontend fails closed (API unreachable) if `VITE_API_BASE_URL` is missing.
- `app_users` is the table for users (not `users` — avoid clashing with MySQL's reserved word).
- Do not modify the resume PDF in the repo root.
