// Resets the database to the LAMA sample data: 5 categories, 23 products and two accounts.
//   node seed.js
const path = require('path');
process.env.NODE_CONFIG_DIR = process.env.NODE_CONFIG_DIR || path.join(__dirname, 'config');

const mongoose = require('mongoose');
const config = require('config');
const bcrypt = require('bcryptjs');
const Category = require('./models/Category');
const Product = require('./models/Product');
const User = require('./models/User');
const Order = require('./models/Order');
const { insertCatalogue } = require('./utils/catalogue');

const MONGO_URI = config.get('mongoURI');

// Safety: this script wipes orders, users, categories and products.
// Only run it against a local database unless explicitly forced.
const isLocal = /^mongodb:\/\/(?:[^@/]*@)?(localhost|127\.0\.0\.1)(:\d+)?\//.test(MONGO_URI);
if (!isLocal && process.env.SEED_FORCE !== 'yes') {
  console.error('Refusing to seed: mongoURI is not a local database.');
  console.error('Set SEED_FORCE=yes only if you are sure you want to wipe that database.');
  process.exit(1);
}

// The well-known demo password is only allowed on your own computer
const demoPassword = process.env.SEED_PASSWORD || (isLocal ? 'password123' : '');
if (demoPassword.length < 8) {
  console.error('Set SEED_PASSWORD (at least 8 characters) for the seeded accounts.');
  process.exit(1);
}

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);

    await Order.deleteMany({});
    await Product.deleteMany({});
    await Category.deleteMany({});
    await User.deleteMany({});
    console.log('Removed existing orders, products, categories and users.');

    const password = await bcrypt.hash(demoPassword, await bcrypt.genSalt(10));
    await User.create([
      { name: 'Admin User', email: 'admin@example.com', password, role: 'admin' },
      { name: 'Normal User', email: 'user@example.com', password, role: 'user' }
    ]);

    const added = await insertCatalogue();
    console.log(`Seeded ${added.categories} categories and ${added.products} products.`);
    console.log(`Users: admin@example.com / user@example.com (password: ${process.env.SEED_PASSWORD ? 'the SEED_PASSWORD you set' : demoPassword})`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
