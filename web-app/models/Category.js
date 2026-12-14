const mongoose = require('mongoose');
const slugify = require('slugify');

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    unique: true
  },
  description: {
    type: String,
    trim: true
  },
  // Homepage row banner (optional). A category with a banner gets its own row on the homepage.
  bannerDesktop: { type: String, trim: true, default: '' },
  bannerMobile: { type: String, trim: true, default: '' },
  bannerSubtitle: { type: String, trim: true, default: '' },
  // Lower numbers come first in the menu and on the homepage
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

CategorySchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

module.exports = mongoose.model('Category', CategorySchema);
