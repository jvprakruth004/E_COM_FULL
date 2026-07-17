const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const ApiError = require('../utils/errors/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const fs = require('fs');
const path = require('path');

function parsePagination(query) {
  const page = Math.max(1, Number(query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(query.limit || 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

const dashboard = asyncHandler(async (req, res) => {
  const [usersCount, productsCount, ordersCount] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
  ]);

  return res.json({
    stats: {
      usersCount,
      productsCount,
      ordersCount,
    },
    admin: req.user,
  });
});

const listProducts = asyncHandler(async (req, res) => {
  const { search, category } = req.query || {};
  const { page, limit, skip } = parsePagination(req.query || {});

  const filter = {};
  if (category) filter.category = category;
  if (search) {
    filter.$or = [
      { title: { $regex: String(search), $options: 'i' } },
      { description: { $regex: String(search), $options: 'i' } },
      { category: { $regex: String(search), $options: 'i' } },
    ];
  }

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
  ]);

  return res.json({
    page,
    limit,
    total,
    products,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  return res.status(201).json({ product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const updated = await Product.findByIdAndUpdate(productId, req.body, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Product not found');
  return res.json({ product: updated });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const deleted = await Product.findByIdAndDelete(productId);
  if (!deleted) throw new ApiError(404, 'Product not found');

  if (deleted.image) {
    const imagePath = path.join(__dirname, '..', deleted.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  return res.json({ message: 'Product deleted' });
});

const listOrders = asyncHandler(async (req, res) => {
  const { status, search } = req.query || {};
  const { page, limit, skip } = parsePagination(req.query || {});

  const filter = {};
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { status: { $regex: String(search), $options: 'i' } },
    ];
  }

  const [total, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .populate('user', 'name email role')
      .populate('products.product', 'title price image category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
  ]);

  return res.json({ page, limit, total, orders });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body || {};
  const allowed = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) throw new ApiError(400, 'Invalid status');

  const updated = await Order.findByIdAndUpdate(orderId, { status }, { new: true, runValidators: true });
  if (!updated) throw new ApiError(404, 'Order not found');

  return res.json({ order: updated });
});

const listUsers = asyncHandler(async (req, res) => {
  const { search, role } = req.query || {};
  const { page, limit, skip } = parsePagination(req.query || {});

  const filter = {};
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: String(search), $options: 'i' } },
      { email: { $regex: String(search), $options: 'i' } },
    ];
  }

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).select('name email role').sort({ createdAt: -1 }).skip(skip).limit(limit),
  ]);

  return res.json({ page, limit, total, users });
});

module.exports = {
  dashboard,
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  listOrders,
  updateOrderStatus,
  listUsers,
};

