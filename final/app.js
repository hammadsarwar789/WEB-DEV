// Entry point: npm start runs this file.
require('dotenv').config({ quiet: true }); // copies the values in .env into process.env

const path = require('path');
const express = require('express');
const shopRoutes = require('./routes/shop');

const app = express();
const PORT = process.env.PORT || 3000;

// EJS: res.render('index') looks for views/index.ejs
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// CSS, images and browser scripts: /css/base.css is served from public/css/base.css
app.use(express.static(path.join(__dirname, 'public')));

// Pages
app.use('/', shopRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
