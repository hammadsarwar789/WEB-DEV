const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../../models/User');
const apiAuth = require('../../middlewares/apiAuth');
const { makeToken } = require('../../utils/token');

// @route   POST api/auth
// @desc    Authenticate user & get token
// @access  Public
router.post('/', async (req, res) => {
  const { email, password } = req.body || {};
  try {
    const user = typeof email === 'string' ? await User.findOne({ email: email.trim().toLowerCase() }) : null;
    if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ msg: 'Invalid Credentials' });
    }
    res.json({ token: makeToken(user) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   POST api/auth/change-password
// @desc    Change the logged-in admin's password
// @access  Private/Admin
router.post('/change-password', apiAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  try {
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ msg: 'Current and new password are required' });
    }
    if (String(newPassword).length < 8) {
      return res.status(400).json({ msg: 'New password must be at least 8 characters long' });
    }
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    if (!(await bcrypt.compare(String(currentPassword), user.password))) {
      return res.status(400).json({ msg: 'Current password is incorrect' });
    }
    if (await bcrypt.compare(String(newPassword), user.password)) {
      return res.status(400).json({ msg: 'New password must be different from the current password' });
    }
    user.password = await bcrypt.hash(String(newPassword), await bcrypt.genSalt(10));
    await user.save();
    res.json({ msg: 'Password changed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

module.exports = router;
