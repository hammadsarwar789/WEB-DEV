# LAMA Retail Replica – Assignment 4: A Real Backend (API, Database, Login)

**Student:** Muhammad Hammad Sarwar – FA24-BCS-068

**Reference site:** same reference site as Assignment 2 – Lama Retail Pakistan, <https://pk.lamaretail.com/>.

Assignment 3's `products.json` is replaced by a real backend: an **Express** (Node.js) server with a **MongoDB**
database, user accounts with hashed passwords, token-based login, and orders that only a logged-in user can
place. The frontend now calls this API with `fetch()`.

> **Note:** Educational replica – brand assets belong to Lama Retail.

## Folders

| Folder | What it is |
|---|---|
| [`server/`](server/) | The backend. **How to run it and which database it expects: [`server/README.md`](server/README.md)** |
| [`frontend/`](frontend/) | The Assignment 3 site, updated to use the API, plus `login.html` and `register.html` |
| `screenshots/` | Screenshots used in the PDF |
| `FA24-BCS-068_Assignment4_Completion.pdf` | Completion PDF |

## Quick start

```bash
# MongoDB must be running on localhost:27017
cd "assignments/assignment 4/server"
npm install
JWT_SECRET="any-long-random-string" npm start
# shop: http://localhost:8000/      API: http://localhost:8000/api/products
```

> The first version of this server was written in Python (FastAPI). On 17 December 2026 it was rewritten in
> JavaScript (Express) with the same routes, so the frontend did not have to change. The old version is in the git history.

## What was built

| Requirement | Where |
|---|---|
| `GET /api/products` – all products from the database | `server/routes/products.js` (MongoDB `products` collection, seeded from `seed_products.json`) |
| `GET /api/products/:id` – one product | `server/routes/products.js` (404 if the id does not exist) |
| `POST /api/auth/register`, `POST /api/auth/login` – real accounts, hashed passwords | `server/routes/auth.js` (bcrypt hashes; 201 / 409 / 401) |
| Token-based auth protecting a route | `server/middlewares/auth.js` (JWT Bearer token); used by `POST /api/orders`, `GET /api/orders`, `GET /api/auth/me` |
| `POST /api/orders` – the cart becomes an order tied to the logged-in user | `server/routes/orders.js` (prices looked up in the database; `userId` saved on the order) |
| Correct status codes | 200, 201, 400, 401, 404, 409 – see the table in `server/README.md` |
| At least one custom middleware | `server/middlewares/logger.js` (logs method, path, status, time) and `server/middlewares/auth.js` (the auth check) |
| Frontend calls the real API | `frontend/js/data.js` (`GET /api/products`, `GET /api/products/:id`), `frontend/js/checkout.js` (`POST /api/orders`) |
| Login / register pages | `frontend/login.html` (also "My account" with the order history), `frontend/register.html`, `frontend/js/account.js`, `frontend/js/auth.js` |

## Screenshots

| Successful API call: `POST /api/orders` → 201 (browser Network tab) | Checkout needs a login |
|:---:|:---:|
| <img src="screenshots/a4-7-network-post-orders-201.png" width="380" alt="Chrome Network tab showing POST /api/orders returning 201"> | <img src="screenshots/a4-4-checkout-login-required.png" width="380" alt="Checkout asking the user to log in"> |

| Order placed through the API | My account: orders from `GET /api/orders` |
|:---:|:---:|
| <img src="screenshots/a4-5-checkout-order-placed.png" width="380" alt="Order confirmation"> | <img src="screenshots/a4-6-my-orders.png" width="380" alt="My account page with two orders"> |

## Course topics used

| Topic | Where |
|---|---|
| Routing, path parameters, request body | `server/routes/` |
| Status codes | All routes; table in [`server/README.md`](server/README.md) |
| Middleware | `server/middlewares/logger.js`, `server/middlewares/auth.js` |
| Database connection, schemas and queries | `server/utils/db.js`, `server/models/`, `server/routes/` |
| Password hashing and JWT | `server/routes/auth.js`, `server/utils/token.js` |
| Input validation with regular expressions | `server/utils/validate.js` |
| Calling an API with `fetch` and a token | `frontend/js/auth.js`, `data.js`, `checkout.js` |

## Checks

Run on 17 December 2026 against the Express server with a new, empty database; all gave the expected result:

| Request | Result |
|---|---|
| `GET /api/products` | 200, 25 products |
| `GET /api/products/prod-new-1` / an unknown id | 200 / 404 |
| Register with a weak password / valid details / the same email again | 400 / 201 / 409 |
| Log in with a wrong password / with `{"$ne": null}` instead of text | 401 / 400 |
| `POST /api/orders` with no token / with a token | 401 / 201 |
| `POST /api/orders` with an empty cart / with an extra `price` field / with quantity 11 | 400 / 400 / 400 |
| `GET /api/orders` and `GET /api/auth/me` with a token | 200 |
| User record in MongoDB | Contains a bcrypt hash, not the password |
| In the browser: register, add to cart, check out, open My account | Order placed and listed; no console messages |

## Known limits

- No real emails are sent, although the confirmation page mentions updates.
- The token is kept in `localStorage`, which JavaScript can read. The semester project uses an `httpOnly` session cookie for its pages.
- There is no admin panel and no limit on login attempts.

**Next step:** the [semester project](../../web-app) rebuilds this store with pages rendered on the server (EJS) and adds an admin panel and a live site.
