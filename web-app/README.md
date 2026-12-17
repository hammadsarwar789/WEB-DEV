# web-app — LAMA Retail store on Express + EJS + MongoDB

**Muhammad Hammad Sarwar · FA24-BCS-068**

**Live site:** <https://lama-store-seven.vercel.app> · **API example:** <https://lama-store-seven.vercel.app/api/products>

My midterm site (the LAMA Retail replica in [`../midterm`](../midterm)) rebuilt on the course's MERN
`web-app` structure ([mua22/mern-fullstack-ecommerce-boilerplate](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/tree/main/web-app)):

- an Express server that renders the shop with **EJS**,
- data in **MongoDB** through **Mongoose** models,
- a **session-login admin panel** at `/admin`,
- a **JWT-protected REST API** at `/api`.

The look is the midterm's: the same CSS files, header, mega menu, hero video, product cards, footer and photos.
Products, categories, the cart, accounts and orders now come from the server instead of a JavaScript array and `localStorage`.

![Home page](docs/screenshots/home.png)

| Shop page | Product page |
|---|---|
| ![Shop](docs/screenshots/shop.png) | ![Product](docs/screenshots/product.png) |

| Checkout (server-side validation) | My account |
|---|---|
| ![Checkout](docs/screenshots/checkout.png) | ![My account](docs/screenshots/account.png) |

| Admin dashboard | Admin products |
|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Admin products](docs/screenshots/admin-products.png) |

## Features and where they are

| Feature | Code |
|---|---|
| Home page rows, shop search, sort, 12 products per page | `routes/index.js`, `routes/shop/index.js` |
| Cookie cart with a limit of 2 per product | `routes/shop/cart.js`, `utils/shop.js` |
| Checkout with regex validation; order saved in MongoDB | `routes/shop/checkout.js`, `models/Order.js` |
| Customer sees only their own orders | `routes/shop/account.js` |
| Register, log in, log out | `routes/auth/index.js`, `models/User.js` |
| Admin dashboard with totals and revenue | `routes/admin/index.js` |
| Create, read, update and delete products and categories | `routes/admin/products.js`, `routes/admin/categories.js` |
| Admin changes an order's status | `routes/admin/orders.js` |
| REST API with JWT | `routes/api/`, `middlewares/apiAuth.js`, `middlewares/userAuth.js` |
| Deployment as a serverless function | `api/index.js`, `vercel.json` |

## Course topics used

| Topic | Where |
|---|---|
| DOM, events, ES6 class, `localStorage` | `public/js/` |
| Regular expressions and JSON | `utils/shop.js` (`PATTERNS`, `readCart`, `writeCart`) |
| Promises, `async` / `await`, `Promise.all` | every route; `routes/admin/index.js` |
| Routing, `params`, `query`, `body` | `routes/` |
| Status codes | `routes/api/`, 404 and error handlers in `app.js` |
| Cookies and sessions | `app.js`, `utils/shop.js`, `routes/auth/index.js` |
| Middleware: built-in, third-party and custom | `app.js`, `middlewares/` |
| MongoDB and Mongoose: schemas, references, `populate`, hooks, aggregation | `models/`, `routes/admin/` |
| Templates: layouts, partials, escaped output | `views/` |
| REST, JWT, bcrypt, roles | `routes/api/`, `utils/token.js`, `middlewares/` |
| Web security | [Security notes](#security-notes) |
| Deployment and environment variables | `vercel.json`, `config/` |

## What changed from the midterm

| Midterm (static HTML + JS) | web-app (Express + EJS + MongoDB) |
|---|---|
| `index.html`, `product.html`, `checkout.html` | `views/index.ejs`, `views/shop/*.ejs`, one shared `views/layout.ejs` |
| Header and footer copied into every page | `views/partials/header.ejs` and `footer.ejs` |
| Products in `js/data.js` | `Product` and `Category` collections; first fill from `data/catalogue.json` |
| "Shop by Category" mega menu typed by hand (K = 5 columns) | One column per category in the database, listing its products |
| Cards built by `js/products.js` | `views/partials/product-card.ejs`, rendered on the server |
| Cart in JavaScript / `localStorage` | Cart in a cookie; prices are always read from the database |
| Limit of 2 per product (N = 68 → (68 mod 4) + 2) | The same limit, checked on the server (`utils/shop.js`) |
| Checkout form checked with HTML5 only | HTML5 checks, then the same regular expressions again on the server; the order is saved |
| – | Register, log in and log out (bcrypt + sessions), and a "My account" page listing your orders |
| – | Admin panel for products (photo upload), categories and orders (status), plus change password |
| – | REST API with JWT, and `postman_collection.json` |

## Run it on your computer

**Requirements:** Node.js 20.19+ (22 LTS recommended) and MongoDB running locally.

```bash
cd web-app
npm install
node seed.js        # sample data: 5 categories, 23 products, 2 accounts (wipes the local database first)
npm run dev         # http://localhost:5000  (or: npm start)
```

| Role | Email | Password (local seed only) |
|---|---|---|
| Admin | `admin@example.com` | `password123` |
| Customer | `user@example.com` | `password123` |

You can skip `seed.js`. When the server starts with an empty database, it adds the catalogue by itself (no accounts).

## Project structure

```text
web-app/
├── config/             default.json + custom-environment-variables.json (env vars override the file)
├── data/catalogue.json the LAMA catalogue: 5 categories (with homepage banners) and 23 products
├── docs/screenshots/
├── middlewares/        logger (method, URL, status, time), global (flash, user, menu, cart),
│                       auth (session: ensureAuthenticated / ensureAdmin), apiAuth (JWT, admin), userAuth (JWT, any user)
├── models/             User, Category, Product (name + colour → slug, sizes, images, featured), Order
├── public/             the midterm's css/, assets/ (photos, banners, hero video), js/, and uploads/products/
├── routes/
│   ├── index.js        home page: "New" row (featured) + a row per category that has a banner
│   ├── auth/           register / login / logout
│   ├── shop/           shop + category + product pages, cart, checkout, my account
│   ├── admin/          dashboard, products, categories, orders, change password (EJS admin)
│   └── api/            JWT REST API (admin) + shop.js (customer API)
├── utils/              cart and price helpers, photo upload, JWT helper, start-up setup
├── views/              layout.ejs, admin-layout.ejs, partials/, shop/, auth/, admin/
├── postman_collection.json
├── seed.js
├── app.js              the Express app: middleware order and route mounting
├── api/index.js        the same app as a Vercel serverless function
├── vercel.json
└── server.js           connects to MongoDB, prepares the data, then listens on a port
```

### How a request flows (`app.js`)

1. The request logger, then body parsers and static files from `public/`.
2. Cookies, then the session (stored in MongoDB with `connect-mongo`).
3. The global middleware: flash messages, the current user, menu categories and the cart.
4. Shop routes (`/`, `/shop`, `/product/:slug`, `/cart`, `/checkout`, `/account`, `/auth`), then admin routes (`/admin`, guarded by `ensureAdmin`), then API routes (`/api`).
5. A JSON 404 for unknown `/api` routes, the 404 page for everything else, and an error handler.

## Pages

| URL | What |
|---|---|
| `/` | Hero video, "New" row, Shoes / Jackets & Coats / Sweaters & Cardigans / Bags rows with banners |
| `/shop?q=&sort=&page=` | All products: search, sort (featured, price, name), 12 per page |
| `/shop/category/:slug` | One category |
| `/product/:slug` | Photos, sizes, quantity (max 2), description, "You may also like" |
| `/cart` | Change quantities, remove, empty, order summary (free shipping from Rs. 2,500, otherwise Rs. 250) |
| `/checkout` | Log in first, then contact and delivery form; places the order |
| `/account` | My orders with their status, and log out |
| `/auth/login`, `/auth/register` | Accounts (password at least 8 characters, stored as a bcrypt hash) |
| `/admin` | Dashboard, products, categories, orders and change password (admins only) |

## REST API

Base URL `/api`. Protected routes need the header `x-auth-token: <TOKEN>`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth` | – | Admin log in, returns `{ token }` |
| POST | `/api/auth/change-password` | admin | `currentPassword`, `newPassword` |
| GET | `/api/products` | – | All products (`?featured=true` for featured only) |
| GET | `/api/products/:id` | – | One product |
| POST | `/api/products` | admin | JSON or multipart: `name`, `color`, `price`, `category`, `sizes`, `description`, `featured`, `imageUrls`, files in `images` |
| PUT | `/api/products/:id` | admin | Change any of those fields |
| DELETE | `/api/products/:id` | admin | Delete |
| GET | `/api/categories` | – | All categories |
| POST | `/api/categories` | admin | `name`, `description`, `bannerDesktop`, `bannerMobile`, `bannerSubtitle`, `sortOrder` |
| DELETE | `/api/categories/:id` | admin | Delete (refused with 409 while it still has products) |
| GET | `/api/orders` · `/api/orders/:id` | admin | Orders |
| PUT | `/api/orders/:id/status` | admin | `pending` / `shipped` / `delivered` / `cancelled` |
| POST | `/api/shop/register` · `/api/shop/login` | – | Customer account, returns `{ token, user }` |
| GET | `/api/shop/me` | user | Current user |
| GET | `/api/shop/home` | – | `{ categories, featured }` |
| GET | `/api/shop/products?category=&search=&page=` | – | `{ products, page, totalPages, total }` |
| GET | `/api/shop/products/:idOrSlug` | – | One product |
| POST | `/api/shop/orders` | user | `items: [{ productId, size, quantity }]`, `shippingInfo: { fullName, phone, address, city }` |
| GET | `/api/shop/orders` | user | My orders |

Status codes:

- **200 / 201**: success.
- **400**: invalid input (also a wrong password on `/api/auth`).
- **401**: no token, an invalid or expired token, or a wrong password on `/api/shop/login`.
- **403**: you are logged in but not an admin.
- **404**: not found.
- **409**: duplicate, or the category is still in use.

Import `postman_collection.json` into Postman and set `baseUrl`. The login requests save their token for the requests after them.

## Checks

There is no automated test suite. On 17 December 2026 I ran these requests against a freshly seeded local database,
and all of them gave the expected result:

| Check | Result |
|---|---|
| Home, shop search and sort, category and product pages | 200 |
| Unknown page | 404 |
| `/admin` and `/checkout` when logged out | Redirect to login |
| `/admin` as a customer | Redirect, access denied |
| Add 5 of one product to the cart | Cart holds 2 (the limit) |
| Checkout with a wrong phone number | 400, the form is shown again |
| Checkout with an extra `price=1&total=1` in the form | Ignored; order saved with the database price |
| Website login with a wrong password | 401 |
| All admin pages as admin | 200 |
| Admin changes an order to shipped | The customer sees "shipped" in My account |
| `/api/orders` with no token / customer token / admin token | 401 / 403 / 200 |
| API: create, duplicate, update, delete, read deleted product | 201 / 409 / 200 / 200 / 404 |
| API: delete a category that still has products | 409 |

## Put it online for free (Vercel + MongoDB Atlas, no card needed)

`api/index.js` runs the same Express app (`app.js`) as a Vercel serverless function. `vercel.json` makes Vercel:
- serve `public/` straight from its CDN,
- send every other request to that function.

**1. Database: MongoDB Atlas (free M0 cluster)**

1. Create a free **M0** cluster.
2. Add a database user under *Database Access*.
3. Under *Network Access*, allow `0.0.0.0/0`.
4. Copy the connection string, with the database name added before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/lama-store?retryWrites=true&w=majority`

**2. App: Vercel (Hobby plan, free)**

1. Sign up at <https://vercel.com> with GitHub, then **Add New → Project** and import `WEB-DEV`.
2. Set **Root Directory** to `web-app`. Leave Framework Preset as **Other** and the build settings empty.
3. Under **Environment Variables**, add:
   - `LAMA_MONGO_URI`: the Atlas string from step 1.
   - `LAMA_ADMIN_EMAIL` and `LAMA_ADMIN_PASSWORD`: the first admin account, created on the first request.
   - Optional: `LAMA_JWT_SECRET` and `LAMA_SESSION_SECRET`. If they are missing, private keys are derived from the connection string.
4. Click **Deploy**. The first request fills the empty database with the catalogue. Every `git push` redeploys.

**Forgot the admin password?** Run this on your computer; it asks for the email and a new password:

```bash
LAMA_MONGO_URI="mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/lama-store?retryWrites=true&w=majority" node reset-admin.js
```

Limits:
- The first request after a quiet period takes a few seconds.
- Vercel cannot keep uploaded files, so the admin product form asks for **photo links** instead of uploads there.
  Uploads still work locally and on hosts with a disk.

## Security notes

- Passwords are bcrypt hashes. Login takes the same time for an unknown email and for a wrong password.
- A new session is started at login, so an old session ID cannot be reused (session fixation).
- Cookies are `httpOnly` and `SameSite=Lax`, and `Secure` in production. Log out is a POST request.
- Prices and totals are always calculated from the database. A tampered cart cookie or API body cannot change them.
- Every form is checked again on the server. EJS escapes all output with `<%= %>`.
- After login you are only sent to a page on this site (`?next=` cannot point to another site).
- Uploads must be images of at most 5 MB. A product's old photos are deleted when it is edited or deleted.
- In production the JWT and session secrets come from `LAMA_JWT_SECRET` and `LAMA_SESSION_SECRET`, or are derived from the secret database connection string. The app never uses the example values from `config/default.json` in production.

## Known limits and next steps

- The pages are rendered with EJS; there is no React front end. The REST API could serve one.
- Cash on delivery only: no online payment and no stock count.
- No limit on login attempts, no `helmet` security headers and no CSRF token (the app relies on `SameSite=Lax` cookies and POST).
- The newsletter form and the currency selector work only in the browser: the email is not saved and prices do not change.
- Many links in the WOMAN / MAN style top menu are placeholders from the midterm. "Shop by Category" uses real data.
