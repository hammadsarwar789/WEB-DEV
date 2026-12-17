# LAMA Retail – backend (Assignment 4)

**Express + MongoDB** (Mongoose). The same server also serves the website in `../frontend`, so everything runs at
<http://localhost:8000/>.

## What it needs

- **Node.js 20.19+** (22 LTS recommended)
- **MongoDB** running on `mongodb://127.0.0.1:27017` (the default install). Database name: `lama_store`.
  - Linux: `sudo systemctl start mongod` · macOS (Homebrew): `brew services start mongodb-community` ·
    Windows: start the "MongoDB" service, or use a free MongoDB Atlas cluster and set `MONGODB_URI`.

The `products` collection is filled from `seed_products.json` the first time the server starts with an empty
database. `users` and `orders` are created as people register and order.

## How to run

```bash
cd "assignments/assignment 4/server"
npm install
JWT_SECRET="any-long-random-string" npm start     # Windows PowerShell: $env:JWT_SECRET="..."; npm start
```

Open <http://localhost:8000/>. Use `npm run dev` instead to restart the server after each code change.

Settings (environment variables, all optional – see `.env.example`):

| Variable | Default | What it does |
|---|---|---|
| `PORT` | `8000` | Port of the server |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017` | Where MongoDB is |
| `MONGODB_DB` | `lama_store` | Database name |
| `JWT_SECRET` | random on every start | Key that signs login tokens. Set it, or everyone is logged out when the server restarts |
| `TOKEN_HOURS` | `2` | How long a login lasts |

To reload the products from `seed_products.json`: `npm run seed` (users and orders are not touched).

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

Send the token as `Authorization: Bearer <token>`. Errors look like `{ "detail": "message" }`.

Request bodies:

```text
POST /api/auth/register  { "name": "Muhammad Hammad Sarwar", "email": "name@example.com", "password": "at-least-8-chars-1" }
POST /api/auth/login     { "email": "name@example.com", "password": "..." }
POST /api/orders         { "items": [ { "productId": "prod-new-1", "size": "M", "quantity": 2 } ],
                           "shipping": { "fullName": "...", "email": "...", "phone": "0311-1234567",
                                         "address": "House 12, Street 4, Model Town", "city": "Lahore" } }
```

## Files

| File | What it does |
|---|---|
| `server.js` | Creates the app: middleware, routes, website, 404 and error handler; starts after MongoDB is connected |
| `middlewares/logger.js` | **Custom middleware**: logs method, path, status and time of every request |
| `middlewares/auth.js` | **Custom middleware**: checks the JWT and sets `req.user`, or answers 401 |
| `routes/products.js` | `GET /api/products`, `GET /api/products/:id` |
| `routes/auth.js` | Register, login, `me`; bcrypt password hashing |
| `routes/orders.js` | `POST /api/orders`, `GET /api/orders` (both protected) |
| `models/` | Mongoose schemas: `Product`, `User`, `Order` |
| `utils/db.js` | MongoDB connection and first-run products |
| `utils/token.js` | Creates the JWT |
| `utils/validate.js` | Regular expressions and checks for the request bodies |
| `seed.js`, `seed_products.json` | Reset script and product data |

## Security notes

- Passwords are hashed with **bcrypt** (salted); the plain password is never stored or logged.
- Login gives a signed **JWT** that expires after `TOKEN_HOURS`. The frontend keeps it in `localStorage`.
- Orders only take product ids, sizes and quantities. Prices come from the database, so editing a price in
  the browser cannot change what an order costs. Unknown fields are rejected (400).
- Only text is accepted for the email and password, so a MongoDB operator such as `{"$ne": null}` is rejected (400).
- A wrong email and a wrong password give the same message and take about the same time, so the login form
  does not reveal which emails have accounts.
