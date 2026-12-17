const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Product = require('../../models/Product');
const Category = require('../../models/Category');
const User = require('../../models/User');
const Order = require('../../models/Order');

router.get('/', async (req, res, next) => {
  try {
    const [productCount, categoryCount, userCount, orderCount, revenue, latestOrders] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      User.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.find().populate('user', 'name email').sort('-createdAt').limit(5)
    ]);

    res.render('admin/dashboard', {
      title: 'Dashboard',
      productCount,
      categoryCount,
      userCount,
      orderCount,
      revenue: revenue.length ? revenue[0].total : 0,
      latestOrders
    });
  } catch (err) {
    next(err);
  }
});

const MIN_PASSWORD_LENGTH = 8;

// Change password page
router.get('/change-password', (req, res) => {
  res.render('admin/change-password', { title: 'Change Password', minLength: MIN_PASSWORD_LENGTH });
});

// Change password handler
router.post('/change-password', async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  try {
    if (!currentPassword || !newPassword || !confirmPassword) {
      req.flash('error', 'All fields are required.');
      return res.redirect('/admin/change-password');
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      req.flash('error', `New password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return res.redirect('/admin/change-password');
    }
    if (newPassword !== confirmPassword) {
      req.flash('error', 'New password and confirmation do not match.');
      return res.redirect('/admin/change-password');
    }

    const user = await User.findById(req.session.user._id);
    if (!user) {
      req.flash('error', 'User account not found. Please log in again.');
      return res.redirect('/auth/login');
    }
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      req.flash('error', 'Current password is incorrect.');
      return res.redirect('/admin/change-password');
    }
    if (await bcrypt.compare(newPassword, user.password)) {
      req.flash('error', 'New password must be different from the current password.');
      return res.redirect('/admin/change-password');
    }

    user.password = await bcrypt.hash(newPassword, await bcrypt.genSalt(10));
    await user.save();
    req.flash('success', 'Your password has been changed.');
    res.redirect('/admin/change-password');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
