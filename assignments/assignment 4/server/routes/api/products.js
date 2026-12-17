const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Product = require('../../models/Product');
const apiAuth = require('../../middlewares/apiAuth');
const { receiveImages, uploadedPaths, removeLocalImages, productFromForm } = require('../../utils/upload');

function badId(req, res) {
  if (mongoose.isValidObjectId(req.params.id)) return false;
  res.status(404).json({ msg: 'Product not found' });
  return true;
}

// @route   GET api/products
// @desc    Get all products (add ?featured=true for featured products only)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const filter = req.query.featured === 'true' ? { featured: true } : {};
    const products = await Product.find(filter).populate('category', 'name slug').sort('name color');
    res.json(products);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   GET api/products/:id
// @desc    One product
// @access  Public
router.get('/:id', async (req, res) => {
  if (badId(req, res)) return;
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   POST api/products
// @desc    Create a product. JSON or multipart form: name, color, price, category, sizes, description,
//          featured, imageUrls (one per line) and/or image files in "images"
// @access  Private/Admin
router.post('/', apiAuth, async (req, res) => {
  try {
    const uploadError = await receiveImages(req, res);
    if (uploadError) return res.status(400).json({ msg: uploadError });
    const body = { ...req.body, sizes: [].concat(req.body.sizes || []).join(','), imageUrls: [].concat(req.body.imageUrls || []).join('\n') };
    const { data, error } = productFromForm(body, uploadedPaths(req));
    if (error) {
      removeLocalImages(uploadedPaths(req));
      return res.status(400).json({ msg: error });
    }
    if (!mongoose.isValidObjectId(data.category)) return res.status(400).json({ msg: 'Unknown category' });
    if (data.images.length === 0) delete data.images;
    const product = await Product.create(data);
    res.status(201).json(product);
  } catch (err) {
    removeLocalImages(uploadedPaths(req));
    if (err.code === 11000) return res.status(409).json({ msg: 'A product with this name and colour already exists' });
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   PUT api/products/:id
// @desc    Update any of the fields above (fields that are not sent stay the same)
// @access  Private/Admin
router.put('/:id', apiAuth, async (req, res) => {
  if (badId(req, res)) return;
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    const uploadError = await receiveImages(req, res);
    if (uploadError) return res.status(400).json({ msg: uploadError });

    const b = req.body || {};
    const merged = {
      name: b.name !== undefined ? b.name : product.name,
      color: b.color !== undefined ? b.color : product.color,
      price: b.price !== undefined ? b.price : product.price,
      category: b.category !== undefined ? b.category : String(product.category),
      description: b.description !== undefined ? b.description : product.description,
      sizes: [].concat(b.sizes !== undefined ? b.sizes : product.sizes).join(','),
      featured: b.featured !== undefined ? b.featured : product.featured,
      imageUrls: [].concat(b.imageUrls !== undefined ? b.imageUrls : product.images).join('\n')
    };
    const { data, error } = productFromForm(merged, uploadedPaths(req));
    if (error) return res.status(400).json({ msg: error });
    if (data.images.length === 0) data.images = [Product.FALLBACK_IMAGE];

    const dropped = product.images.filter((img) => !data.images.includes(img));
    product.set(data);
    await product.save();
    removeLocalImages(dropped);
    res.json(product);
  } catch (err) {
    removeLocalImages(uploadedPaths(req));
    if (err.code === 11000) return res.status(409).json({ msg: 'A product with this name and colour already exists' });
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   DELETE api/products/:id
// @desc    Delete a product
// @access  Private/Admin
router.delete('/:id', apiAuth, async (req, res) => {
  if (badId(req, res)) return;
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    await product.deleteOne();
    removeLocalImages(product.images);
    res.json({ msg: 'Product removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

module.exports = router;
