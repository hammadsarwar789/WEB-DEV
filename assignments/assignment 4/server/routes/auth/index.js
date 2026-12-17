const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../../models/User');
const { PATTERNS, safeNext } = require('../../utils/shop');

const MIN_PASSWORD_LENGTH = 8;
// Compared against when the email is unknown, so both failures take the same time
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

// Start a fresh session for the user (stops session fixation), then go on
function logIn(req, user, done) {
  req.session.regenerate((err) => {
    if (err) return done(err);
    req.session.user = { _id: user.id, name: user.name, email: user.email, role: user.role };
    req.session.save(done);
  });
}

// Login Page
router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect(safeNext(req.query.next, '/account'));
  res.render('auth/login', { title: 'Login', next: safeNext(req.query.next, ''), form: {} });
});

// Register Page
router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect(safeNext(req.query.next, '/account'));
  res.render('auth/register', { title: 'Create account', next: safeNext(req.query.next, ''), form: {}, errors: {} });
});

// Register Handle
router.post('/register', async (req, res, next) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const confirm = String(req.body.confirmPassword || '');
  const nextUrl = safeNext(req.body.next, '');

  const errors = {};
  if (!PATTERNS.name.test(name)) errors.name = 'Enter your name (letters only, at least 3).';
  if (!PATTERNS.email.test(email)) errors.email = 'Enter a valid email, e.g. name@example.com.';
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  else if (password !== confirm) errors.confirmPassword = 'The two passwords do not match.';

  try {
    if (!errors.email && (await User.exists({ email }))) {
      errors.email = 'That email is already registered. Log in instead.';
    }
    if (Object.keys(errors).length > 0) {
      return res.status(400).render('auth/register', { title: 'Create account', next: nextUrl, form: { name, email }, errors });
    }

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
    // role is always "user" here - nobody can register as admin
    const user = await User.create({ name, email, password: hashedPassword });

    logIn(req, user, (err) => {
      if (err) return next(err);
      req.flash('success', `Welcome to LAMA, ${user.name}! Your account is ready.`);
      res.redirect(nextUrl || '/account');
    });
  } catch (err) {
    next(err);
  }
});

// Login Handle
router.post('/login', async (req, res, next) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const nextUrl = safeNext(req.body.next, '');

  try {
    const user = await User.findOne({ email });
    const isMatch = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);
    if (!user || !isMatch) {
      res.locals.error_msg = ['Incorrect email or password'];
      return res.status(401).render('auth/login', { title: 'Login', next: nextUrl, form: { email } });
    }

    logIn(req, user, (err) => {
      if (err) return next(err);
      req.flash('success', `Welcome back, ${user.name}`);
      res.redirect(nextUrl || (user.role === 'admin' ? '/admin' : '/account'));
    });
  } catch (err) {
    next(err);
  }
});

// Logout Handle (POST, so another site cannot log you out with a link)
router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

module.exports = router;
