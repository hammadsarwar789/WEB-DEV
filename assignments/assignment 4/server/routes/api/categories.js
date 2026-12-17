const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Category = require('../../models/Category');
const Product = require('../../models/Product');
const apiAuth = require('../../middlewares/apiAuth');

// @route   GET api/categories
// @desc    Get all categories (menu order)
// @access  Public
router.get('/', async (req, res) => {
  try {
    res.json(await Category.find().sort('sortOrder name'));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   POST api/categories
// @desc    Create a category. Body: name, description, bannerDesktop, bannerMobile, bannerSubtitle, sortOrder
// @access  Private/Admin
router.post('/', apiAuth, async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.name || !String(b.name).trim()) return res.status(400).json({ msg: 'Name is required' });
    const category = await Category.create({
      name: String(b.name).trim(),
      description: b.description,
      bannerDesktop: b.bannerDesktop,
      bannerMobile: b.bannerMobile,
      bannerSubtitle: b.bannerSubtitle,
      sortOrder: parseInt(b.sortOrder, 10) || 0
    });
    res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ msg: 'A category with this name already exists' });
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   DELETE api/categories/:id
// @desc    Delete a category that has no products
// @access  Private/Admin
router.delete('/:id', apiAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ msg: 'Category not found' });
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ msg: 'Category not found' });
    const used = await Product.countDocuments({ category: category._id });
    if (used > 0) return res.status(409).json({ msg: `Category still has ${used} product(s)` });
    await category.deleteOne();
    res.json({ msg: 'Category removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

module.exports = router;
