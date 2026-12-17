const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Product = require('../../models/Product');
const Category = require('../../models/Category');
const { escapeRegex } = require('../../utils/shop');
const { receiveImages, uploadedPaths, removeLocalImages, productFromForm } = require('../../utils/upload');

const SORT_FIELDS = ['name', 'price', 'createdAt', 'color'];

// List Products with search, pagination and sorting
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = 10;
    const sortField = SORT_FIELDS.includes(req.query.sort) ? req.query.sort : 'createdAt';
    const sortOrder = req.query.order === 'desc' ? 'desc' : 'asc';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
    const filter = q ? { name: { $regex: escapeRegex(q), $options: 'i' } } : {};

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / limit);
    const products = await Product.find(filter)
      .populate('category')
      .sort({ [sortField]: sortOrder === 'desc' ? -1 : 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.render('admin/products/index', {
      title: 'Products',
      products,
      totalProducts,
      currentPage: page,
      totalPages,
      sortField,
      sortOrder,
      q
    });
  } catch (err) {
    next(err);
  }
});

// New Product Form
router.get('/new', async (req, res, next) => {
  try {
    const categories = await Category.find().sort('sortOrder name');
    res.render('admin/products/form', { title: 'New Product', product: null, categories, form: {} });
  } catch (err) {
    next(err);
  }
});

// Create Product (multipart form: fields + up to 5 images)
router.post('/', async (req, res, next) => {
  try {
    const uploadError = await receiveImages(req, res);
    if (uploadError) {
      req.flash('error', uploadError);
      return res.redirect('/admin/products/new');
    }
    const { data, error } = productFromForm(req.body, uploadedPaths(req));
    if (error) {
      removeLocalImages(uploadedPaths(req));
      req.flash('error', error);
      return res.redirect('/admin/products/new');
    }
    if (data.images.length === 0) delete data.images; // use the model's placeholder

    const product = await Product.create(data);
    req.flash('success', `Product "${product.name}" created`);
    res.redirect('/admin/products');
  } catch (err) {
    removeLocalImages(uploadedPaths(req));
    if (err.code === 11000) {
      req.flash('error', 'A product with this name and colour already exists');
      return res.redirect('/admin/products/new');
    }
    next(err);
  }
});

// Edit Product Form
router.get('/edit/:id', async (req, res, next) => {
  try {
    const product = mongoose.isValidObjectId(req.params.id) ? await Product.findById(req.params.id) : null;
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/admin/products');
    }
    const categories = await Category.find().sort('sortOrder name');
    res.render('admin/products/form', { title: 'Edit Product', product, categories, form: {} });
  } catch (err) {
    next(err);
  }
});

// Update Product. New uploads are added in front of the image list in the textarea.
router.post('/edit/:id', async (req, res, next) => {
  const back = `/admin/products/edit/${req.params.id}`;
  try {
    const product = mongoose.isValidObjectId(req.params.id) ? await Product.findById(req.params.id) : null;
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/admin/products');
    }
    const uploadError = await receiveImages(req, res);
    if (uploadError) {
      req.flash('error', uploadError);
      return res.redirect(back);
    }
    const { data, error } = productFromForm(req.body, uploadedPaths(req));
    if (error) {
      removeLocalImages(uploadedPaths(req));
      req.flash('error', error);
      return res.redirect(back);
    }
    if (data.images.length === 0) data.images = [Product.FALLBACK_IMAGE];

    const dropped = product.images.filter((img) => !data.images.includes(img));
    product.set(data);
    await product.save(); // save() (not findByIdAndUpdate) so the slug is rebuilt
    removeLocalImages(dropped);

    req.flash('success', `Product "${product.name}" updated`);
    res.redirect('/admin/products');
  } catch (err) {
    removeLocalImages(uploadedPaths(req));
    if (err.code === 11000) {
      req.flash('error', 'A product with this name and colour already exists');
      return res.redirect(back);
    }
    next(err);
  }
});

// Delete Product
router.post('/delete/:id', async (req, res, next) => {
  try {
    const product = mongoose.isValidObjectId(req.params.id) ? await Product.findById(req.params.id) : null;
    if (product) {
      await product.deleteOne();
      removeLocalImages(product.images);
      req.flash('success', `Product "${product.name}" deleted`);
    }
    res.redirect('/admin/products');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
