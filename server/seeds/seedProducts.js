const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
});
const mongoose = require('mongoose');

// IMPORTANT: This seed is idempotent: it only inserts if the products collection is empty.
// Run via: node server/seeds/seedProducts.js
console.log("MONGODB_URI:", process.env.MONGODB_URI);
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not configured.');
  process.exit(1);
}

const Product = require('../models/Product');

const localImage = (name) => `/uploads/product-${name.replace(/\s+/g, '-').toLowerCase()}.png`;

const products = [
  {
    title: 'Smart Bluetooth Headphones',
    description: 'Comfort-fit wireless headphones with deep bass, built-in mic, and 30-hour battery life.',
    image: localImage('Headphones'),
    category: 'Electronics',
    price: 79.99,
    stock: 50,
  },
  {
    title: '4K Ultra HD Smart TV',
    description: 'Crisp 4K picture quality with smart streaming apps and vivid color enhancement.',
    image: localImage('4K TV'),
    category: 'Electronics',
    price: 399.0,
    stock: 50,
  },
  {
    title: 'Wireless Charging Stand',
    description: 'Fast wireless charging stand compatible with Qi-enabled devices. Sleek desk accessory.',
    image: localImage('Wireless Charger'),
    category: 'Electronics',
    price: 24.99,
    stock: 50,
  },
  {
    title: 'Minimalist Leather Wallet',
    description: 'Genuine leather wallet with RFID protection and slim profile for everyday carry.',
    image: localImage('Wallet'),
    category: 'Fashion',
    price: 34.5,
    stock: 50,
  },
  {
    title: 'Classic Denim Jacket',
    description: 'Durable denim jacket with timeless style and comfortable fit for all seasons.',
    image: localImage('Denim Jacket'),
    category: 'Fashion',
    price: 69.0,
    stock: 50,
  },
  {
    title: 'Breathable Cotton T-Shirt',
    description: 'Soft cotton t-shirt with breathable comfort and a modern cut.',
    image: localImage('T-Shirt'),
    category: 'Fashion',
    price: 19.99,
    stock: 50,
  },
  {
    title: 'Lightweight Running Shoes',
    description: 'Responsive cushioning and supportive fit designed for daily runs and workouts.',
    image: localImage('Running Shoes'),
    category: 'Shoes',
    price: 59.99,
    stock: 50,
  },
  {
    title: 'Everyday Sneakers',
    description: 'All-day comfort sneakers with breathable material and grippy outsole.',
    image: localImage('Sneakers'),
    category: 'Shoes',
    price: 49.99,
    stock: 50,
  },
  {
    title: 'Durable Hiking Boots',
    description: 'Traction-focused hiking boots with weather-resistant upper and long-lasting grip.',
    image: localImage('Hiking Boots'),
    category: 'Shoes',
    price: 89.99,
    stock: 50,
  },
  {
    title: 'Insulated Stainless Bottle',
    description: 'Keeps drinks cold for 24h or hot for 12h. Leak-proof lid and durable finish.',
    image: localImage('Water Bottle'),
    category: 'Home & Kitchen',
    price: 22.0,
    stock: 50,
  },
  {
    title: 'Ceramic Non-Stick Cookware Set',
    description: 'Easy-release non-stick ceramic coating. Includes essential pans and lids.',
    image: localImage('Cookware Set'),
    category: 'Home & Kitchen',
    price: 129.99,
    stock: 50,
  },
  {
    title: 'Smart Air Purifier',
    description: 'HEPA filtration with air quality indicator and quiet night mode.',
    image: localImage('Air Purifier'),
    category: 'Home & Kitchen',
    price: 149.99,
    stock: 50,
  },
  {
    title: 'Bestselling Fiction Novel',
    description: 'A gripping story that keeps you turning pages—perfect for evenings and weekends.',
    image: localImage('Novel'),
    category: 'Books',
    price: 14.99,
    stock: 50,
  },
  {
    title: 'Practical Programming Handbook',
    description: 'A hands-on guide to modern development with real-world examples and exercises.',
    image: localImage('Programming Book'),
    category: 'Books',
    price: 29.99,
    stock: 50,
  },
  {
    title: 'Mindfulness & Wellbeing Guide',
    description: 'Learn simple routines to reduce stress and build everyday resilience.',
    image: localImage('Mindfulness'),
    category: 'Books',
    price: 17.5,
    stock: 50,
  },
  {
    title: 'Hydrating Facial Serum',
    description: 'Lightweight serum that helps hydrate and improve skin glow.',
    image: localImage('Facial Serum'),
    category: 'Beauty',
    price: 24.75,
    stock: 50,
  },
  {
    title: 'Gentle Skincare Cleanser',
    description: 'A daily cleanser designed to remove impurities without stripping moisture.',
    image: localImage('Cleanser'),
    category: 'Beauty',
    price: 16.99,
    stock: 50,
  },
  {
    title: 'Matte Lip Color',
    description: 'Long-lasting matte lip color with comfortable wear and rich pigmentation.',
    image: localImage('Lip Color'),
    category: 'Beauty',
    price: 12.5,
    stock: 50,
  },
  {
    title: 'Fitness Resistance Bands',
    description: 'Set of resistance bands for strength, rehab, and mobility training workouts.',
    image: localImage('Resistance Bands'),
    category: 'Sports',
    price: 21.99,
    stock: 50,
  },
  {
    title: 'Adjustable Dumbbell Set',
    description: 'Space-saving adjustable dumbbells with smooth weight transitions.',
    image: localImage('Dumbbells'),
    category: 'Sports',
    price: 199.99,
    stock: 50,
  },
  {
    title: 'Yoga Mat (Non-Slip)',
    description: 'High-grip non-slip yoga mat with cushioning for comfortable floor sessions.',
    image: localImage('Yoga Mat'),
    category: 'Sports',
    price: 34.0,
    stock: 50,
  },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);

  const count = await Product.estimatedDocumentCount();
  if (count > 0) {
    console.log(`Products already exist (${count}). Skipping seed.`);
    await mongoose.disconnect();
    return;
  }

  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products.`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

