// npm run seed : empties the products collection, then inserts exactly P products.
require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const Product = require('./models/Product');
const { P } = require('./config/numbers');

// photos('daily-bomber-green') -> image + morePhotos for public/assets/products/daily-bomber-green-1..3.jpg
function photos(slug) {
  const path = `/assets/products/${slug}`;
  return { image: `${path}-1.jpg`, morePhotos: [`${path}-2.jpg`, `${path}-3.jpg`] };
}

const CLOTHES = ['XS', 'S', 'M', 'L', 'XL'];
const HEELS = ['36', '37', '38', '39', '40', '41'];
const BOOTS = ['40', '41', '42', '43', '44', '45'];

const products = [
  { name: 'TIPPED EDGE SWEATER', color: 'Beige', price: 9950, category: 'Sweaters & Cardigans', stock: 12, sizes: CLOTHES, ...photos('tipped-edge-sweater-beige'), description: 'Soft knit sweater with contrast tipping at the collar and cuffs. Regular fit.' },
  { name: 'TAPESTRY JUMPER', color: 'Navy Camel', price: 11950, category: 'Sweaters & Cardigans', stock: 3, sizes: CLOTHES, ...photos('tapestry-jumper-navy-camel'), description: 'Heavy jumper with a woven tapestry pattern in navy and camel. Relaxed fit.' },
  { name: 'SHORT KNIT POLO', color: 'Brown', price: 8450, category: 'Sweaters & Cardigans', stock: 8, sizes: CLOTHES, ...photos('short-knit-polo-brown'), description: 'Cropped knit polo with an open collar. Easy to layer under a jacket.' },
  { name: 'DAILY BOMBER', color: 'Green', price: 12950, category: 'Jackets & Coats', stock: 15, sizes: CLOTHES, ...photos('daily-bomber-green'), description: 'Everyday bomber jacket with a zip front and ribbed hem.' },
  { name: 'SILKY TRENCH STYLE COAT', color: 'Brown', price: 14950, category: 'Jackets & Coats', stock: 2, sizes: CLOTHES, ...photos('silky-trench-style-coat-brown'), description: 'Long, light trench style coat with a belted waist and a silky finish.' },
  { name: 'WIND BREAKER', color: 'Beige', price: 13950, category: 'Jackets & Coats', stock: 4, sizes: CLOTHES, ...photos('wind-breaker-beige'), description: 'Light wind breaker with a high collar for cool evenings.' },
  { name: 'TANGO LONG STRAP HEELS', color: 'Bronze', price: 8950, category: 'Shoes', stock: 0, sizes: HEELS, ...photos('tango-long-strap-heels-bronze'), description: 'Bronze heels with a long strap that wraps around the ankle. EU sizes.' },
  { name: 'SUEDE CHUKKA BOOTS', color: 'Taupe', price: 11950, category: 'Shoes', stock: 9, sizes: BOOTS, ...photos('suede-chukka-boots-taupe'), description: 'Ankle-high suede chukka boots with a lace-up front. EU sizes.' },
  { name: 'SUEDE LEATHER TOTE', color: 'Brown', price: 22950, category: 'Bags', stock: 1, sizes: [], ...photos('suede-leather-tote-brown'), description: 'Roomy suede leather tote that fits a laptop. One size.' },
  { name: 'BRUNCH SHOULDER BAG', color: 'Black', price: 11950, category: 'Bags', stock: 7, sizes: [], ...photos('brunch-shoulder-bag-black'), description: 'Compact black shoulder bag with a top zip. One size.' },
  { name: 'COMO PLEATED PANTS', color: 'Brown', price: 10950, category: 'Bottoms', stock: 10, sizes: CLOTHES, ...photos('como-pleated-pants-brown'), description: 'High-waisted trousers with front pleats and a wide leg.' }
];

async function seed() {
  if (products.length !== P) throw new Error(`Expected ${P} products but the list has ${products.length}`);

  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({}); // delete first, so running this again never makes duplicates
  await Product.insertMany(products);
  console.log(`Seeded ${await Product.countDocuments()} products`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
