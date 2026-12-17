const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// GET /api/products - all products
router.get('/', async (req, res) => {
  const products = await Product.find().select('-_id');
  res.json(products);
});

// GET /api/products/:id - one product
router.get('/:id', async (req, res) => {
  const product = await Product.findOne({ id: req.params.id }).select('-_id');
  if (!product) return res.status(404).json({ detail: `No product with id '${req.params.id}'` });
  res.json(product);
});

module.exports = router;
