// Used by both the shop and the admin routes.
const mongoose = require('mongoose');
const Product = require('../models/Product');

// The product, or null when the id is invalid (like "abc") or unknown
async function findProduct(id) {
  return mongoose.isValidObjectId(id) ? Product.findById(id) : null;
}

function productNotFound(res) {
  res.status(404).render('error', {
    title: 'Product not found',
    message: 'This product does not exist or is no longer available.'
  });
}

module.exports = { findProduct, productNotFound };
