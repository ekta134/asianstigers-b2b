const Seller = require('../models/Seller');
const Category = require('../models/Category');
const Product = require('../models/Product');

const getStorefrontBySlug = async (req, res, next) => {
  try {
    const slug = req.params.sellerSlug.toLowerCase().trim();
    const seller = await Seller.findOne({ slug }).select(
      'businessName slug logoUrl address phone email gstNumber website footerNote whatsappNumber'
    );

    if (!seller) {
      return res.status(404).json({ message: 'Storefront not found for this seller slug' });
    }

    const categories = await Category.find({ seller: seller._id, isActive: true }).sort({ name: 1 });
    const products = await Product.find({ seller: seller._id, status: 'active' })
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    res.json({ seller, categories, products });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStorefrontBySlug };
