// Public shop pages: the home page and the product page.
const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// GET / : home page with the products from the database
router.get('/', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1, _id: -1 });
  res.render('index', { title: 'LAMA RETAIL – Lama Retail', products });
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
