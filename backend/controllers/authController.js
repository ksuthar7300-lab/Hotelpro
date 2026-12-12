const User = require('../models/User');
const asyncHandler = require('../middleware/async');
const httpError = require('../utils/httpError');
const { sendToken } = require('../utils/token');

// Public registration always creates a guest. Staff/admin are created by an admin.
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  const user = await User.create({ name, email, password, phone, role: 'guest' });
  sendToken(user, 201, res);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw httpError(401, 'Invalid email or password');
  if (!user.isActive) throw httpError(403, 'Account is disabled');
  sendToken(user, 200, res);
});

exports.logout = (_req, res) => {
  res.clearCookie('token', { httpOnly: true, sameSite: 'lax' });
  res.json({ message: 'Logged out' });
};

exports.me = (req, res) => res.json({ user: req.user });
