const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const requireUser = require('../middleware/requireUser');

// My account: the logged-in customer's own orders, newest first
router.get('/', requireUser, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.session.user._id }).sort('-createdAt');
    res.render('shop/account', { title: 'My account', orders });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
