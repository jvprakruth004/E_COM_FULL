const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/errors/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const createOrderFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Cart is empty');

  let total = 0;
  const productsToUse = [];

  // Validate stock and compute totals
  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product) throw new ApiError(404, 'Product not found');
    if (product.stock < item.quantity) throw new ApiError(400, `Insufficient stock for ${product.title}`);

    total += product.price * item.quantity;
    productsToUse.push({ product: product._id, quantity: item.quantity });
  }

  // Update stock
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } }, { new: true });
  }

  // Save order
  const order = await Order.create({
    user: req.user.id,
    products: productsToUse,
    quantity: cart.items.reduce((sum, i) => sum + i.quantity, 0),
    total,
    status: 'pending',
    createdAt: new Date(),
  });

  // Clear cart
  cart.items = [];
  await cart.save();

  return res.status(201).json({ order });
});


const listOrdersForUser = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .populate('user', 'name email role')
    .populate('products.product', 'title price image category');

  return res.json({ orders });
});

module.exports = { createOrderFromCart, listOrdersForUser };

