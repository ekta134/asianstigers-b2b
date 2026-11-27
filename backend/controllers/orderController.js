const Order = require('../models/Order');
const Seller = require('../models/Seller');
const Product = require('../models/Product');
const { sendNewOrderEmail } = require('../utils/emailService');
const { generateOrderPDF, generateOrderDOCX, generateOrderXLSX } = require('../utils/documentGenerator');

const getOrders = async (req, res, next) => {
  try {
    const filter = { seller: req.seller._id };
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, seller: req.seller._id });
    if (!order) return res.status(404).json({ message: 'Purchase order not found' });
    res.json(order);
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['New', 'Processed', 'Completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, seller: req.seller._id },
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    next(error);
  }
};

const createPublicOrder = async (req, res, next) => {
  try {
    const { sellerSlug, buyer, items } = req.body;
    if (!sellerSlug || !buyer?.name || !buyer?.email || !buyer?.phone || !buyer?.address) {
      return res.status(400).json({ message: 'Seller slug and required buyer fields are mandatory' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Purchase order must contain at least one item' });
    }

    const seller = await Seller.findOne({ slug: sellerSlug.toLowerCase().trim() });
    if (!seller) {
      return res.status(404).json({ message: 'Storefront not found' });
    }

    const normalizedItems = [];
    let grandTotal = 0;

    for (const rawItem of items) {
      const qty = Math.max(1, Number(rawItem.quantity) || 1);
      let productDoc = null;
      if (rawItem.productId) {
        productDoc = await Product.findById(rawItem.productId);
      }

      const name = productDoc ? productDoc.name : rawItem.name;
      const price = productDoc ? Number(productDoc.price) : Number(rawItem.price) || 0;
      const sku = productDoc ? productDoc.sku : rawItem.sku || '';
      const image = productDoc && productDoc.images?.length ? productDoc.images[0] : rawItem.image || '';
      const subtotal = Number((price * qty).toFixed(2));
      grandTotal += subtotal;

      normalizedItems.push({
        product: productDoc ? productDoc._id : undefined,
        name,
        sku,
        image,
        price,
        quantity: qty,
        subtotal,
      });
    }

    const poNumber = `PO-AT-${Date.now().toString().slice(-7)}`;

    const order = await Order.create({
      seller: seller._id,
      poNumber,
      buyer: {
        name: buyer.name.trim(),
        email: buyer.email.trim(),
        phone: buyer.phone.trim(),
        company: (buyer.company || '').trim(),
        address: buyer.address.trim(),
        notes: (buyer.notes || '').trim(),
      },
      items: normalizedItems,
      grandTotal: Number(grandTotal.toFixed(2)),
      status: 'New',
    });

    sendNewOrderEmail(seller, order).catch((err) => console.error('Email notification error:', err.message));

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

const downloadOrderDocument = async (req, res, next) => {
  try {
    const format = req.params.format.toLowerCase();
    const order = await Order.findOne({ _id: req.params.id, seller: req.seller._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const seller = await Seller.findById(req.seller._id);

    if (format === 'pdf') {
      const buffer = await generateOrderPDF(seller, order);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${order.poNumber}.pdf"`);
      return res.send(buffer);
    }

    if (format === 'docx') {
      const buffer = await generateOrderDOCX(seller, order);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${order.poNumber}.docx"`);
      return res.send(buffer);
    }

    if (format === 'xlsx') {
      const buffer = await generateOrderXLSX(seller, order);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${order.poNumber}.xlsx"`);
      return res.send(buffer);
    }

    res.status(400).json({ message: 'Unsupported format. Use pdf, docx, or xlsx.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  getOrderById,
  updateOrderStatus,
  createPublicOrder,
  downloadOrderDocument,
};
