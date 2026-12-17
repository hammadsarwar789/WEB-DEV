// server.js - LAMA Retail backend (Assignment 4): Express + MongoDB.
//
//   GET  /api/products          all products                         200
//   GET  /api/products/:id      one product                          200 / 404
//   POST /api/auth/register     create an account, returns a token   201 / 400 / 409
//   POST /api/auth/login        log in, returns a token              200 / 400 / 401
//   GET  /api/auth/me           the logged-in user                   200 / 401
//   POST /api/orders            place an order (login required)      201 / 400 / 401
//   GET  /api/orders            my orders (login required)           200 / 401
//
// The website in ../frontend is served by the same server.  Run: npm start
const express = require('express');
const path = require('path');
const connectDB = require('./utils/db');
const logger = require('./middlewares/logger');

const app = express();
const PORT = process.env.PORT || 8000;

// 1. Middleware, in order
app.use(logger); // custom: logs every request
app.use(express.json()); // reads JSON bodies into req.body

// 2. API routes
app.use('/api/products', require('./routes/products'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api', (req, res) => {
  res.status(404).json({ detail: `No API route ${req.originalUrl}` });
});

// 3. Everything else is the website
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use((req, res) => {
  res.status(404).send('Page not found');
});

// 4. Error handler (four parameters), last
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ detail: 'The request body is not valid JSON' });
  }
  console.error(err);
  res.status(err.status || 500).json({ detail: err.status ? err.message : 'Server error' });
});

// Listen only after the database is connected
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Cannot reach MongoDB. Is it running?', err.message);
    process.exit(1);
  });
