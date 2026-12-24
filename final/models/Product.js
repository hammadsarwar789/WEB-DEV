const mongoose = require('mongoose');

const CATEGORIES = ['Shoes', 'Jackets & Coats', 'Sweaters & Cardigans', 'Bags', 'Bottoms'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be below 0'],
      // 1e999 becomes Infinity in JavaScript. (An empty price is reported by "required".)
      validate: { validator: (v) => v == null || Number.isFinite(v), message: 'Price is too large' }
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Choose a category from the list' }
    },
    image: { type: String, trim: true }, // main photo
    description: { type: String, trim: true },
    stock: {
      type: Number,
      min: [0, 'Stock cannot be below 0'],
      validate: { validator: (v) => v == null || Number.isSafeInteger(v), message: 'Stock must be a whole number' }, // not 1.5
      default: 10
    },

    // Extra fields my LAMA design shows
    color: { type: String, trim: true },
    sizes: [String],
    morePhotos: [String] // photos after the main one
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Index for the header menu: finds the first products of a category without reading them all
productSchema.index({ category: 1, name: 1 });

// product.photos = main photo first, then the others (calculated, not stored)
productSchema.virtual('photos').get(function () {
  return [this.image, ...this.morePhotos].filter(Boolean);
});

const Product = mongoose.model('Product', productSchema);
Product.CATEGORIES = CATEGORIES;

module.exports = Product;
