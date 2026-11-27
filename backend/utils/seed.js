require('dotenv').config();
const connectDB = require('../config/db');
const Seller = require('../models/Seller');
const Category = require('../models/Category');
const Product = require('../models/Product');

const seedData = async () => {
  await connectDB();

  const email = process.env.SEED_ADMIN_EMAIL || 'admin@asianstigers.com';
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

  let seller = await Seller.findOne({ email });
  if (!seller) {
    seller = await Seller.create({
      businessName: 'AsiansTigers',
      slug: 'asianstigers',
      email,
      password,
      address: 'Industrial Trade Hub, Sector 14, Raipur, Chhattisgarh',
      phone: '+91 98765 43210',
      gstNumber: '22AABCA1234F1Z5',
      website: 'https://asianstigers.example.com',
      footerNote: 'Supply terms: Net 15 days for approved B2B accounts. Thank you for choosing AsiansTigers.',
      whatsappNumber: '919876543210',
    });
  }

  const catNames = ['Industrial Hardware', 'Packaging Supplies', 'Electrical & Lighting'];
  const categories = [];
  for (const name of catNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const existing = await Category.findOne({ seller: seller._id, slug });
    if (existing) {
      categories.push(existing);
    } else {
      categories.push(await Category.create({ seller: seller._id, name, slug }));
    }
  }

  const existingCount = await Product.countDocuments({ seller: seller._id });
  if (existingCount === 0) {
    await Product.insertMany([
      {
        seller: seller._id,
        category: categories[0]._id,
        name: 'SS-304 Hex Flange Bolt (M10 x 40mm)',
        sku: 'AT-HW-1040',
        price: 185,
        unit: 'Pack of 50',
        minOrderQty: 5,
        shortDescription: 'Corrosion-resistant stainless steel fasteners for heavy assembly.',
        description: 'Precision-engineered SS-304 hex flange bolts designed for high-vibration industrial and structural applications.',
        images: ['https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80'],
        status: 'active',
        extraDetails: [
          { label: 'Material', value: 'Stainless Steel 304' },
          { label: 'Finish', value: 'Passivated' },
        ],
      },
      {
        seller: seller._id,
        category: categories[1]._id,
        name: '5-Ply Heavy Duty Corrugated Carton',
        sku: 'AT-PK-501',
        price: 64,
        unit: 'Box',
        minOrderQty: 25,
        shortDescription: 'High burst-strength shipping boxes for bulk B2B dispatch.',
        description: 'Crafted from virgin kraft liner for reliable stacking and long-distance logistics.',
        images: ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'],
        status: 'active',
        extraDetails: [
          { label: 'Ply Count', value: '5-Ply' },
          { label: 'Dimensions', value: '24 x 18 x 16 in' },
        ],
      },
      {
        seller: seller._id,
        category: categories[2]._id,
        name: '150W Industrial LED High-Bay Light',
        sku: 'AT-EL-150H',
        price: 2450,
        unit: 'Unit',
        minOrderQty: 2,
        shortDescription: 'IP65 waterproof warehouse & factory illumination fixture.',
        description: 'High-lumen aluminum heatsink LED high-bay light built for continuous industrial operation.',
        images: ['https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=800&q=80'],
        status: 'active',
        extraDetails: [
          { label: 'Wattage', value: '150W' },
          { label: 'IP Rating', value: 'IP65' },
        ],
      },
    ]);
  }

  console.log('Seed complete! Admin login:', email, 'Password:', password);
  process.exit(0);
};

seedData().catch((err) => {
  console.error(err);
  process.exit(1);
});
