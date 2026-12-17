const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middlewares/auth');
const { createToken } = require('../utils/token');
const { text, checkRegister, checkLogin, sendProblems } = require('../utils/validate');

// Compared against when the email is unknown, so both failures take the same time
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

// The fields that are safe to send to the browser (never the password hash)
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

// POST /api/auth/register - create an account
router.post('/register', async (req, res) => {
  const body = req.body || {};
  if (sendProblems(res, checkRegister(body))) return;

  try {
    const user = await User.create({
      name: text(body.name),
      email: text(body.email),
      passwordHash: await bcrypt.hash(body.password, 10)
    });
    res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (err) {
    // 11000 = duplicate value in a unique field
    if (err.code === 11000) return res.status(409).json({ detail: 'An account with this email already exists' });
    throw err;
  }
});

// POST /api/auth/login - check the password and return a token
router.post('/login', async (req, res) => {
  const body = req.body || {};
  if (sendProblems(res, checkLogin(body))) return;

  const user = await User.findOne({ email: text(body.email).toLowerCase() });
  const isMatch = await bcrypt.compare(body.password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !isMatch) return res.status(401).json({ detail: 'Wrong email or password' });

  res.json({ token: createToken(user), user: publicUser(user) });
});

// GET /api/auth/me - who does this token belong to?
router.get('/me', auth, (req, res) => {
  res.json(publicUser(req.user));
});

module.exports = router;
