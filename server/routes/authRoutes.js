const express = require('express');
const { register, login, logout } = require('../controllers/authController');
const ApiError = require('../utils/errors/ApiError');
const { validateRequest } = require('../middleware/validateRequest');
const { registerSchema, loginSchema } = require('../validators/authSchemas');

const router = express.Router();

router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);

// Stateless logout (client discards token)
router.post('/logout', (req, res, next) => {
  try {
    return logout(req, res, next);
  } catch (e) {
    next(e);
  }
});

module.exports = router;

