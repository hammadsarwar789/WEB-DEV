# LAMA Retail – backend (Assignment 4)

FastAPI + **MongoDB**. The same server also serves the website in `../frontend`, so everything runs at
<http://localhost:8000/>.

## What it needs

- **Python 3.10+**
- **MongoDB** running on `mongodb://localhost:27017` (the default install). Database name: `lama_store`.
  - Linux: `sudo systemctl start mongod` · macOS (Homebrew): `brew services start mongodb-community` ·
    Windows: start the "MongoDB" service, or use a free MongoDB Atlas cluster and set `MONGODB_URI`.

The `products` collection is filled automatically from `seed_products.json` the first time the server
starts with an empty database. `users` and `orders` are created as people register and order.

## How to run

```bash
cd "assignments/assignment 4/server"
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt          # Windows: .venv\Scripts\pip install -r requirements.txt
export JWT_SECRET="any-long-random-string"         # Windows PowerShell: $env:JWT_SECRET="..."
.venv/bin/uvicorn main:app --reload --port 8000
```

Open <http://localhost:8000/> for the shop, or <http://localhost:8000/docs> to try the API in the browser.

Settings (environment variables, all optional – see `.env.example`):

| Variable | Default | What it does |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017` | Where MongoDB is |
| `MONGODB_DB` | `lama_store` | Database name |
| `JWT_SECRET` | random on every start | Key that signs login tokens. Set it, or everyone is logged out when the server restarts |
| `TOKEN_HOURS` | `2` | How long a login lasts |

To reload the products from `seed_products.json`: `.venv/bin/python seed.py`.

## API

| Method | Route | Login? | Success | Errors |
|---|---|---|---|---|
| GET | `/api/products` | no | 200 – all products | |
| GET | `/api/products/:id` | no | 200 – one product | 404 unknown id |
| POST | `/api/auth/register` | no | 201 – `{ token, user }` | 400 bad input, 409 email already used |
| POST | `/api/auth/login` | no | 200 – `{ token, user }` | 400 bad input, 401 wrong email or password |
| GET | `/api/auth/me` | **yes** | 200 – the user | 401 |
| POST | `/api/orders` | **yes** | 201 – the saved order | 400 empty cart / unknown product / wrong size / bad address, 401 |
| GET | `/api/orders` | **yes** | 200 – my orders | 401 |

Send the token as `Authorization: Bearer <token>`.

Request bodies:

```json
POST /api/auth/register  { "name": "Muhammad Hammad Sarwar", "email": "name@example.com", "password": "at-least-8-chars-1" }
POST /api/auth/login     { "email": "name@example.com", "password": "..." }
POST /api/orders         { "items": [ { "productId": "prod-new-1", "size": "M", "quantity": 2 } ],
                           "shipping": { "fullName": "...", "email": "...", "phone": "0311-1234567",
                                         "address": "House 12, Street 4, Model Town", "city": "Lahore" } }
```

## Files

| File | What it does |
|---|---|
| `main.py` | Creates the app, the **request-logger middleware**, the 400 handler for bad input, includes the routes, serves `../frontend` |
| `database.py` | MongoDB connection, collections, indexes, first-run seeding |
| `products.py` | `GET /api/products`, `GET /api/products/{id}` |
| `auth.py` | Register, login, `me`; bcrypt password hashing; JWT tokens; `get_current_user` (the auth check) |
| `orders.py` | `POST /api/orders`, `GET /api/orders` (both protected) |
| `schemas.py` | Shapes and regex rules for request bodies |
| `seed.py`, `seed_products.json` | Product data and the reset script |

## Security notes

- Passwords are hashed with **bcrypt** (salted); the plain password is never stored or logged.
- Login gives a signed **JWT** that expires after `TOKEN_HOURS`. The frontend keeps it in `localStorage`.
- Orders only take product ids, sizes and quantities. Prices come from the database, so editing a price in
  the browser cannot change what an order costs. Unknown fields are rejected (400).
- A wrong email and a wrong password give the same message and take about the same time, so the login form
  does not reveal which emails have accounts.
