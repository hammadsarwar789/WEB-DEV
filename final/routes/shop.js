// Public shop pages: the home page and the product page.
const express = require('express');
const router = express.Router();

// GET / : home page
router.get('/', (req, res) => {
  res.render('index', { title: 'LAMA RETAIL – Lama Retail' });
});

// GET /products/:id : product page
router.get('/products/:id', (req, res) => {
  res.render('product', { title: 'Product – Lama Retail' });
});

module.exports = router;
