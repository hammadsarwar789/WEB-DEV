// Puts the LAMA catalogue (data/catalogue.json: 5 categories, 23 products) into the database.
const Category = require('../models/Category');
const Product = require('../models/Product');
const catalogue = require('../data/catalogue.json');

async function insertCatalogue() {
  const byKey = {};
  // One by one so each document's slug hook runs
  for (const c of catalogue.categories) {
    const { key, ...fields } = c;
    byKey[key] = await Category.create(fields);
  }
  for (const p of catalogue.products) {
    const { category, ...fields } = p;
    await Product.create({ ...fields, category: byKey[category]._id });
  }
  return { categories: catalogue.categories.length, products: catalogue.products.length };
}

module.exports = { insertCatalogue };
