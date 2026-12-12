const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const asyncHandler = require('../middleware/async');
const httpError = require('../utils/httpError');

const isStaff = (u) => u.role === 'staff' || u.role === 'admin';

exports.list = asyncHandler(async (_req, res) => {
  const payments = await Payment.find()
    .populate({ path: 'booking', select: 'checkIn checkOut status room', populate: { path: 'room', select: 'roomNumber' } })
    .populate({ path: 'user', select: 'name email' })
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ payments });
});

// Mock checkout. To go live with Stripe: create a PaymentIntent here for method === 'stripe',
// store stripePaymentIntentId, and flip status to 'paid' from a verified webhook.
exports.pay = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.bookingId).populate('payment');
  if (!booking) throw httpError(404, 'Booking not found');
  if (!isStaff(req.user) && String(booking.guest) !== String(req.user._id)) throw httpError(403, 'Forbidden');
  if (booking.status === 'cancelled') throw httpError(400, 'Booking is cancelled');

  const payment = booking.payment;
  if (!payment) throw httpError(404, 'No payment record for this booking');
  if (payment.status !== 'pending') throw httpError(400, `Payment is already ${payment.status}`);

  const method = req.body.method || 'mock';
  if (method === 'stripe') throw httpError(501, 'Stripe is not configured yet');
  if (method === 'cash' && !isStaff(req.user)) throw httpError(403, 'Only staff can record cash payments');
  if (!['mock', 'cash'].includes(method)) throw httpError(400, 'Invalid payment method');

  payment.method = method;
  payment.status = 'paid';
  payment.paidAt = new Date();
  payment.transactionId = `${method.toUpperCase()}-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
  await payment.save();
  res.json({ payment });
});

exports.refund = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw httpError(404, 'Payment not found');
  if (payment.status !== 'paid') throw httpError(400, 'Only paid payments can be refunded');
  payment.status = 'refunded';
  payment.refundedAt = new Date();
  await payment.save();
  res.json({ payment });
});
