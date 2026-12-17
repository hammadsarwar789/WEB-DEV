# LAMA Retail – Assignment 4: A Real Backend (API, Database, Login)

**Student:** Muhammad Hammad Sarwar – FA24-BCS-068

**Reference site:** same reference site as Assignment 2 – Lama Retail Pakistan, <https://pk.lamaretail.com/>.

A store with a real backend: an **Express** (Node.js) server, a **MongoDB** database, user accounts with hashed
passwords, a REST API with token login, orders that only a logged-in user can place, and an admin panel.

> **Note:** Educational replica – brand assets belong to Lama Retail.

## Versions

| Version | What it was |
|---|---|
| 1 | Python (FastAPI) API + the Assignment 3 pages calling it with `fetch()` |
| 2 – commit [`1d3a1eb`](https://github.com/hammadsarwar789/WEB-DEV/tree/1d3a1eb/assignments/assignment%204) | The same API rewritten in JavaScript (Express), same pages |
| 3 – this folder, 17 December 2026 | My [semester project](../../web-app) copied here: the pages are made on the server with **EJS**, with an admin panel. I added the API addresses this assignment asks for |

**Difference from the brief:** the pages here are rendered on the server with EJS, so they do not load their data with
`fetch()`. The REST API is complete and can be used from the browser console or Postman. Version 2 has the `fetch()` pages.

## Folders

| Folder | What it is |
|---|---|
| [`server/`](server/) | The whole app. **How to run it and which database it expects: [`server/README.md`](server/README.md)** |
| `server/views/`, `server/public/` | The pages (EJS templates), CSS and browser JavaScript |
| `screenshots/` | Screenshots used in the PDF |
| `FA24-BCS-068_Assignment4_Completion.pdf` | Completion PDF |

## Quick start

```bash
# MongoDB must be running on localhost:27017
cd "assignments/assignment 4/server"
npm install
node seed.js     # first time only: products + demo accounts (wipes this app's local database)
npm start        # http://localhost:8000/      API: http://localhost:8000/api/products
```

## What was built

| Requirement | Where |
|---|---|
| `GET /api/products`, `GET /api/products/:id` | `server/routes/api/products.js` (404 if the id does not exist) |
| `POST /api/auth/register`, `POST /api/auth/login` – hashed passwords | `server/routes/api/shop.js`, mounted in `server/app.js` (bcrypt; 201 / 400 / 409 / 401) |
| Token-based auth protecting a route | `server/middlewares/userAuth.js` (JWT in the `x-auth-token` header) |
| `POST /api/orders` – an order tied to the logged-in user | `server/routes/api/shop.js` (prices come from the database; the user is saved on the order) |
| Correct status codes | 200, 201, 400, 401, 403, 404, 409 |
| Custom middleware | `server/middlewares/logger.js` (request logger), `auth.js`, `userAuth.js`, `apiAuth.js` (login checks), `global.js` |
| Login / register pages | `server/views/auth/login.ejs`, `server/views/auth/register.ejs`, `server/routes/auth/index.js` |
| Cart, checkout and "My account" pages | `server/routes/shop/`, `server/views/shop/` |
| Extra: admin panel | `server/routes/admin/`, `server/views/admin/` |

## Screenshots

| Successful API call: `POST /api/orders` → 201 (browser Network tab) | Admin dashboard |
|:---:|:---:|
| <img src="screenshots/a4-7-network-post-orders-201.png" width="380" alt="Chrome Network tab showing POST /api/orders returning 201"> | <img src="screenshots/a4-8-admin-dashboard.png" width="380" alt="Admin dashboard"> |

| Checkout with a wrong phone number | Order placed |
|:---:|:---:|
| <img src="screenshots/a4-5-checkout-validation.png" width="380" alt="Checkout showing a phone number error"> | <img src="screenshots/a4-6-order-placed.png" width="380" alt="My account page with the new order"> |

## Checks

Run on 17 December 2026 against a new test database; all gave the expected result:

| Check | Result |
|---|---|
| `GET /api/products` / one product / an unknown id | 200 (23 products) / 200 / 404 |
| Register with bad input / valid details / the same email again | 400 / 201 / 409 |
| Log in with a wrong password / with `{"$ne": null}` instead of text | 401 / 401 |
| `POST /api/orders` with no token / empty cart / wrong size / 3 of one product / bad phone | 401 / 400 / 400 / 400 / 400 |
| `POST /api/orders` with an extra `price: 1` | 201; the price is ignored and the database price is used |
| `GET /api/orders` (all orders) as a customer / as admin | 403 / 200 |
| Website: add 5 of one product | The cart holds 2 (the limit) |
| Website: checkout with a wrong phone / correct details | 400, form shown again / order saved |
| Website: `/admin` logged out / customer / admin | Redirect to login / redirect / 200 |
