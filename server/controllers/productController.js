const Product = require('../models/Product');
const ApiError = require('../utils/errors/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const fs = require('fs');
const path = require('path');

const listProducts = asyncHandler(async (req, res) => {
  const { category } = req.query || {};
  const filter = {};
  if (category) filter.category = category;

  const products = await Product.find(filter).sort({ createdAt: -1 });
  return res.json({ products });
});

const getProductById = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');
  return res.json({ product });
});

const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };

  if (req.file) {
    data.image = `/uploads/${req.file.filename}`;
  }

  const product = await Product.create(data);
  return res.status(201).json({ product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const data = { ...req.body };

  if (req.file) {
    data.image = `/uploads/${req.file.filename}`;

    const existing = await Product.findById(productId);
    if (existing && existing.image) {
      const oldPath = path.join(__dirname, '..', existing.image);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }
  }

  const updated = await Product.findByIdAndUpdate(productId, data, { new: true, runValidators: true });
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

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

