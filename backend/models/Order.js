const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, required: true },
    sku: { type: String, default: '' },
    image: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
    poNumber: { type: String, required: true, unique: true },
    buyer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      company: { type: String, default: '', trim: true },
      address: { type: String, required: true, trim: true },
      notes: { type: String, default: '', trim: true },
    },
    items: [orderItemSchema],
    grandTotal: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['New', 'Processed', 'Completed'],
      default: 'New',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
