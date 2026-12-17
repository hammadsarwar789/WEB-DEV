const mongoose = require('mongoose');
const slugify = require('slugify');

const FALLBACK_IMAGE = 'https://placehold.co/540x810?text=LAMA';

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  // The colour is part of the product: "SHORT KNIT POLO" comes in Brown and in Light Blue
  color: {
    type: String,
    trim: true,
    default: 'Standard'
  },
  slug: {
    type: String,
    unique: true
  },
  description: {
    type: String,
    trim: true
  },
  // Rupees, e.g. 9950 -> "Rs.9,950.00"
  price: {
    type: Number,
    required: true,
    min: 0
  },
  sizes: {
    type: [String],
    default: []
  },
  // First image is the main photo; the second is shown when you hover the card
  images: {
    type: [String],
    default: [FALLBACK_IMAGE]
  },
  // Featured products are the "New" row on the homepage
  featured: {
    type: Boolean,
    default: false
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  }
}, { timestamps: true });

// Name + colour make the slug, so both colours of one style get their own page
ProductSchema.pre('save', function () {
  if (this.isModified('name') || this.isModified('color')) {
    this.slug = slugify(`${this.name} ${this.color}`, { lower: true, strict: true });
  }
});

ProductSchema.virtual('image').get(function () {
  return (this.images && this.images[0]) || FALLBACK_IMAGE;
});

ProductSchema.statics.FALLBACK_IMAGE = FALLBACK_IMAGE;

module.exports = mongoose.model('Product', ProductSchema);
