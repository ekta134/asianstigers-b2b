const mongoose = require('mongoose');

const extraDetailSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    name: { type: String, required: true, trim: true },
    sku: { type: String, default: '', trim: true },
    price: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'Unit', trim: true },
    minOrderQty: { type: Number, default: 1, min: 1 },
    shortDescription: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    images: [{ type: String }],
    status: { type: String, enum: ['active', 'hidden'], default: 'active' },
    extraDetails: [extraDetailSchema],
  },
  { timestamps: true }
);

productSchema.index({ seller: 1, name: 'text', sku: 'text', shortDescription: 'text' });

module.exports = mongoose.model('Product', productSchema);
