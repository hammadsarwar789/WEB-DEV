// The Express app: settings, middleware order and routes. server.js starts it on a port;
// api/index.js runs the same app as a Vercel serverless function.
const path = require('path');

const express = require('express');
const mongoose = require('mongoose');
const expressLayouts = require('express-ejs-layouts');
const config = require('./utils/config');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const { getSecret } = require('./utils/secrets');

// Middlewares
const logger = require('./middlewares/logger');
const globalMiddleware = require('./middlewares/global');
const { ensureAdmin } = require('./middlewares/auth');
const setup = require('./utils/setup');

// Routes
const indexRoutes = require('./routes/index');
const shopRoutes = require('./routes/shop/index');
const authRoutes = require('./routes/auth/index');
const cartRoutes = require('./routes/shop/cart');
const checkoutRoutes = require('./routes/shop/checkout');
const accountRoutes = require('./routes/shop/account');
const adminIndexRoutes = require('./routes/admin/index');
const adminProductRoutes = require('./routes/admin/products');
const adminCategoryRoutes = require('./routes/admin/categories');
const adminOrderRoutes = require('./routes/admin/orders');

// API Routes
const apiAuthRoutes = require('./routes/api/auth');
const apiProductRoutes = require('./routes/api/products');
const apiCategoryRoutes = require('./routes/api/categories');
const apiOrderRoutes = require('./routes/api/orders');
const apiShopRoutes = require('./routes/api/shop');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// Configuration
const MONGO_URI = config.get('mongoURI');

// Vercel and most hosts put a proxy in front of the app; needed for secure cookies
app.set('trust proxy', 1);

// Set up EJS and Layouts
app.use(expressLayouts);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layout'); // default layout is views/layout.ejs

// 1. Request logger first, so every request (static files too) is logged
app.use(logger);

// 2. Body parsers and static files
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: isProduction ? '7d' : 0 }));

// 3. The REST API may be called from other sites (Postman, a mobile app)
app.use('/api', cors());

// 4. Cookies and session (sessions are stored in MongoDB so a restart does not log everyone out)
app.use(cookieParser());
app.use(
  session({
    secret: getSecret('sessionSecret'),
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGO_URI, ttl: 7 * 24 * 60 * 60 }),
    cookie: { httpOnly: true, sameSite: 'lax', secure: isProduction, maxAge: 7 * 24 * 60 * 60 * 1000 }
  })
);

// 5. Global middleware: flash messages, current user, categories, cart (not needed by the API)
app.use((req, res, next) => (req.path.startsWith('/api/') ? next() : globalMiddleware(req, res, next)));

// Admin pages use views/admin-layout.ejs
app.use('/admin', (req, res, next) => {
  res.locals.layout = 'admin-layout';
  next();
});

// Mount Routes
app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/cart', cartRoutes);
app.use('/checkout', checkoutRoutes);
app.use('/account', accountRoutes);
app.use('/', shopRoutes);

// Admin Routes (session login, admins only)
app.use('/admin', ensureAdmin, adminIndexRoutes);
app.use('/admin/products', ensureAdmin, adminProductRoutes);
app.use('/admin/categories', ensureAdmin, adminCategoryRoutes);
app.use('/admin/orders', ensureAdmin, adminOrderRoutes);

// Assignment 4 asks for these exact addresses. They run the same code as /api/shop/...
const shopApi = (url) => (req, res, next) => {
  req.url = url;
  apiShopRoutes(req, res, next);
};
app.post('/api/auth/register', shopApi('/register'));
app.post('/api/auth/login', shopApi('/login'));
app.post('/api/orders', shopApi('/orders'));

// API Route Registration (JWT in the x-auth-token header)
app.use('/api/auth', apiAuthRoutes);
app.use('/api/products', apiProductRoutes);
app.use('/api/categories', apiCategoryRoutes);
app.use('/api/orders', apiOrderRoutes);
app.use('/api/shop', apiShopRoutes);

// Unknown API route -> JSON 404
app.use('/api', (req, res) => {
  res.status(404).json({ msg: 'API route not found' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page not found' });
});

// Error handler (e.g. a bad file upload or a broken JSON body)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({ msg: status === 500 ? 'Server Error' : err.message });
  }
  res.status(status).render('404', {
    title: status === 500 ? 'Something went wrong' : 'Request error',
    message: status === 500 ? 'Please try again in a moment.' : err.message
  });
});

// Connect to MongoDB and prepare the data once (later calls reuse the same promise)
let readyPromise = null;
function ready() {
  if (!readyPromise) {
    readyPromise = mongoose
      .connect(MONGO_URI)
      .then(async () => {
        console.log('MongoDB connected successfully');
        await setup();
      })
      .catch((err) => {
        readyPromise = null; // try again on the next request
        throw err;
      });
  }
  return readyPromise;
}

module.exports = { app, ready };
