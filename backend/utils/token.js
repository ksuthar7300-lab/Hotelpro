const jwt = require('jsonwebtoken');

const DAYS_7 = 7 * 24 * 60 * 60 * 1000;

exports.sendToken = (user, status, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: DAYS_7,
  });
  res.status(status).json({ token, user });
};
