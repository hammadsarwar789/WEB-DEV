const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    // Name, colour and price are copied in, so an old order still reads correctly
    // after the product is edited or deleted
    name: { type: String, required: true },
    color: { type: String },
    size: { type: String },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true
    }
  }],
  subtotal: { type: Number, required: true },
  shipping: { type: Number, required: true, default: 0 },
  total: {
    type: Number,
    required: true
  },
  shippingInfo: {
    fullName: String,
    phone: String,
    address: String,
    city: String
  },
  status: {
    type: String,
    enum: ['pending', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);
