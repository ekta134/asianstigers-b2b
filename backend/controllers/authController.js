const jwt = require('jsonwebtoken');
const Seller = require('../models/Seller');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const loginSeller = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const seller = await Seller.findOne({ email: email.toLowerCase().trim() });
    if (!seller || !(await seller.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(seller._id),
      seller: {
        _id: seller._id,
        businessName: seller.businessName,
        slug: seller.slug,
        email: seller.email,
        logoUrl: seller.logoUrl,
        address: seller.address,
        phone: seller.phone,
        gstNumber: seller.gstNumber,
        website: seller.website,
        footerNote: seller.footerNote,
        whatsappNumber: seller.whatsappNumber,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.json({ seller: req.seller });
};

const updateBusinessProfile = async (req, res, next) => {
  try {
    const seller = await Seller.findById(req.seller._id);
    if (!seller) return res.status(404).json({ message: 'Seller not found' });

    const fields = ['businessName', 'slug', 'address', 'phone', 'email', 'gstNumber', 'website', 'footerNote', 'whatsappNumber'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        seller[field] = field === 'slug' || field === 'email' ? String(req.body[field]).toLowerCase().trim() : req.body[field];
      }
    });

    if (req.file && req.file.path) {
      seller.logoUrl = req.file.path;
    } else if (req.body.logoUrl !== undefined) {
      seller.logoUrl = req.body.logoUrl;
    }

    const updated = await seller.save();
    const safeSeller = updated.toObject();
    delete safeSeller.password;

    res.json({ seller: safeSeller });
  } catch (error) {
    next(error);
  }
};

module.exports = { loginSeller, getMe, updateBusinessProfile };
