// Resets the products to seed_products.json. Users and orders are not touched.   Run: npm run seed
const mongoose = require('mongoose');
const connectDB = require('./utils/db');
const Product = require('./models/Product');
const seedProducts = require('./seed_products.json');

async function seed() {
  await connectDB();
  await Product.deleteMany({});
  await Product.insertMany(seedProducts);
  console.log(`Loaded ${seedProducts.length} products`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
