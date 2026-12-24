// Entry point: npm start runs this file.
require('dotenv').config({ quiet: true }); // copies the values in .env into process.env

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const cookieParser = require('cookie-parser');
const shopRoutes = require('./routes/shop');
const adminRoutes = require('./routes/admin');
const cartRoutes = require('./routes/cart');
const checkoutRoutes = require('./routes/checkout');
const accountRoutes = require('./routes/account');
const authRoutes = require('./routes/auth');
const { locals, defaults } = require('./middleware/locals');
const { notFound, errorHandler } = require('./middleware/errors');

// Stop now if a setting is missing, instead of showing a 500 error on every page
const missing = ['MONGO_URI', 'SESSION_SECRET', 'ADMIN_PASSWORD'].filter((name) => !process.env[name]?.trim());
if (missing.length) {
  console.error(`Missing in .env: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env and fill in every value.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// EJS: res.render('index') looks for views/index.ejs
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
Object.assign(app.locals, defaults); // values every view can rely on

// CSS, images and browser scripts: /css/base.css is served from public/css/base.css
app.use(express.static(path.join(__dirname, 'public')));

// Form data: puts the fields of a POST form in req.body
app.use(express.urlencoded({ extended: false }));

// Session: the browser only keeps a signed id in a cookie, the data stays on the server
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false, // no cookie until something is stored
    cookie: { httpOnly: true, sameSite: 'lax' } // httpOnly: browser JavaScript cannot read it
  })
);
app.use(cookieParser()); // fills req.cookies (the cart is a cookie)
app.use(flash()); // adds req.flash(), needs the session

// Data every page needs (header menu, cart, flash messages)
app.use(locals);

// Pages
app.use('/', shopRoutes);
app.use('/admin', adminRoutes);
app.use('/cart', cartRoutes);
app.use('/checkout', checkoutRoutes);
app.use('/account', accountRoutes);
app.use('/auth', authRoutes);

// Must stay last: 404 page, then the error handler
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB first, then start listening
mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Check that MongoDB is running and that MONGO_URI in .env is correct.');
    process.exit(1);
  });
