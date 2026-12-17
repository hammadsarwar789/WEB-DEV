const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // public id, e.g. "prod-new-1"
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    color: String,
    sizes: [String],
    images: [String],
    row: String // which homepage row it belongs to
  },
  // id: false - we have our own "id" field, so Mongoose must not add one
  { id: false, versionKey: false }
);

module.exports = mongoose.model('Product', ProductSchema);
