const express = require('express');
const router = express.Router();
const Order = require('../../models/Order');
const { ensureAuthenticated } = require('../../middlewares/auth');
const { writeCart, PATTERNS, CITIES } = require('../../utils/shop');

// Checks the form with the same regular expressions as Assignment 3. Returns { field: message }.
function validate(body) {
  const errors = {};
  if (!PATTERNS.name.test(body.fullName || '')) errors.fullName = 'Enter your full name (letters only, at least 3).';
  if (!PATTERNS.phone.test(body.phone || '')) errors.phone = 'Use a Pakistani mobile number, e.g. 0311-1234567.';
  if (!PATTERNS.address.test(body.address || '')) errors.address = 'Enter your street address (10 to 150 characters).';
  if (!CITIES.includes(body.city)) errors.city = 'Choose a city from the list.';
  return errors;
}

router.get('/', ensureAuthenticated, (req, res) => {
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

// Place the order. Prices come from the database (via res.locals.cart), never from the form.
router.post('/', ensureAuthenticated, async (req, res, next) => {
  try {
    const cart = res.locals.cart;
    if (cart.lines.length === 0) {
      req.flash('error', 'Your cart is empty');
      return res.redirect('/cart');
    }

    const form = {
      fullName: String(req.body.fullName || '').trim(),
      phone: String(req.body.phone || '').trim(),
      address: String(req.body.address || '').trim(),
      city: String(req.body.city || '')
    };
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      return res.status(400).render('shop/checkout', { title: 'Checkout', cities: CITIES, form, errors });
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
