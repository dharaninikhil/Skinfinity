# Skinfinity Backend

Java 17 / Spring Boot REST API for the Skinfinity K-Beauty E-commerce Platform.

- REST APIs (Spring Boot): products, categories, skin concerns, search, wishlist, cart, profiles, auth
- Persistence: MySQL via Hibernate / Spring Data JPA
- Authentication: Spring Security + JWT (HS256) Bearer tokens
- Auth: email/password sign-up and sign-in; 1:1 profile creation

> This backend is authored in this repository. **No JDK/Maven/MySQL is available
> in this sandbox, so it has NOT been compiled, run or tested here.** Build and
> verify it locally — see the steps below. Honestly report any failures as soon
> as you can.

## Prerequisites

- JDK 17+
- Maven 3.9+
- MySQL 8.x (running with a `skinfinity` database and user)

## Build & run

```bash
cd backend

# Configure (defaults shown — override with env vars)
export DB_HOST=localhost
export DB_PORT=3306
export DB_NAME=skinfinity
export DB_USER=skinfinity
export DB_PASSWORD=skinfinity
export JWT_SECRET="change-me-to-a-long-random-secret"   # REQUIRED in production
nexport FRONTEND_ORIGIN="http://localhost:5173"

# Create the database once:
#   CREATE DATABASE skinfinity CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Build, run tests, and start
mvn clean package
mvn spring-boot:run
```

The API listens on `http://localhost:8080` by default (`SERVER_PORT`).

## API overview

Public (no token required):

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Liveness check `{ "status": "ok" }` |
| GET | `/api/products` | Product list (newest first) |
| GET | `/api/products/new` | New arrivals |
| GET | `/api/products/search?q=...` | Search by name / short description / description |
| GET | `/api/products/{id}` | Single product |
| GET | `/api/categories` | Category list (ordered) |
| GET | `/api/categories/{slug}` | Single category |
| GET | `/api/categories/{slug}/products` | Products in a category |
| GET | `/api/concerns` | Skin concern list |
| GET | `/api/concerns/{slug}` | Concern + its products |
| POST | `/api/auth/register` | Create account `{ email, password, fullName, skinType }` → `{ token, user }` |
| POST | `/api/auth/login` | Sign in `{ email, password }` → `{ token, user }` |

Authenticated (Bearer JWT required — created at `/api/auth/login` or `/api/auth/register`):

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/me` | Current user's info |
| GET | `/api/profile` | Current user's profile |
| PUT | `/api/profile` | Update `{ fullName, skinType }` |
| GET | `/api/wishlist` | Current user's wishlist |
| POST | `/api/wishlist/{productId}` | Add product to wishlist |
| DELETE | `/api/wishlist/{productId}` | Remove product from wishlist |
| DELETE | `/api/wishlist` | Clear wishlist |
| GET | `/api/cart` | Current user's cart |
| POST | `/api/cart/items` | `{ productId, quantity }` — set/adjust (stock-validated) |
| PUT | `/api/cart/items/{productId}` | `{ quantity }` — set absolute quantity |
| DELETE | `/api/cart/items/{productId}` | Remove item |
| DELETE | `/api/cart` | Clear cart |

Error format (all errors): `{ "status", "error", "message", "details", "timestamp" }`.

## Design notes

- No `@EnableJpaAuditing` — timestamps are set in `@PrePersist` callbacks.
- Hibernate `ddl-auto=update` — for dev convenience; use Flyway/Liquibase with
  explicit migrations in production.
- `users.password` is never serialized to clients (BCrypt hash).
- CORS is restricted to `FRONTEND_ORIGIN` (plus the local dev ports).
- The demo seeder creates categories + skin concerns only; it does not invent
  products.
- Frontend (repo root) targets this API via `VITE_API_BASE_URL`.

## Frontend integration

The frontend in the repo root talks to this backend over REST
(`src/lib/api.ts`) rather than to a managed provider.

Set `VITE_API_BASE_URL=http://localhost:8080` in `.env` (see `.env.example`).
