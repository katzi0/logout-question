# Marketly API

Base path: `/api` (same origin as the app; the dev server proxies it to `localhost:3000`).

## Rules for every endpoint
- **Auth:** send `Authorization: Bearer <access token>`. Without it you get `401 { "error": "Missing or invalid access token" }`.
- **Bodies:** JSON, sent with `Content-Type: application/json`.
- **Errors:** a non-2xx status with `{ "error": "..." }`.

## Endpoints

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/products?q=lamp` | — | `{ query, products: Product[] }`. Empty `q` returns everything. Short queries are slower. |
| GET | `/api/products/:id/reviews` | — | `{ productId, reviews: { author, stars, text }[] }` |
| GET | `/api/cart` | — | `{ items: { productId, title, price, qty }[], count }` |
| POST | `/api/cart/items` | `{ productId }` | `201` + the cart. Adds **one** of the product per call. |
| GET | `/api/address` | — | `{ address: { street, city, zip } \| null }` |
| PUT | `/api/address` | `{ street, city, zip }` | `{ address }`, or `400` if a field is missing |
| POST | `/api/newsletter` | `{ email }` | `201 { ok, email }` |

`Product` = `{ id, title, brand, category, price, rating, reviewCount, emoji, tint }`.
