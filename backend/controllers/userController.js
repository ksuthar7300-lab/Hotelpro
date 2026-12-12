const User = require('../models/User');
const asyncHandler = require('../middleware/async');
const httpError = require('../utils/httpError');

exports.list = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ users });
});

exports.create = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  const user = await User.create({ name, email, password, phone, role: role || 'staff' });
  res.status(201).json({ user });
});

exports.update = asyncHandler(async (req, res) => {
  const { name, phone, role, isActive } = req.body;
  if (String(req.params.id) === String(req.user._id) && (role !== undefined || isActive === false)) {
    throw httpError(400, 'You cannot change your own role or disable yourself');
  }
  const patch = Object.fromEntries(
    Object.entries({ name, phone, role, isActive }).filter(([, v]) => v !== undefined)
  );
  const user = await User.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true });
  if (!user) throw httpError(404, 'User not found');
  res.json({ user });
});
