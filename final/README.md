# Lab Final – LAMA store on Express, EJS and MongoDB

| | |
|---|---|
| **Name** | Muhammad Hammad Sarwar |
| **Roll number** | FA24-BCS-068 |
| **N** | 68 |
| **P** = (68 mod 5) + 8 | **11** products in the seed |
| **S** = (68 mod 4) + 4 | **4** products on one page |
| **L** = (68 mod 6) + 2 | **4**: stock 1 to 3 shows "Low stock" |

The three numbers are calculated in `config/numbers.js`.

## How to run

MongoDB must be running, and Node.js 22 is recommended.

1. Copy `.env.example` to `.env` and fill it in. The server stops with a message if one of the last three is missing:

| Variable | What it is |
|---|---|
| `PORT` | Port of the site (3000 if missing) |
| `MONGO_URI` | MongoDB address, e.g. `mongodb://127.0.0.1:27017/lama-final` |
| `ADMIN_PASSWORD` | Password for `/admin/login` |
| `SESSION_SECRET` | Any long random text; signs the session cookie |

2. Then:

```bash
npm install
npm run seed    # deletes all products, then inserts 11
npm start       # http://localhost:3000
```

## Routes

| Route | What it does |
|---|---|
| `GET /` | Home page; `q`, `category`, `sort` and `page` in the URL search, filter, sort and page the products |
| `GET /products/:id` | One product, or the 404 page |
| `GET /admin/login` | Admin login form |
| `POST /admin/login` | Checks the password; 401 if it is wrong |
| `POST /admin/logout` | Destroys the session |
| `GET /admin` | Redirects to `/admin/products` |
| `GET /admin/products` | Table of all products |
| `GET /admin/products/new` | Empty product form |
| `POST /admin/products` | Creates a product; 422 with all messages if it is not valid |
| `GET /admin/products/:id/edit` | Form filled with one product |
| `POST /admin/products/:id` | Saves the changes |
| `POST /admin/products/:id/delete` | Deletes a product |

Extra routes, adapted from my semester project (`web-app/`):

| Route | What it does |
|---|---|
| `GET /cart` | Cart page |
| `POST /cart/add/:id`, `/cart/update`, `/cart/remove`, `/cart/clear` | Change the cart (kept in a cookie) |
| `GET /checkout`, `POST /checkout` | Delivery form; saves the order and lowers the stock |
| `GET /account` | The customer's own orders |
| `GET` and `POST /auth/register`, `/auth/login` | Customer accounts |
| `POST /auth/logout` | Customer logout |
| `GET /admin/orders`, `GET /admin/orders/:id` | Orders, one order (admin only) |
| `POST /admin/orders/status/:id` | Changes the status of an order (admin only) |

Any other URL shows the 404 page.

## Files changed since the baseline commit

**New:** `FA24-BCS-068-final.pdf`, `.env.example`, `.gitignore`, `app.js`, `config/numbers.js`, `middleware/errors.js`, `middleware/locals.js`, `middleware/requireAdmin.js`, `middleware/requireUser.js`, `models/Order.js`, `models/Product.js`, `models/User.js`, `package-lock.json`, `package.json`, `public/css/cart-page.css`, `public/css/checkout.css`, `public/css/final.css`, `public/css/mega-menu.css`, `public/css/mini-cart.css`, `public/css/shop.css`, `public/js/shop.js`, `routes/account.js`, `routes/admin.js`, `routes/adminOrders.js`, `routes/auth.js`, `routes/cart.js`, `routes/checkout.js`, `routes/shop.js`, `seed.js`, `utils/cart.js`, `utils/format.js`, `utils/products.js`, `views/admin/login.ejs`, `views/admin/orders/details.ejs`, `views/admin/orders/index.ejs`, `views/admin/product-form.ejs`, `views/admin/products.ejs`, `views/auth/login.ejs`, `views/auth/register.ejs`, `views/error.ejs`, `views/index.ejs`, `views/partials/admin-nav.ejs`, `views/partials/category-row.ejs`, `views/partials/flash.ejs`, `views/partials/footer.ejs`, `views/partials/head.ejs`, `views/partials/header.ejs`, `views/partials/order-summary.ejs`, `views/partials/pagination.ejs`, `views/partials/product-card.ejs`, `views/partials/stock-label.ejs`, `views/product.ejs`, `views/shop/account.ejs`, `views/shop/cart.ejs`, `views/shop/checkout.ejs`, `screenshots/` (24 pictures)

**Moved** (`data.js` and `menu.js` were also changed): `assets/` to `public/assets/` (86 files, unchanged), `css/base.css` to `public/css/base.css`, `css/footer.css` to `public/css/footer.css`, `css/header.css` to `public/css/header.css`, `css/hero.css` to `public/css/hero.css`, `css/product-card.css` to `public/css/product-card.css`, `css/product.css` to `public/css/product.css`, `css/responsive.css` to `public/css/responsive.css`, `css/sections.css` to `public/css/sections.css`, `js/data.js` to `public/js/data.js`, `js/footer.js` to `public/js/footer.js`, `js/menu.js` to `public/js/menu.js`, `js/slider.js` to `public/js/slider.js`

**Changed:** `README.md`

**Removed:** `ANTIGRAVITY_BUILD_PLAN.md`, `FA24-BCS-068_Assignment2_Completion.pdf`, `css/cart.css`, `index.html`, `js/cart.js`, `js/main.js`, `js/product-page.js`, `js/products.js`, `js/quick-add.js`, `product.html`, the Assignment 2 screenshots

## Sources and AI tools

- The design (header, footer, colours, cards, CSS) is my own Assignment 2.
- The mega menu, cart, checkout, accounts and orders are adapted from my own semester project, `web-app/`.
- AI tool used: Claude (Claude Code). It wrote and tested the code in this folder at my direction, starting from my Assignment 2 and `web-app/`.
