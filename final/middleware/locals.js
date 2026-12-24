// Values every EJS view can use.
const Product = require('../models/Product');
const { formatPrice } = require('../utils/format');
const { loadCart, MAX_PER_PRODUCT } = require('../utils/cart');
const { L } = require('../config/numbers');

// app.js copies these into app.locals. The error page can then always draw the header,
// even when something fails before the middleware below has finished.
const defaults = {
  formatPrice,
  L,
  MAX_PER_PRODUCT,
  isAdmin: false,
  user: null,
  flashSuccess: [],
  flashError: [],
  currentPath: '/cart',
  menuColumns: [],
  cart: { lines: [], count: 0, subtotal: 0, shipping: 0, total: 0 }
};

// Runs before every page and fills in the real values for this visitor
async function locals(req, res, next) {
  res.locals.isAdmin = Boolean(req.session.isAdmin);
  res.locals.user = req.session.user || null; // logged-in customer
  if (req.method === 'GET') res.locals.currentPath = req.originalUrl; // cart forms return here

  // Messages saved by the previous request; reading them also deletes them.
  // Visitors without a message are skipped, so they get no session or cookie.
  if (req.session.flash) {
    res.locals.flashSuccess = req.flash('success');
    res.locals.flashError = req.flash('error');
  }

  // "Shop by Category" menu: one column per category, up to 5 products in each
  const columns = [];
  const products = await Product.find({}, 'name color category').sort('category name');
  for (const product of products) {
    let column = columns.find((c) => c.category === product.category);
    if (!column) {
      column = { category: product.category, products: [] };
      columns.push(column);
    }
    if (column.products.length < 5) column.products.push(product);
  }
  res.locals.menuColumns = columns;

  res.locals.cart = await loadCart(req);
  next();
}

module.exports = { locals, defaults };
