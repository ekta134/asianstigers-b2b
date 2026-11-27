const Category = require('../models/Category');

const toSlug = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ seller: req.seller._id }).sort({ createdAt: -1 });
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description, isActive } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    const slug = toSlug(name) || `cat-${Date.now()}`;
    const category = await Category.create({
      seller: req.seller._id,
      name: name.trim(),
      slug,
      description: description || '',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    res.status(201).json(category);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Category already exists' });
    }
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, seller: req.seller._id });
    if (!category) return res.status(404).json({ message: 'Category not found' });

    if (req.body.name !== undefined) {
      category.name = req.body.name.trim();
      category.slug = toSlug(req.body.name) || category.slug;
    }
    if (req.body.description !== undefined) category.description = req.body.description;
    if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive);

    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findOneAndDelete({ _id: req.params.id, seller: req.seller._id });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
