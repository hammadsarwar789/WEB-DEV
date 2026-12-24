// Admin pages. app.js mounts this router at /admin, so '/login' here means /admin/login.
const express = require('express');
const requireAdmin = require('../middleware/requireAdmin');
const Product = require('../models/Product');

const router = express.Router();

// GET /admin/login : login form
router.get('/login', (req, res) => {
  if (req.session.isAdmin) return res.redirect('/admin/products');
  res.render('admin/login', { title: 'Admin login', error: '' });
});

// POST /admin/login : check the password
router.post('/login', (req, res, next) => {
  const correct = process.env.ADMIN_PASSWORD;
  // If ADMIN_PASSWORD is not set, nobody can log in
  if (!correct || req.body?.password !== correct) {
    return res.status(401).render('admin/login', { title: 'Admin login', error: 'Wrong password' });
  }

  // New session id at login, so an id someone knew before the login is useless
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.isAdmin = true;
    res.redirect('/admin/products');
  });
});

// Every route below this line needs a logged-in admin
router.use(requireAdmin);

// POST /admin/logout : delete the session on the server
router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/admin/login');
  });
});

// GET /admin : shortcut
router.get('/', (req, res) => res.redirect('/admin/products'));

// GET /admin/products : all products
router.get('/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1, _id: -1 });
  res.render('admin/products', { title: 'Products', products });
});

module.exports = router;
