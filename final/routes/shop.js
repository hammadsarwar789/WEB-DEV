// Public shop pages: the home page and the product page.
const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { S } = require('../config/numbers'); // products per page

const router = express.Router();

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 }
};

// Puts a backslash before special regex characters, so a search for "(" looks for a real bracket
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Query values can be missing or repeated (?q=a&q=b gives an array), so only accept text
function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// GET /?q=&category=&sort=&page= : home page with search, filter, sort and pages
router.get('/', async (req, res) => {
  const q = text(req.query.q);
  const category = text(req.query.category);
  const sort = Object.hasOwn(SORTS, text(req.query.sort)) ? text(req.query.sort) : 'newest';

  // 1. Build the MongoDB filter
  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' }; // i = ignore upper/lower case
  if (category) filter.category = category;

  // 2. Count the matches, then keep the page number between 1 and the last page
  const total = await Product.countDocuments(filter);
  const totalPages = Math.max(Math.ceil(total / S), 1);
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), totalPages);

  // 3. MongoDB sorts, skips the earlier pages and returns only S products
  const products = await Product.find(filter)
    .sort(SORTS[sort])
    .skip((page - 1) * S)
    .limit(S);

  const categories = await Product.distinct('category');

  res.render('index', {
    title: 'LAMA RETAIL – Lama Retail',
    products, total, page, totalPages, categories, q, category, sort
  });
});

// GET /products/:id : one product
router.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  // An id like "abc" would make findById throw, so check it first
  const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;

  if (!product) {
    return res.status(404).render('error', {
      title: 'Product not found',
      message: 'This product does not exist or is no longer available.'
    });
  }

  // "You may also like": other products of the same category
  const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
  res.render('product', { title: `${product.name} – Lama Retail`, product, related });
});

module.exports = router;
