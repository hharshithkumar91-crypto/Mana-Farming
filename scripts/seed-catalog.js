/**
 * Idempotent catalog seed for a brand-new empty MongoDB Atlas database.
 * Refuses to run unless `--confirm-seed` is supplied and `products` collection is empty.
 * Usage: MONGODB_URI="mongodb+srv://..." node scripts/seed-catalog.js --confirm-seed
 */
require('dotenv').config();
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Product = require('../src/models/Product');

const STARTER_PRODUCTS = [
  {
    title: 'Organic Desi Tomatoes — Guntur Farm Direct',
    description: 'Vine-ripened chemical-free red tomatoes harvested fresh from Guntur farms.',
    category: 'Vegetables',
    price: 38,
    unit: 'kg',
    stock: 600,
    minOrder: 2,
    location: 'Guntur, AP',
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&h=400&fit=crop&q=80',
  },
  {
    title: 'Aged Basmati Paddy Rice (25 kg Sack)',
    description: 'Clean aromatic aged long-grain rice sorted for retail and mandi supply.',
    category: 'Grains',
    price: 2150,
    unit: 'bag',
    stock: 180,
    minOrder: 1,
    location: 'Khammam, TS',
    imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&h=400&fit=crop&q=80',
  },
  {
    title: 'Unpolished Red Gram Toor Dal (10 kg Pack)',
    description: 'Farm-milled stone-free pulses retaining natural aroma and fibre.',
    category: 'Pulses',
    price: 1320,
    unit: 'bag',
    stock: 220,
    minOrder: 1,
    location: 'Adilabad, TS',
    imageUrl: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=500&h=400&fit=crop&q=80',
  },
];

async function run() {
  if (!process.argv.includes('--confirm-seed')) {
    console.error('Pass --confirm-seed to populate starter catalog into an empty database.');
    process.exit(1);
  }
  const uri = String(process.env.MONGODB_URI || '').trim();
  if (!uri) {
    console.error('MONGODB_URI is required.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0) {
    console.log(`Skipping seed: products collection already contains ${existingProducts} documents.`);
    await mongoose.connection.close();
    return;
  }

  let seller = await User.findOne({ phone: '9000000001' });
  if (!seller) {
    seller = await User.create({
      name: 'Mana Farming Verified Co-op',
      phone: '9000000001',
      password: crypto.randomBytes(24).toString('hex'),
      district: 'Guntur',
      role: 'seller',
      verified: true,
    });
  }

  const inserted = await Product.insertMany(
    STARTER_PRODUCTS.map((p) => ({ ...p, seller: seller._id, status: 'active' }))
  );
  console.log(`Seeded ${inserted.length} starter products cleanly.`);
  await mongoose.connection.close();
}

run().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.connection.close().catch(() => null);
  process.exit(1);
});
