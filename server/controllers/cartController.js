const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/errors/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
  return res.json({ cart: cart || { user: req.user.id, items: [] } });
});

const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.stock < quantity) throw new ApiError(400, 'Insufficient stock');

  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) {
    const created = await Cart.create({
      user: req.user.id,
      items: [{ product: productId, quantity }],
    });
    return res.status(201).json({ cart: created });
  }

  const existingItem = cart.items.find((i) => i.product.toString() === productId);
  if (existingItem) {
    const newQty = existingItem.quantity + quantity;
    if (product.stock < newQty) throw new ApiError(400, 'Insufficient stock');
    existingItem.quantity = newQty;
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();
  return res.json({ cart });
});

const updateItem = asyncHandler(async (req, res) => {
  const { cartItemId } = req.params;
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const target = cart.items.find((i) => i._id?.toString() === cartItemId);
  if (!target) throw new ApiError(404, 'Cart item not found');

  const productId = target.product;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.stock < quantity) throw new ApiError(400, 'Insufficient stock');

  target.quantity = quantity;
  await cart.save();
  return res.json({ cart });
});


const removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  cart.items = cart.items.filter((i) => i.product.toString() !== productId);
  await cart.save();

  return res.json({ cart });
});

module.exports = { getCart, addItem, updateItem, removeItem };

