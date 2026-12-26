# Skinfinity — K-Beauty E-commerce Platform

A full-stack K-beauty e-commerce platform: a **Java 17 / Spring Boot REST API**
(MySQL · Hibernate · Spring Security · JWT) backing a **React 18 + TypeScript +
Vite + Tailwind** storefront.

| Layer | Stack |
|-------|-------|
| Frontend (repo root) | React 18 · TypeScript · Vite · Tailwind CSS · lucide-react · framer-motion |
| Backend (`backend/`) | Java 17 · Spring Boot · Spring Web · Spring Security · Spring Data JPA / Hibernate · MySQL · JWT (HS256, jjwt) · Lombok · Spring Validation |
| Database | MySQL 8.x (managed via Hibernate `ddl-auto=update` in dev) |
| Auth | JWT Bearer tokens (register/login) — Spring Security, stateless |
| API contract | REST, JSON; DTOs serialized in snake_case |

> **Status / honesty note:** the backend sources are authored in this repo and
> the frontend consumes them, but this sandbox has no JDK/Maven/MySQL, so the
> backend has **not been compiled or started here**. Run the build steps below
> in your environment and report what fails. Do not assume it works.

## Architecture

```
repo root (Vite/React SPA)               backend/ (Spring Boot)
  src/lib/api.ts  ──fetch──►  /api/products, /api/categories, /api/concerns
  src/contexts/*               /api/wishlist, /api/cart, /api/profile, /api/auth
  src/pages/*                  /api/health
```

- The frontend talks to the backend over **REST** — no third-party SaaS SDK.
- Auth is JWT: `POST /api/auth/login` or `/api/auth/register` returns
  `{ token, user }`; the frontend stores the token and sends it as a Bearer
  header on authenticated calls.
- Persistence lives in MySQL through Spring Data JPA entities and repositories.

## Quick start

### 1. Backend (MySQL + Spring Boot)

```bash
cd backend

# env (see .env.example) — required in production:
export DB_HOST=localhost DB_PORT=3306 DB_NAME=skinfinity DB_USER=skinfinity DB_PASSWORD=yourpassword
export JWT_SECRET="a-long-random-secret-at-least-256-bits"

# create the database once
mysql -h localhost -u root -p -e "CREATE DATABASE skinfinity CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

mvn clean package      # builds + runs tests
mvn spring-boot:run    # serves on http://localhost:8080
```

### 2. Frontend (Vite / React)

```bash
cp .env.example .env    # set VITE_API_BASE_URL=http://localhost:8080
npm install
npm run dev             # Vite dev server on http://localhost:5173
```

CORS is configured in the backend to allow the frontend origin
(`FRONTEND_ORIGIN`, default `http://localhost:5173`).

## API summary

See [`backend/README.md`](backend/README.md) for the full endpoint list.
Highlights:

- Public catalog: `GET /api/products`, `/api/products/new`, `/api/products/search`,
  `/api/categories`, `/api/categories/{slug}`, `/api/concerns/{slug}`
- Auth (public): `POST /api/auth/register`, `POST /api/auth/login`
- Authenticated (Bearer JWT): `/api/auth/me`, `/api/profile`,
  `/api/wishlist` (GET/POST/DELETE), `/api/cart` (GET/POST/DELETE)
- Errors come back as `{ status, error, message, details, timestamp }`.

## Project layout

```
src/                         React storefront
  lib/api.ts                 typed fetch client for the REST API (auth, catalog, wishlist, cart)
  lib/products.ts            product image helpers
  contexts/                  AuthContext (JWT), CartContext (local), WishlistContext (backend)
  pages/ components/         UI
backend/
  pom.xml                    Spring Boot 3.4.2 / Java 17
  src/main/java/com/skinfinity/
    SkinfinityApplication.java
    config/                  Jackson (snake_case), Security + CORS + JWT filter
    security/                JwtService, JwtAuthenticationFilter, UserDetailsService
    auth/                    register/login, JWT issuance, /api/auth/**
    user/ profile/           app_users + profiles (1:1)
    category/ concern/       taxonomy + joins
    product/                 catalog
    wishlist/ cart/          authenticated state
    seed/                    demo categories + concerns on first boot
  src/main/resources/application.properties
  src/test/java/...          JwtService unit tests
```

## Scripts

```bash
npm run dev        # Vite dev server
npm run build      # production build (dist/)
npm run preview    # serve the built bundle
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

## Notes & limitations

- Cart stays local-first in the browser (localStorage); the cart REST API is
  available for server-side sync.
- The demo seeder creates categories and skin concerns only; products are
  managed through the app/database — it does not invent fake product data.
- The resume PDF is intentionally **not** modified by this project's changes.
