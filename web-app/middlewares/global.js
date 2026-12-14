const Category = require('../models/Category');
const Product = require('../models/Product');
const { loadCart, formatPrice, MAX_PER_PRODUCT } = require('../utils/shop');
const { UPLOADS_ENABLED } = require('../utils/upload');

module.exports = async (req, res, next) => {
  // 1. Custom flash messages (no extra library): req.flash(type, msg) to add, req.flash(type) to read.
  //    Looks the store up on every call, because logging in replaces req.session with a new one.
  req.flash = function (type, message) {
    if (message) {
      if (!req.session.flash) req.session.flash = {};
      if (!req.session.flash[type]) req.session.flash[type] = [];
      req.session.flash[type].push(message);
    } else {
      // Reading never creates anything, so visitors without messages get no stored session
      const messages = (req.session.flash && req.session.flash[type]) || [];
      if (messages.length) req.session.flash[type] = [];
      return messages;
    }
  };
  res.locals.success_msg = req.flash('success');
  res.locals.error_msg = req.flash('error');

  // 2. Current user and helpers every view can use
  res.locals.user = req.session.user || null;
  res.locals.formatPrice = formatPrice;
  res.locals.MAX_PER_PRODUCT = MAX_PER_PRODUCT;
  res.locals.uploadsEnabled = UPLOADS_ENABLED;
  res.locals.currentPath = req.path;
  res.locals.title = 'LAMA Retail';

  // The admin pages use their own layout, without the shop menu and cart
  if (req.path.startsWith('/admin')) return next();

  try {
    // 3. Categories for the "Shop by Category" mega menu (one column per category, its products under it)
    const categories = await Category.find().sort('sortOrder name');
    const products = await Product.find({}, 'name color slug category').sort('name');
    res.locals.categories = categories;
    res.locals.menuColumns = categories.map((category) => ({
      category,
      products: products.filter((p) => String(p.category) === category.id).slice(0, 5)
    }));

    // 4. Cart for the header badge and the mini cart
    res.locals.cart = await loadCart(req);
  } catch (err) {
    console.error(err);
    res.locals.categories = [];
    res.locals.menuColumns = [];
    res.locals.cart = { lines: [], count: 0, subtotal: 0, shipping: 0, total: 0 };
  }

  next();
};
