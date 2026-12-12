const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('./async');
const httpError = require('../utils/httpError');

exports.protect = asyncHandler(async (req, _res, next) => {
  let token = req.cookies && req.cookies.token;
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) token = header.split(' ')[1];
  if (!token) throw httpError(401, 'Not authenticated');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, 'Invalid or expired token');
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw httpError(401, 'Account not found or disabled');
  req.user = user;
  next();
});

exports.authorize =
  (...roles) =>
  (req, _res, next) =>
    roles.includes(req.user.role) ? next() : next(httpError(403, 'Forbidden'));
