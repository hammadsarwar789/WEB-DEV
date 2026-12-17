# Assignment 4 – server

**Express + EJS + MongoDB** (Mongoose). This is a copy of my semester project, [`web-app`](../../../web-app); its README
explains every feature, page and API route.

## What it needs

- **Node.js 20.19+** (22 LTS recommended)
- **MongoDB** on `mongodb://127.0.0.1:27017`. Database name: **`lama-assignment-4`**
  (collections: `products`, `categories`, `users`, `orders`, `sessions`).

## How to run

```bash
cd "assignments/assignment 4/server"
npm install
node seed.js     # first time only: 5 categories, 23 products, 2 demo accounts (wipes this database first)
npm start        # http://localhost:8000/
```

| Role | Email | Password (local seed only) |
|---|---|---|
| Admin | `admin@example.com` | `password123` |
| Customer | `user@example.com` | `password123` |

Settings are in `config/default.json` and can be changed with environment variables, see [`config/README.md`](config/README.md).

## What is different from `web-app`

- Port 8000 and its own database, so both can run at the same time.
- `app.js` also answers the addresses this assignment asks for: `POST /api/auth/register`, `POST /api/auth/login` and
  `POST /api/orders`. They run the same code as `/api/shop/register`, `/api/shop/login` and `/api/shop/orders`.

## API for this assignment

Send the token in the `x-auth-token` header. Errors look like `{ "msg": "message" }`.

| Method | Route | Login? | Success | Errors |
|---|---|---|---|---|
| GET | `/api/products` | no | 200 | |
| GET | `/api/products/:id` | no | 200 | 404 |
| POST | `/api/auth/register` | no | 201 `{ token, user }` | 400, 409 |
| POST | `/api/auth/login` | no | 200 `{ token, user }` | 401 |
| POST | `/api/orders` | **yes** | 201 | 400, 401 |
| GET | `/api/shop/orders` | **yes** | 200, my orders | 401 |
| GET | `/api/orders` | **admin** | 200, all orders | 401, 403 |

```text
POST /api/orders  { "items": [ { "productId": "<_id>", "size": "M", "quantity": 2 } ],
                    "shippingInfo": { "fullName": "...", "phone": "0311-1234567",
                                      "address": "House 12, Street 4, Model Town", "city": "Lahore" } }
```
