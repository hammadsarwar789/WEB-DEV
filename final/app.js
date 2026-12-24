// Entry point: npm start runs this file.
require('dotenv').config({ quiet: true }); // copies the values in .env into process.env

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const shopRoutes = require('./routes/shop');
const locals = require('./middleware/locals');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
const PORT = process.env.PORT || 3000;

// EJS: res.render('index') looks for views/index.ejs
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// CSS, images and browser scripts: /css/base.css is served from public/css/base.css
app.use(express.static(path.join(__dirname, 'public')));

// Data every page needs (header menu, price format)
app.use(locals);

// Pages
app.use('/', shopRoutes);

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
