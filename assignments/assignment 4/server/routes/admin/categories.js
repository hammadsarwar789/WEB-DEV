const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Category = require('../../models/Category');
const Product = require('../../models/Product');

const SORT_FIELDS = ['name', 'sortOrder', 'createdAt'];

function categoryFromForm(body) {
  return {
    name: String(body.name || '').trim(),
    description: String(body.description || '').trim(),
    bannerDesktop: String(body.bannerDesktop || '').trim(),
    bannerMobile: String(body.bannerMobile || '').trim(),
    bannerSubtitle: String(body.bannerSubtitle || '').trim(),
    sortOrder: parseInt(body.sortOrder, 10) || 0
  };
}

// List Categories with product counts and sorting
router.get('/', async (req, res, next) => {
  try {
    const sortField = SORT_FIELDS.includes(req.query.sort) ? req.query.sort : 'sortOrder';
    const sortOrder = req.query.order === 'desc' ? 'desc' : 'asc';
    const categories = await Category.find().sort({ [sortField]: sortOrder === 'desc' ? -1 : 1, name: 1 });
    const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
    const countOf = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));

    res.render('admin/categories/index', { title: 'Categories', categories, countOf, sortField, sortOrder });
  } catch (err) {
    next(err);
  }
});

// New Category Form
router.get('/new', (req, res) => {
  res.render('admin/categories/form', { title: 'New Category', category: null });
});

// Create Category
router.post('/', async (req, res) => {
  try {
    const data = categoryFromForm(req.body);
    if (!data.name) throw new Error('Name is required');
    await Category.create(data);
    req.flash('success', `Category "${data.name}" created`);
    res.redirect('/admin/categories');
  } catch (err) {
    req.flash('error', err.code === 11000 ? 'A category with this name already exists' : 'Error creating category: ' + err.message);
    res.redirect('/admin/categories/new');
  }
});

// Edit Category Form
router.get('/edit/:id', async (req, res, next) => {
  try {
    const category = mongoose.isValidObjectId(req.params.id) ? await Category.findById(req.params.id) : null;
    if (!category) {
      req.flash('error', 'Category not found');
      return res.redirect('/admin/categories');
    }
    res.render('admin/categories/form', { title: 'Edit Category', category });
  } catch (err) {
    next(err);
  }
});

// Update Category (save() so the slug follows a new name)
router.post('/edit/:id', async (req, res) => {
  try {
    const category = mongoose.isValidObjectId(req.params.id) ? await Category.findById(req.params.id) : null;
    if (!category) {
      req.flash('error', 'Category not found');
      return res.redirect('/admin/categories');
    }
    const data = categoryFromForm(req.body);
    if (!data.name) throw new Error('Name is required');
    category.set(data);
    await category.save();
    req.flash('success', 'Category updated');
    res.redirect('/admin/categories');
  } catch (err) {
    req.flash('error', err.code === 11000 ? 'A category with this name already exists' : 'Error updating category: ' + err.message);
    res.redirect(`/admin/categories/edit/${req.params.id}`);
  }
});

// Delete Category (only when no product uses it)
router.post('/delete/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.redirect('/admin/categories');
    const used = await Product.countDocuments({ category: req.params.id });
    if (used > 0) {
      req.flash('error', `This category still has ${used} product${used === 1 ? '' : 's'}. Move or delete them first.`);
      return res.redirect('/admin/categories');
    }
    await Category.findByIdAndDelete(req.params.id);
    req.flash('success', 'Category deleted');
    res.redirect('/admin/categories');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
