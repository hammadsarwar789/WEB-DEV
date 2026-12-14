const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Order = require('../../models/Order');
const apiAuth = require('../../middlewares/apiAuth');

const STATUSES = Order.schema.path('status').enumValues;

// @route   GET api/orders
// @desc    Get all orders, newest first
// @access  Private/Admin
router.get('/', apiAuth, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort('-createdAt');
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   GET api/orders/:id
// @desc    Get order by ID
// @access  Private/Admin
router.get('/:id', apiAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ msg: 'Order not found' });
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ msg: 'Order not found' });
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   PUT api/orders/:id/status
// @desc    Update order status. Body: { status: pending | shipped | delivered | cancelled }
// @access  Private/Admin
router.put('/:id/status', apiAuth, async (req, res) => {
  try {
    const status = req.body && req.body.status;
    if (!STATUSES.includes(status)) return res.status(400).json({ msg: `Status must be one of: ${STATUSES.join(', ')}` });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ msg: 'Order not found' });
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' });
    if (!order) return res.status(404).json({ msg: 'Order not found' });
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

module.exports = router;
