const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateRequest');
const { createOrderSchema } = require('../validators/orderSchemas');
const { createOrderFromCart, listOrdersForUser } = require('../controllers/orderController');

const router = express.Router();

router.use(authMiddleware);

router.post('/from-cart', validateRequest(createOrderSchema), createOrderFromCart);
router.get('/', listOrdersForUser);

module.exports = router;

