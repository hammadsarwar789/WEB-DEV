const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Name and price are copied in, so an old order stays correct if the product changes
    items: [
      {
        _id: false,
        productId: String,
        name: String,
        color: String,
        size: String,
        price: Number,
        quantity: Number,
        lineTotal: Number
      }
    ],
    subtotal: { type: Number, required: true },
    shipping: { type: Number, required: true },
    total: { type: Number, required: true },
    shippingAddress: { fullName: String, email: String, phone: String, address: String, city: String },
    status: { type: String, default: 'placed' }
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

module.exports = mongoose.model('Order', OrderSchema);
