const express = require('express');
const { getCart, addItem, updateItem, removeItem } = require('../controllers/cartController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateRequest');
const { addItemSchema, updateItemSchema, removeItemSchema } = require('../validators/cartSchemas');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getCart);
router.post('/items', validateRequest(addItemSchema), addItem);
router.patch('/items/:cartItemId', validateRequest(updateItemSchema), updateItem);
router.delete('/items/:productId', validateRequest(removeItemSchema), removeItem);

module.exports = router;

