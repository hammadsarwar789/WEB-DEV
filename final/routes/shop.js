// Public shop pages: the home page and the product page.
const express = require('express');
const Product = require('../models/Product');
const { findProduct, productNotFound } = require('../utils/products');
const { S } = require('../config/numbers'); // products per page

const router = express.Router();

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 }
};

// The category banners of the home page, as in my Assignment 2
const BANNERS = [
  { file: 'shoes', category: 'Shoes', subtitle: 'WEARING NOW' },
  { file: 'jackets', category: 'Jackets & Coats' },
  { file: 'sweaters', category: 'Sweaters & Cardigans' },
  { file: 'bags', category: 'Bags' }
];

// Puts a backslash before special regex characters, so a search for "(" looks for a real bracket
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Query values can be missing or repeated (?q=a&q=b gives an array), so only accept text.
// The invisible null character (%00) is removed, because MongoDB does not allow it in a search.
function text(value) {
  return typeof value === 'string' ? value.replaceAll('\0', '').trim() : '';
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

  // 4. Under the grid: a banner per category, with its newest 5 products on the plain home page.
  // Search results, one category and later pages show only the banners.
  const plainHome = !q && !category && page === 1;
  const rows = await Promise.all(
    BANNERS.map(async (banner) => ({
      ...banner,
      products: plainHome ? await Product.find({ category: banner.category }).sort(SORTS.newest).limit(5) : []
    }))
  );

  res.render('index', {
    title: 'LAMA RETAIL – Lama Retail',
    products, total, page, totalPages, categories, q, category, sort, rows
  });
});

// GET /products/:id : one product
router.get('/products/:id', async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) return productNotFound(res);

  // "You may also like": other products of the same category
  const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
  res.render('product', { title: `${product.name} – Lama Retail`, product, related });
});

module.exports = router;
