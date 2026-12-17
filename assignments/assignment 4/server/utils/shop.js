// Small helpers shared by the routes and views: prices, the cookie cart and form checks.
const mongoose = require('mongoose');
const Product = require('../models/Product');

// Midterm rule (N = 68): each product may be in the cart at most (68 mod 4) + 2 = 2 times
const MAX_PER_PRODUCT = (68 % 4) + 2;

// Free shipping from Rs. 2,500, otherwise Rs. 250
const FREE_SHIPPING_FROM = 2500;
const SHIPPING_FEE = 250;

const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar'];

// Same regular expressions as the Assignment 3 checkout
const PATTERNS = {
  name: /^[A-Za-z][A-Za-z .'-]{2,49}$/,
  email: /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/,
  phone: /^(?:\+92|0)3\d{2}-?\d{7}$/,
  address: /^(?=.*[A-Za-z])[A-Za-z0-9\s,.#/-]{10,150}$/
};

// 9950 -> "Rs.9,950.00"
function formatPrice(n) {
  const value = Number(n) || 0;
  return 'Rs.' + value.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function shippingFor(subtotal) {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
}

// ---------- Cookie cart: [{ productId, size, quantity }] ----------

const CART_COOKIE = 'cart';
const CART_COOKIE_OPTIONS = { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: true, sameSite: 'lax' };

// The cookie comes from the browser, so read it defensively and drop anything malformed
function readCart(req) {
  try {
    const raw = req.cookies && req.cookies[CART_COOKIE];
    const list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return [];
    return list
      .filter((item) => item && mongoose.isValidObjectId(item.productId))
      .map((item) => ({
        productId: String(item.productId),
        size: typeof item.size === 'string' ? item.size.slice(0, 10) : '',
        quantity: Math.min(Math.max(parseInt(item.quantity, 10) || 1, 1), MAX_PER_PRODUCT)
      }))
      .slice(0, 50);
  } catch (err) {
    return [];
  }
}

function writeCart(res, cart) {
  if (cart.length === 0) return res.clearCookie(CART_COOKIE);
  res.cookie(CART_COOKIE, JSON.stringify(cart), CART_COOKIE_OPTIONS);
}

// How many of this product (all sizes together) are already in the cart
function countOfProduct(cart, productId) {
  return cart.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.quantity, 0);
}

// Turn the cookie into lines with real product data and prices from the database
async function loadCart(req) {
  const cart = readCart(req);
  const ids = [...new Set(cart.map((item) => item.productId))];
  const products = ids.length ? await Product.find({ _id: { $in: ids } }) : [];
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines = [];
  for (const item of cart) {
    const product = byId.get(item.productId);
    if (!product) continue; // deleted since it was added
    lines.push({
      key: `${item.productId}|${item.size}`,
      product,
      size: item.size,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = shippingFor(subtotal);
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    shipping,
    total: subtotal + shipping
  };
}

// Only allow redirects to a path on this site (stops "?next=https://evil.example")
function safeNext(value, fallback = '/') {
  return typeof value === 'string' && /^\/(?!\/)[\w\-/.?=&%]*$/.test(value) ? value : fallback;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  MAX_PER_PRODUCT,
  FREE_SHIPPING_FROM,
  SHIPPING_FEE,
  CITIES,
  PATTERNS,
  formatPrice,
  shippingFor,
  readCart,
  writeCart,
  countOfProduct,
  loadCart,
  safeNext,
  escapeRegex
};
