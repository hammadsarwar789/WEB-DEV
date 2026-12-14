const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Product = require('../../models/Product');
const { readCart, writeCart, countOfProduct, safeNext, MAX_PER_PRODUCT } = require('../../utils/shop');

// Where to go after a cart form: the "back" field the page sent, else the cart page
function backTo(req) {
  return safeNext(req.body && req.body.back, '/cart');
}

// Cart page (res.locals.cart is filled by middlewares/global.js)
router.get('/', (req, res) => {
  res.render('shop/cart', { title: 'Your Cart' });
});

// Add to cart: body { size, quantity, back }
router.post('/add/:id', async (req, res, next) => {
  try {
    const productId = req.params.id;
    const product = mongoose.isValidObjectId(productId) ? await Product.findById(productId) : null;
    if (!product) {
      req.flash('error', 'That product is no longer available');
      return res.redirect(backTo(req));
    }

    const size = (req.body && req.body.size) || '';
    if (product.sizes.length > 0 && !product.sizes.includes(size)) {
      req.flash('error', 'Please choose a size');
      return res.redirect(backTo(req));
    }

    const cart = readCart(req);
    const wanted = Math.max(parseInt(req.body && req.body.quantity, 10) || 1, 1);
    const room = MAX_PER_PRODUCT - countOfProduct(cart, productId);
    if (room <= 0) {
      req.flash('error', `Limit reached: you can add ${product.name} at most ${MAX_PER_PRODUCT} times`);
      return res.redirect(backTo(req));
    }
    const quantity = Math.min(wanted, room);

    const line = cart.find((item) => item.productId === productId && item.size === size);
    if (line) line.quantity += quantity;
    else cart.push({ productId, size, quantity });
    writeCart(res, cart);

    const note = quantity < wanted ? ` (only ${quantity} more allowed - limit is ${MAX_PER_PRODUCT})` : '';
    req.flash('success', `${product.name}${size ? ' (' + size + ')' : ''} added to your cart${note}`);
    res.redirect(backTo(req));
  } catch (err) {
    next(err);
  }
});

// Change the quantity of one line: body { key: "productId|size", quantity }
router.post('/update', (req, res) => {
  const { key, quantity } = req.body || {};
  const cart = readCart(req);
  const line = cart.find((item) => `${item.productId}|${item.size}` === key);
  if (line) {
    const others = countOfProduct(cart, line.productId) - line.quantity;
    const n = parseInt(quantity, 10);
    if (n <= 0) {
      cart.splice(cart.indexOf(line), 1);
    } else if (n > 0) {
      line.quantity = Math.min(n, MAX_PER_PRODUCT - others);
      if (line.quantity < n) req.flash('error', `You can have at most ${MAX_PER_PRODUCT} of one product`);
      if (line.quantity <= 0) cart.splice(cart.indexOf(line), 1);
    }
    writeCart(res, cart);
  }
  res.redirect(backTo(req));
});

// Remove one line
router.post('/remove', (req, res) => {
  const key = req.body && req.body.key;
  const cart = readCart(req).filter((item) => `${item.productId}|${item.size}` !== key);
  writeCart(res, cart);
  req.flash('success', 'Item removed from cart');
  res.redirect(backTo(req));
});

// Empty the cart
router.post('/clear', (req, res) => {
  writeCart(res, []);
  req.flash('success', 'Your cart is now empty');
  res.redirect('/cart');
});

module.exports = router;
