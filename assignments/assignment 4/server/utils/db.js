// Connects to MongoDB and fills an empty products collection from seed_products.json
const mongoose = require('mongoose');
const Product = require('../models/Product');
const seedProducts = require('../seed_products.json');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const MONGODB_DB = process.env.MONGODB_DB || 'lama_store';

async function connectDB() {
  await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB, serverSelectionTimeoutMS: 3000 });
  console.log(`Connected to MongoDB database "${MONGODB_DB}"`);

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(seedProducts);
    console.log(`Added ${seedProducts.length} products`);
  }
}

module.exports = connectDB;
