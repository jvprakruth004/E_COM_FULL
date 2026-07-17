const User = require('../models/User');
const ApiError = require('../utils/errors/ApiError');
const { hashPassword, verifyPassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');
const asyncHandler = require('../utils/asyncHandler');

const DEFAULT_ROLE = 'user';

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email already in use');

  const hashedPassword = await hashPassword(password);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: role || DEFAULT_ROLE,
  });

  return res.status(201).json({
    message: 'User registered successfully',
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password is select:false
  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const ok = await verifyPassword(password, user.password);
  if (!ok) throw new ApiError(401, 'Invalid email or password');

  const token = signToken({ sub: user._id.toString(), email: user.email, role: user.role });

  return res.json({
    message: 'Login successful',
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

const logout = asyncHandler(async (req, res) => {
  // Stateless JWT logout: client should discard token.
  // If you later add refresh tokens/blacklist, this can be extended.
  return res.json({ message: 'Logged out successfully' });
});

module.exports = { register, login, logout };

