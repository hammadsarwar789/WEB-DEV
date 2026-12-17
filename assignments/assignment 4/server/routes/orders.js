const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const auth = require('../middlewares/auth');
const { text, checkOrder, sendProblems } = require('../utils/validate');

const FREE_SHIPPING_FROM = 2500;
const SHIPPING_FEE = 250;

// What the browser gets: everything except the internal _id and userId
function publicOrder(order) {
  const { _id, userId, ...data } = order.toObject();
  return { id: order.id, ...data };
}

// POST /api/orders - the cart becomes an order of the logged-in user
router.post('/', auth, async (req, res) => {
  const body = req.body || {};
  if (sendProblems(res, checkOrder(body))) return;

  // The browser sends only ids, sizes and quantities. Names and prices come from the database.
  const ids = body.items.map((item) => item.productId);
  const products = await Product.find({ id: { $in: ids } });

  const items = [];
  for (const { productId, size, quantity } of body.items) {
    const product = products.find((p) => p.id === productId);
    if (!product) return res.status(400).json({ detail: `Unknown product '${productId}'` });
    if (!product.sizes.includes(size)) {
      return res.status(400).json({ detail: `Size '${size}' is not available for ${product.name}` });
    }
    items.push({
      productId,
      name: product.name,
      color: product.color,
      size,
      price: product.price,
      quantity,
      lineTotal: product.price * quantity
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const { fullName, email, phone, address, city } = body.shipping;

  const order = await Order.create({
    orderNumber: 'LAMA-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
    userId: req.user._id,
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    shippingAddress: {
      fullName: text(fullName),
      email: text(email),
      phone: text(phone),
      address: text(address),
      city: text(city)
    }
  });
  res.status(201).json(publicOrder(order));
});

// GET /api/orders - only the logged-in user's own orders, newest first
router.get('/', auth, async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort('-createdAt').limit(50);
  res.json(orders.map(publicOrder));
});

module.exports = router;
