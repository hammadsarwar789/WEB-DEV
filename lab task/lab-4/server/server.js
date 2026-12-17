// Lab 4 - Your First API Endpoint
// Muhammad Hammad Sarwar - FA24-BCS-068
//
// A minimal Express server with exactly one API route:
//   GET /api/products  ->  200 OK, a JSON array of 6 hardcoded products
// It also serves the page in ../public, so the page and the API share one address (no CORS needed).
//
// Run (from this folder):  npm install   then   npm start
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8000;

// Hardcoded data for this lab (Assignment 4 keeps products in a real database)
const products = [
  { id: 1, name: 'Tipped Edge Sweater', price: 9950, color: 'Beige', category: 'Sweaters' },
  { id: 2, name: 'Daily Bomber', price: 12950, color: 'Green', category: 'Jackets' },
  { id: 3, name: 'Como Pleated Pants', price: 10950, color: 'Brown', category: 'Bottoms' },
  { id: 4, name: 'Suede Chukka Boots', price: 11950, color: 'Taupe', category: 'Shoes' },
  { id: 5, name: 'Brunch Shoulder Bag', price: 11950, color: 'Black', category: 'Bags' },
  { id: 6, name: 'Everyday Gilet', price: 11950, color: 'Black', category: 'Jackets' }
];

// The API route
app.get('/api/products', (req, res) => {
  res.status(200).json(products);
});

// Everything else: the HTML page that calls the API
app.use(express.static(path.join(__dirname, '..', 'public')));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
