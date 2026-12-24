// Admin orders, mounted at /admin/orders after requireAdmin (see routes/admin.js)
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');

const STATUSES = Order.schema.path('status').enumValues;

// List all orders (optionally one status)
router.get('/', async (req, res, next) => {
  try {
    const status = STATUSES.includes(req.query.status) ? req.query.status : '';
    const orders = await Order.find(status ? { status } : {})
      .populate('user', 'name email')
      .sort('-createdAt');
    res.render('admin/orders/index', { title: 'Orders', orders, status, statuses: STATUSES });
  } catch (err) {
    next(err);
  }
});

// Order details
router.get('/:id', async (req, res, next) => {
  try {
    const order = mongoose.isValidObjectId(req.params.id)
      ? await Order.findById(req.params.id).populate('user', 'name email').populate('items.product', 'name')
      : null;
    if (!order) {
      return res.status(404).render('error', { title: 'Order not found', message: 'This order does not exist.' });
    }
    res.render('admin/orders/details', { title: `Order #${order.id.slice(-6).toUpperCase()}`, order, statuses: STATUSES });
  } catch (err) {
    next(err);
  }
});

// Update order status
router.post('/status/:id', async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!STATUSES.includes(status) || !mongoose.isValidObjectId(req.params.id)) {
      req.flash('error', 'Invalid status');
      return res.redirect('/admin/orders');
    }
    await Order.findByIdAndUpdate(req.params.id, { status });
    req.flash('success', `Order status changed to ${status}`);
    res.redirect(`/admin/orders/${req.params.id}`);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
