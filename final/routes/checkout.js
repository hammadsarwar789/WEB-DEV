const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const requireUser = require('../middleware/requireUser');
const { writeCart, PATTERNS, CITIES } = require('../utils/cart');

// Checks the form with the same regular expressions as Assignment 3. Returns { field: message }.
function validate(body) {
  const errors = {};
  if (!PATTERNS.name.test(body.fullName || '')) errors.fullName = 'Enter your full name (letters only, at least 3).';
  if (!PATTERNS.phone.test(body.phone || '')) errors.phone = 'Use a Pakistani mobile number, e.g. 0311-1234567.';
  if (!PATTERNS.address.test(body.address || '')) errors.address = 'Enter your street address (10 to 150 characters).';
  if (!CITIES.includes(body.city)) errors.city = 'Choose a city from the list.';
  return errors;
}

router.get('/', requireUser, (req, res) => {
  if (res.locals.cart.lines.length === 0) {
    req.flash('error', 'Your cart is empty');
    return res.redirect('/cart');
  }
  res.render('shop/checkout', {
    title: 'Checkout',
    cities: CITIES,
    form: { fullName: req.session.user.name },
    errors: {}
  });
});

// Takes the ordered pieces out of stock. "stock: $gte" and "$inc" happen in one step in MongoDB,
// so two customers cannot both buy the last piece. Returns the name of a sold-out product, or null.
async function takeFromStock(lines) {
  for (let i = 0; i < lines.length; i++) {
    const { product, quantity } = lines[i];
    const result = await Product.updateOne({ _id: product._id, stock: { $gte: quantity } }, { $inc: { stock: -quantity } });
    if (result.modifiedCount === 0) {
      await putBack(lines.slice(0, i)); // undo the lines that did work
      return product.name;
    }
  }
  return null;
}

async function putBack(lines) {
  for (const { product, quantity } of lines) {
    await Product.updateOne({ _id: product._id }, { $inc: { stock: quantity } });
  }
}

// Place the order. Prices come from the database (via res.locals.cart), never from the form.
router.post('/', requireUser, async (req, res, next) => {
  try {
    const cart = res.locals.cart;
    if (cart.lines.length === 0) {
      req.flash('error', 'Your cart is empty');
      return res.redirect('/cart');
    }

    const body = req.body || {};
    const form = {
      fullName: String(body.fullName || '').trim(),
      phone: String(body.phone || '').trim(),
      address: String(body.address || '').trim(),
      city: String(body.city || '')
    };
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      return res.status(400).render('shop/checkout', { title: 'Checkout', cities: CITIES, form, errors });
    }

    const soldOut = await takeFromStock(cart.lines);
    if (soldOut) {
      req.flash('error', `Sorry, there is not enough stock of ${soldOut} left`);
      return res.redirect('/cart');
    }

    const order = await Order.create({
      user: req.session.user._id,
      items: cart.lines.map((line) => ({
        product: line.product._id,
        name: line.product.name,
        color: line.product.color,
        size: line.size,
        quantity: line.quantity,
        price: line.product.price
      })),
      subtotal: cart.subtotal,
      shipping: cart.shipping,
      total: cart.total,
      shippingInfo: form
    }).catch(async (err) => {
      await putBack(cart.lines); // the order was not saved, so return the stock
      throw err;
    });

    // Clear cart cookie
    writeCart(res, []);
    req.flash('success', `Thank you! Order #${order.id.slice(-6).toUpperCase()} has been placed.`);
    res.redirect('/account');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
