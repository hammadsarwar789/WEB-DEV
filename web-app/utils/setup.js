// Runs once when the server starts. Hosting on Render's free plan gives no shell,
// so the live database is filled here instead of by running seed.js by hand.
const bcrypt = require('bcryptjs');
const config = require('./config');
const Category = require('../models/Category');
const User = require('../models/User');
const { insertCatalogue } = require('./catalogue');

async function setup() {
  // 1. Empty database -> add the LAMA catalogue (never touches a database that already has categories)
  if ((await Category.estimatedDocumentCount()) === 0) {
    const added = await insertCatalogue();
    console.log(`Empty database: added ${added.categories} categories and ${added.products} products.`);
  }

  // 2. No admin yet -> create one from LAMA_ADMIN_EMAIL / LAMA_ADMIN_PASSWORD, if they are set
  const email = (config.get('adminEmail') || '').trim().toLowerCase();
  const password = config.get('adminPassword') || '';
  if (email && password && !(await User.exists({ role: 'admin' }))) {
    if (password.length < 8) {
      console.warn('LAMA_ADMIN_PASSWORD must be at least 8 characters: no admin account created.');
      return;
    }
    const hash = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const existing = await User.findOne({ email });
    if (existing) {
      existing.role = 'admin';
      existing.password = hash;
      await existing.save();
    } else {
      await User.create({ name: 'Store Admin', email, password: hash, role: 'admin' });
    }
    console.log(`Admin account ready: ${email}`);
  }
}

module.exports = setup;
