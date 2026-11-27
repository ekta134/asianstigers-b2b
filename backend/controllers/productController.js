const Product = require('../models/Product');

const parseExtraDetails = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const parseExistingImages = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return typeof raw === 'string' && raw.trim() ? [raw.trim()] : [];
  }
};

const getProducts = async (req, res, next) => {
  try {
    const filter = { seller: req.seller._id };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { shortDescription: regex }];
    }

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, category, price, sku, unit, minOrderQty, shortDescription, description, status, extraDetails } = req.body;
    if (!name || !category || price === undefined) {
      return res.status(400).json({ message: 'Name, category, and price are required' });
    }

    const uploadedUrls = Array.isArray(req.files) ? req.files.map((f) => f.path).filter(Boolean) : [];
    const bodyImages = parseExistingImages(req.body.images);

    const product = await Product.create({
      seller: req.seller._id,
      category,
      name: name.trim(),
      sku: (sku || '').trim(),
      price: Number(price),
      unit: (unit || 'Unit').trim(),
      minOrderQty: Number(minOrderQty) || 1,
      shortDescription: (shortDescription || '').trim(),
      description: description || '',
      images: [...bodyImages, ...uploadedUrls],
      status: status === 'hidden' ? 'hidden' : 'active',
      extraDetails: parseExtraDetails(extraDetails),
    });

    const populated = await product.populate('category', 'name slug');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, seller: req.seller._id });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const { name, category, price, sku, unit, minOrderQty, shortDescription, description, status, extraDetails } = req.body;
    if (name !== undefined) product.name = name.trim();
    if (category !== undefined) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (sku !== undefined) product.sku = sku.trim();
    if (unit !== undefined) product.unit = unit.trim();
    if (minOrderQty !== undefined) product.minOrderQty = Number(minOrderQty) || 1;
    if (shortDescription !== undefined) product.shortDescription = shortDescription.trim();
    if (description !== undefined) product.description = description;
    if (status !== undefined && ['active', 'hidden'].includes(status)) product.status = status;
    if (extraDetails !== undefined) product.extraDetails = parseExtraDetails(extraDetails);

    const uploadedUrls = Array.isArray(req.files) ? req.files.map((f) => f.path).filter(Boolean) : [];
    if (req.body.existingImages !== undefined) {
      product.images = [...parseExistingImages(req.body.existingImages), ...uploadedUrls];
    } else if (uploadedUrls.length > 0) {
      product.images = [...product.images, ...uploadedUrls];
    }

    const updated = await product.save();
    await updated.populate('category', 'name slug');
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, seller: req.seller._id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

const bulkActionProducts = async (req, res, next) => {
  try {
    const { ids, action } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'No product IDs selected' });
    }

    if (action === 'delete') {
      await Product.deleteMany({ _id: { $in: ids }, seller: req.seller._id });
      return res.json({ message: `${ids.length} products deleted` });
    }

    if (action === 'active' || action === 'hidden') {
      await Product.updateMany({ _id: { $in: ids }, seller: req.seller._id }, { $set: { status: action } });
      return res.json({ message: `${ids.length} products marked as ${action}` });
    }

    res.status(400).json({ message: 'Unsupported bulk action' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, createProduct, updateProduct, deleteProduct, bulkActionProducts };
