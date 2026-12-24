// Admin pages. app.js mounts this router at /admin, so '/login' here means /admin/login.
const express = require('express');
const adminOrderRoutes = require('./adminOrders');
const requireAdmin = require('../middleware/requireAdmin');
const Product = require('../models/Product');
const { findProduct, productNotFound } = require('../utils/products');

const router = express.Router();

// Form text -> product fields. Spaces around every value are removed first, because
// Mongoose turns " " into the number 0, but "" into "no value" (so "required" works).
function productFromForm(body) {
  // A field the request does not have stays undefined, so an edit leaves it unchanged
  const field = (name) => (body[name] === undefined ? undefined : String(body[name]).trim());
  const list = (name, separator) => (field(name) || '').split(separator).map((item) => item.trim()).filter(Boolean);

  return {
    name: field('name'),
    price: field('price'),
    category: field('category'),
    image: field('image'),
    description: field('description'),
    stock: field('stock') || undefined, // empty: the default (10) or the old value is used
    color: field('color'),
    sizes: list('sizes', ','),
    morePhotos: list('morePhotos', '\n')
  };
}

// Mongoose validation error -> list of messages for the form
function errorMessages(err) {
  return Object.values(err.errors).map((e) =>
    e.name === 'CastError' ? `${e.path[0].toUpperCase()}${e.path.slice(1)} is not valid (a ${e.kind.toLowerCase()} is needed)` : e.message
  );
}

// Used for "new" and "edit". form = the values to show in the fields
function renderForm(res, { title, action, form, errors = [] }) {
  res.status(errors.length ? 422 : 200).render('admin/product-form', {
    title, action, form, errors, categories: Product.CATEGORIES
  });
}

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

router.use('/orders', adminOrderRoutes);

// GET /admin : shortcut
router.get('/', (req, res) => res.redirect('/admin/products'));

// GET /admin/products : all products
router.get('/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1, _id: -1 });
  res.render('admin/products', { title: 'Products', products });
});

// GET /admin/products/new : empty form
router.get('/products/new', (req, res) => {
  renderForm(res, { title: 'Add product', action: '/admin/products', form: {} });
});

// POST /admin/products : create
router.post('/products', async (req, res) => {
  const body = req.body || {};
  try {
    await Product.create(productFromForm(body));
  } catch (err) {
    if (err.name !== 'ValidationError') throw err; // not the user's mistake -> 500 page
    return renderForm(res, { title: 'Add product', action: '/admin/products', form: body, errors: errorMessages(err) });
  }
  // Post/redirect/get: refreshing the next page does not send the form again
  req.flash('success', 'Product created');
  res.redirect('/admin/products');
});

// GET /admin/products/:id/edit : form filled with the product
router.get('/products/:id/edit', async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) return productNotFound(res);

  const form = {
    ...product.toObject(),
    sizes: product.sizes.join(', '),
    morePhotos: product.morePhotos.join('\n')
  };
  renderForm(res, { title: 'Edit product', action: `/admin/products/${product.id}`, form });
});

// POST /admin/products/:id : save the changes
router.post('/products/:id', async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) return productNotFound(res);

  const body = req.body || {};
  const changes = productFromForm(body);
  try {
    // findByIdAndUpdate stops at the first value of a wrong type (price "abc"),
    // so check everything first to be able to show every message
    await new Product(changes).validate();
    await Product.findByIdAndUpdate(product.id, changes, { runValidators: true });
  } catch (err) {
    if (err.name !== 'ValidationError') throw err;
    return renderForm(res, { title: 'Edit product', action: `/admin/products/${product.id}`, form: body, errors: errorMessages(err) });
  }
  req.flash('success', 'Product updated');
  res.redirect('/admin/products');
});

// POST /admin/products/:id/delete : remove
router.post('/products/:id/delete', async (req, res) => {
  const product = await findProduct(req.params.id);
  if (!product) return productNotFound(res);

  await product.deleteOne();
  req.flash('success', 'Product deleted');
  res.redirect('/admin/products');
});

module.exports = router;
