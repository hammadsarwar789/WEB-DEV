// Runs before every page. Whatever is put in res.locals can be used in every EJS view.
const Product = require('../models/Product');
const { formatPrice } = require('../utils/format');
const { L } = require('../config/numbers');

module.exports = async (req, res, next) => {
  res.locals.formatPrice = formatPrice;
  res.locals.L = L;
  res.locals.isAdmin = Boolean(req.session.isAdmin);

  // Messages saved by the previous request; reading them also deletes them.
  // Visitors without a message are skipped, so they get no session or cookie.
  const hasFlash = Boolean(req.session.flash);
  res.locals.flashSuccess = hasFlash ? req.flash('success') : [];
  res.locals.flashError = hasFlash ? req.flash('error') : [];
  res.locals.menuColumns = []; // default, so the error page can still draw the header

  // "Shop by Category" menu: one column per category, up to 5 products in each
  const products = await Product.find({}, 'name color category').sort('category name');
  for (const product of products) {
    let column = res.locals.menuColumns.find((c) => c.category === product.category);
    if (!column) {
      column = { category: product.category, products: [] };
      res.locals.menuColumns.push(column);
    }
    if (column.products.length < 5) column.products.push(product);
  }
  next();
};
