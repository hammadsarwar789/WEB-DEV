// Customer-facing API (for a mobile app or any other client). Mounted at /api/shop.
// The admin API lives in the other files in this folder.
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../../models/User');
const Category = require('../../models/Category');
const Product = require('../../models/Product');
const Order = require('../../models/Order');
const userAuth = require('../../middlewares/userAuth');
const { makeToken, publicUser } = require('../../utils/token');
const { PATTERNS, CITIES, MAX_PER_PRODUCT, shippingFor, escapeRegex } = require('../../utils/shop');

const MIN_PASSWORD_LENGTH = 8;
const PAGE_SIZE = 12;

// ---------- Accounts ----------

// @route   POST api/shop/register
// @desc    Create a customer account and log in. Body: { name, email, password }
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const name = String((req.body && req.body.name) || '').trim();
    const email = String((req.body && req.body.email) || '').trim().toLowerCase();
    const password = String((req.body && req.body.password) || '');
    if (!PATTERNS.name.test(name)) return res.status(400).json({ msg: 'Enter a name (letters only, at least 3)' });
    if (!PATTERNS.email.test(email)) return res.status(400).json({ msg: 'Enter a valid email' });
    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ msg: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long` });
    }
    if (await User.exists({ email })) return res.status(409).json({ msg: 'That email is already registered' });

    // role is always "user" here - nobody can register as admin
    const user = await User.create({ name, email, password: await bcrypt.hash(password, await bcrypt.genSalt(10)) });
    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   POST api/shop/login
// @desc    Log in and get a token plus the user's details
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = typeof email === 'string' ? await User.findOne({ email: email.trim().toLowerCase() }) : null;
    if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ msg: 'Invalid email or password' });
    }
    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   GET api/shop/me
// @desc    Who am I? (also checks that a saved token still works)
// @access  Private (any logged-in user)
router.get('/me', userAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(publicUser(user));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// ---------- Catalogue ----------

// @route   GET api/shop/home
// @desc    Everything the home screen needs in one call
// @access  Public
router.get('/home', async (req, res) => {
  try {
    const [categories, featured] = await Promise.all([
      Category.find().sort('sortOrder name'),
      Product.find({ featured: true }).populate('category', 'name slug').sort('createdAt').limit(10)
    ]);
    res.json({ categories, featured });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   GET api/shop/products?category=<slug>&search=<text>&page=<n>
// @desc    Product list with optional category filter, search and pagination
// @access  Public
router.get('/products', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) {
      const category = await Category.findOne({ slug: String(req.query.category) });
      if (!category) return res.json({ products: [], page: 1, totalPages: 0, total: 0 });
      filter.category = category._id;
    }
    if (req.query.search) {
      // escape regex characters so the search text is treated as plain text
      filter.name = { $regex: escapeRegex(String(req.query.search).trim().slice(0, 60)), $options: 'i' };
    }
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort('name color')
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE);
    res.json({ products, page, totalPages: Math.ceil(total / PAGE_SIZE), total });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   GET api/shop/products/:id
// @desc    One product (by id or slug)
// @access  Public
router.get('/products/:id', async (req, res) => {
  try {
    const query = mongoose.isValidObjectId(req.params.id) ? { _id: req.params.id } : { slug: req.params.id };
    const product = await Product.findOne(query).populate('category', 'name slug');
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// ---------- Orders ----------

// @route   POST api/shop/orders
// @desc    Place an order. Body: { items: [{ productId, size, quantity }],
//          shippingInfo: { fullName, phone, address, city } }. Prices come from the database.
// @access  Private (any logged-in user)
router.post('/orders', userAuth, async (req, res) => {
  try {
    const { items, shippingInfo } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ msg: 'Your cart is empty' });
    if (items.length > 50) return res.status(400).json({ msg: 'Too many items' });

    const info = shippingInfo || {};
    if (!PATTERNS.name.test(info.fullName || '')) return res.status(400).json({ msg: 'Enter a valid full name' });
    if (!PATTERNS.phone.test(info.phone || '')) return res.status(400).json({ msg: 'Enter a Pakistani mobile number, e.g. 0311-1234567' });
    if (!PATTERNS.address.test(info.address || '')) return res.status(400).json({ msg: 'Enter a street address (10 to 150 characters)' });
    if (!CITIES.includes(info.city)) return res.status(400).json({ msg: `City must be one of: ${CITIES.join(', ')}` });

    const perProduct = {};
    const orderItems = [];
    for (const item of items) {
      const quantity = parseInt(item && item.quantity, 10);
      if (!quantity || quantity < 1) return res.status(400).json({ msg: 'Quantity must be at least 1' });
      const product = mongoose.isValidObjectId(item.productId) ? await Product.findById(item.productId) : null;
      if (!product) return res.status(400).json({ msg: 'A product in your cart no longer exists' });
      const size = item.size || '';
      if (product.sizes.length > 0 && !product.sizes.includes(size)) {
        return res.status(400).json({ msg: `Size must be one of: ${product.sizes.join(', ')} for ${product.name}` });
      }
      perProduct[product.id] = (perProduct[product.id] || 0) + quantity;
      if (perProduct[product.id] > MAX_PER_PRODUCT) {
        return res.status(400).json({ msg: `At most ${MAX_PER_PRODUCT} of ${product.name} per order` });
      }
      orderItems.push({ product: product._id, name: product.name, color: product.color, size, quantity, price: product.price });
    }

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shipping = shippingFor(subtotal);
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      subtotal,
      shipping,
      total: subtotal + shipping,
      shippingInfo: { fullName: info.fullName, phone: info.phone, address: info.address, city: info.city }
    });
    res.status(201).json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   GET api/shop/orders
// @desc    The logged-in user's own orders, newest first
// @access  Private (any logged-in user)
router.get('/orders', userAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt');
    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

module.exports = router;
