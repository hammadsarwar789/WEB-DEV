const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Home page: hero video, the "New" row (featured products) and one row per category that has a banner
router.get('/', async (req, res, next) => {
  try {
    // Featured products are chosen in the admin panel (Products > Edit > Featured)
    const featuredProducts = await Product.find({ featured: true }).sort('createdAt').limit(10);

    // "categories" is already available in every view (see middlewares/global.js)
    const rows = [];
    for (const category of res.locals.categories) {
      if (!category.bannerDesktop) continue;
      const products = await Product.find({ category: category._id }).sort('createdAt').limit(10);
      const total = await Product.countDocuments({ category: category._id });
      if (products.length) rows.push({ category, products, total });
    }

    res.render('index', {
      title: 'LAMA Retail | A Theory of Company',
      featuredProducts,
      rows
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
