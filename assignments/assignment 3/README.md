# LAMA Retail Replica – Assignment 3: Cart, Validation and Live Data

**Student:** Muhammad Hammad Sarwar – FA24-BCS-068

**Reference site:** same reference site as Assignment 2 – Lama Retail Pakistan, <https://pk.lamaretail.com/>.

This takes the static pages from Assignment 2 and makes them work with plain JavaScript (no framework):
a working cart, a cart page, a checkout form with regular-expression validation, and products loaded
from `products.json` with the Fetch API.

> **Note:** Educational replica – brand assets belong to Lama Retail.

---

## How to run

`products.json` is loaded with `fetch()`, and browsers block `fetch()` for pages opened straight from disk
(`file://`). Open the site through any local web server, for example:

- VS Code: right-click `index.html` → **Open with Live Server**, or
- a terminal in this folder: `python3 -m http.server 8000`, then open <http://localhost:8000/>.

If the products cannot be loaded, the page shows a message instead of an empty grid.

---

## What was implemented

| Requirement | How it is done | Files |
|---|---|---|
| **Working "Add to Cart"** that updates the cart count in the header | Every product card's **+** button opens the size picker, and the product page has its own Add to Cart form. Both fire a `cart:add` event. `cart.js` adds the item to an in-memory array (a copy is kept in `localStorage` so every page sees the same cart), updates the number on the header cart icon, and opens the cart drawer. | `js/cart.js`, `js/quick-add.js`, `js/product-page.js` |
| **Cart page** `cart.html`: list items, change quantity, remove, running total | `js/cart-page.js` rebuilds the list with `map()` every time the cart changes. Quantities change with − / + or by typing (1–10; going below 1 removes the item). Remove uses `filter()`. Item count, subtotal, shipping and total come from `reduce()`. | `cart.html`, `js/cart-page.js`, `js/cart.js`, `css/cart-page.css` |
| **Checkout form** (name, email, phone, address) with regex validation | `js/checkout.js` tests each field with a regular expression (table below). A field is checked when you leave it, then on every keystroke. **Place order** checks everything: if anything is wrong the order is blocked, each bad field gets a red border and message, an error summary appears at the top, and the first bad field gets the focus. | `checkout.html`, `js/checkout.js` |
| **Product data from `products.json`** via the Fetch API | The 25 products were moved out of `js/data.js` into `products.json`. `LAMA_DATA.loadProducts()` fetches it once at page load; the homepage rows, the product page and "You may also like" are all built from that JSON. | `products.json`, `js/data.js`, `js/main.js`, `js/product-page.js` |

### Regular expressions used at checkout

| Field | Regular expression | Accepts | Rejects |
|---|---|---|---|
| Full name | `^[A-Za-z][A-Za-z .'-]{2,49}$` | `Muhammad Hammad Sarwar` | `H`, `123` |
| Email | `^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$` | `name@example.com`, `a.b@uni.edu.pk` | `hammad@gmail`, `x y@z.com` |
| Phone | `^(?:\+92\|0)3\d{2}-?\d{7}$` | `0311-1234567`, `03111234567`, `+923111234567` | `12345`, `0411-1234567` |
| Address | `^(?=.*[A-Za-z])[A-Za-z0-9\s,.#/-]{10,150}$` | `House 12, Street 4, Model Town` | `short`, empty |
| City | `^[A-Za-z][A-Za-z ]+$` (on the chosen option) | `Lahore` | nothing chosen |

---

## Files

| File | What it is |
|---|---|
| `index.html`, `product.html` | Pages from Assignment 2; the cart drawer now has **View cart** and its **Check Out** button opens `checkout.html` |
| `cart.html` | New: cart page |
| `checkout.html` | New: checkout page |
| `products.json` | New: the 25 products (id, name, price, colour, sizes, images, row) |
| `js/data.js` | Changed: product array removed; `loadProducts()` (Fetch API) and `showLoadError()` added |
| `js/main.js`, `js/product-page.js` | Changed: wait for `loadProducts()` before rendering |
| `js/cart.js` | Rewritten: cart array, add / set quantity / remove / clear, totals, header badge, drawer, `cart:changed` event |
| `js/cart-page.js`, `js/checkout.js` | New: the cart page and the checkout validation |
| `css/cart-page.css` | New: styles for the cart and checkout pages |
| Other `js/` and `css/` files, `assets/` | Unchanged from Assignment 2 |
| `screenshots/` | Screenshots used in the PDF |
| `FA24-BCS-068_Assignment3_Completion.pdf` | Completion PDF |

---

## Screenshots

| Homepage built from `products.json` | Add to Cart: header count and drawer |
|:---:|:---:|
| <img src="screenshots/a3-1-home-grid-from-json.png" width="380" alt="Homepage product row rendered from products.json"> | <img src="screenshots/a3-2-product-added-badge.png" width="380" alt="Product page after Add to Cart with the cart drawer open"> |

| Cart page (desktop) | Cart page (phone) |
|:---:|:---:|
| <img src="screenshots/a3-3-cart-page-desktop.png" width="380" alt="Cart page with three items and the order summary"> | <img src="screenshots/a3-4-cart-page-phone.png" width="180" alt="Cart page at 375px"> |

| Checkout blocked by validation | Order placed |
|:---:|:---:|
| <img src="screenshots/a3-5-checkout-errors.png" width="380" alt="Checkout with invalid fields highlighted"> | <img src="screenshots/a3-6-checkout-success.png" width="380" alt="Order confirmation"> |

---

## Course topics used

| Topic | Where |
|---|---|
| Array methods `map`, `filter`, `reduce` | `js/cart-page.js`, `js/cart.js` |
| DOM and events | `js/product-page.js`, `js/quick-add.js`, `js/cart.js` |
| Regular expressions | `js/checkout.js` |
| JSON, Fetch API, promises | `products.json`, `js/data.js` |
| `localStorage` | `js/cart.js` |

## Checks

Run again in a browser on 17 December 2026; all gave the expected result, with no console messages:

| Check | Result |
|---|---|
| Choose size M and quantity 2, then Add to Cart | Header count shows 2 |
| Open `cart.html` | 2 items, Rs.19,900.00 |
| Press **+** on the cart page | 3 items, total Rs.29,850.00 |
| Place order with a bad email and phone and the other fields empty | Blocked: 5 messages and an error summary |
| Place order with valid details | Confirmation shown, header count 0, cart empty |

## Known limits

- The order is only shown on the page. Nothing is saved or emailed: saving orders comes in [Assignment 4](../assignment%204).
- Prices are in the browser, so a user could change them. From Assignment 4 on, the server looks them up.

**Next step:** [Assignment 4](../assignment%204) replaces `products.json` with an API and a database.
