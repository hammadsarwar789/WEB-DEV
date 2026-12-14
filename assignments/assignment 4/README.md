# LAMA Retail Replica – Assignment 4: A Real Backend (API, Database, Login)

**Student:** Muhammad Hammad Sarwar – FA24-BCS-068

**Reference site:** same reference site as Assignment 2 – Lama Retail Pakistan, <https://pk.lamaretail.com/>.

Assignment 3's `products.json` is replaced by a real backend: a **FastAPI** server with a **MongoDB**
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
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
JWT_SECRET="any-long-random-string" .venv/bin/uvicorn main:app --reload --port 8000
# shop: http://localhost:8000/      API docs: http://localhost:8000/docs
```

## What was built

| Requirement | Where |
|---|---|
| `GET /api/products` – all products from the database | `server/products.py` (MongoDB `products` collection, seeded from `seed_products.json`) |
| `GET /api/products/:id` – one product | `server/products.py` (404 if the id does not exist) |
| `POST /api/auth/register`, `POST /api/auth/login` – real accounts, hashed passwords | `server/auth.py` (bcrypt hashes; 201 / 409 / 401) |
| Token-based auth protecting a route | `server/auth.py` `get_current_user` (JWT Bearer token); used by `POST /api/orders`, `GET /api/orders`, `GET /api/auth/me` |
| `POST /api/orders` – the cart becomes an order tied to the logged-in user | `server/orders.py` (prices looked up in the database; `userId` saved on the order) |
| Correct status codes | 200, 201, 400, 401, 404, 409 – see the table in `server/README.md` |
| At least one custom middleware | `request_logger` in `server/main.py` (logs method, path, status, time; adds `X-Response-Time-ms`) and the auth check |
| Frontend calls the real API | `frontend/js/data.js` (`GET /api/products`, `GET /api/products/:id`), `frontend/js/checkout.js` (`POST /api/orders`) |
| Login / register pages | `frontend/login.html` (also "My account" with the order history), `frontend/register.html`, `frontend/js/account.js`, `frontend/js/auth.js` |

## Screenshots

| Successful API call: `POST /api/orders` → 201 (Swagger UI at `/docs`) | Checkout needs a login |
|:---:|:---:|
| <img src="screenshots/a4-7-swagger-post-orders-201.png" width="380" alt="Swagger UI showing POST /api/orders returning 201"> | <img src="screenshots/a4-4-checkout-login-required.png" width="380" alt="Checkout asking the user to log in"> |

| Order placed through the API | My account: orders from `GET /api/orders` |
|:---:|:---:|
| <img src="screenshots/a4-5-checkout-order-placed.png" width="380" alt="Order confirmation"> | <img src="screenshots/a4-6-my-orders.png" width="380" alt="My account page with two orders"> |
