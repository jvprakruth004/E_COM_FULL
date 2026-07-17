const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('MONGODB_URI is not configured.');
  process.exit(1);
}

const localImage = (name) => `/uploads/product-${name.replace(/\s+/g, '-').toLowerCase()}.png`;

const imageMap = {
  'Smart Bluetooth Headphones': localImage('Headphones'),
  '4K Ultra HD Smart TV': localImage('4K TV'),
  'Wireless Charging Stand': localImage('Wireless Charger'),
  'Minimalist Leather Wallet': localImage('Wallet'),
  'Classic Denim Jacket': localImage('Denim Jacket'),
  'Breathable Cotton T-Shirt': localImage('T-Shirt'),
  'Lightweight Running Shoes': localImage('Running Shoes'),
  'Everyday Sneakers': localImage('Sneakers'),
  'Durable Hiking Boots': localImage('Hiking Boots'),
  'Insulated Stainless Bottle': localImage('Water Bottle'),
  'Ceramic Non-Stick Cookware Set': localImage('Cookware Set'),
  'Smart Air Purifier': localImage('Air Purifier'),
  'Bestselling Fiction Novel': localImage('Novel'),
  'Practical Programming Handbook': localImage('Programming Book'),
  'Mindfulness & Wellbeing Guide': localImage('Mindfulness'),
  'Hydrating Facial Serum': localImage('Facial Serum'),
  'Gentle Skincare Cleanser': localImage('Cleanser'),
  'Matte Lip Color': localImage('Lip Color'),
  'Fitness Resistance Bands': localImage('Resistance Bands'),
  'Adjustable Dumbbell Set': localImage('Dumbbells'),
  'Yoga Mat (Non-Slip)': localImage('Yoga Mat'),
};

async function migrate() {
  await mongoose.connect(MONGODB_URI);
  const Product = require('../models/Product');
  const products = await Product.find({});
  let updated = 0;
  for (const product of products) {
    const newImage = imageMap[product.title];
    if (newImage && product.image !== newImage) {
      await Product.findByIdAndUpdate(product._id, { image: newImage });
      console.log(`Updated image for: ${product.title}`);
      updated++;
    }
  }
  console.log(`Migration complete. Updated ${updated} products.`);
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
