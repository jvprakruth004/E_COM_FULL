const express = require('express');
const { authMiddleware, requireRole } = require('../middleware/authMiddleware');

const adminController = require('../controllers/adminController');

const router = express.Router();

// Protect all admin routes
router.use(authMiddleware, requireRole(['admin']));

router.get('/dashboard', adminController.dashboard);

// Products
router.get('/products', adminController.listProducts);
router.post('/products', adminController.createProduct);
router.put('/products/:productId', adminController.updateProduct);
router.delete('/products/:productId', adminController.deleteProduct);

// Orders
router.get('/orders', adminController.listOrders);
router.patch('/orders/:orderId/status', adminController.updateOrderStatus);

// Users
router.get('/users', adminController.listUsers);

module.exports = router;

