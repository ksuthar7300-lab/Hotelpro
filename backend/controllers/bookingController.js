const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Payment = require('../models/Payment');
const User = require('../models/User');
const asyncHandler = require('../middleware/async');
const httpError = require('../utils/httpError');

const DAY = 24 * 60 * 60 * 1000;
const POPULATE = [
  { path: 'guest', select: 'name email phone' },
  { path: 'room', select: 'roomNumber type price' },
  { path: 'payment' },
];
const isStaff = (u) => u.role === 'staff' || u.role === 'admin';

// Next allowed status for each current status
const TRANSITIONS = { booked: 'checked-in', 'checked-in': 'checked-out' };

const loadBooking = async (id, user) => {
  const booking = await Booking.findById(id).populate(POPULATE);
  if (!booking) throw httpError(404, 'Booking not found');
  const ownerId = booking.guest._id || booking.guest;
  if (!isStaff(user) && String(ownerId) !== String(user._id)) throw httpError(403, 'Forbidden');
  return booking;
};

exports.create = asyncHandler(async (req, res) => {
  const { roomId, checkIn, checkOut, guestsCount = 1, notes, guestId } = req.body;
  const ci = new Date(checkIn);
  const co = new Date(checkOut);
  if (!roomId || isNaN(ci) || isNaN(co)) throw httpError(400, 'roomId, checkIn and checkOut are required');
  if (co <= ci) throw httpError(400, 'Check-out must be after check-in');

  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  if (ci < todayStart) throw httpError(400, 'Check-in cannot be in the past');

  const room = await Room.findById(roomId);
  if (!room) throw httpError(404, 'Room not found');
  if (room.status === 'maintenance') throw httpError(400, 'Room is under maintenance');
  if (Number(guestsCount) > room.capacity) throw httpError(400, `Room sleeps at most ${room.capacity}`);

  let guest = req.user._id;
  if (isStaff(req.user)) {
    if (!guestId || !(await User.exists({ _id: guestId }))) throw httpError(400, 'guestId is required for staff bookings');
    guest = guestId;
  }

  if (await Booking.hasOverlap(room._id, ci, co)) throw httpError(409, 'Room is already booked for those dates');

  const nights = Math.ceil((co - ci) / DAY);
  const totalPrice = nights * room.price;

  const booking = await Booking.create({ guest, room: room._id, checkIn: ci, checkOut: co, guestsCount, totalPrice, notes });
  const payment = await Payment.create({ booking: booking._id, user: guest, amount: totalPrice });
  booking.payment = payment._id;
  await booking.save();

  res.status(201).json({ booking: await booking.populate(POPULATE) });
});

exports.mine = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id }).populate(POPULATE).sort({ createdAt: -1 });
  res.json({ bookings });
});

exports.list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.guest) filter.guest = req.query.guest;
  if (req.query.room) filter.room = req.query.room;
  const bookings = await Booking.find(filter).populate(POPULATE).sort({ createdAt: -1 }).limit(200);
  res.json({ bookings });
});

exports.get = asyncHandler(async (req, res) => {
  res.json({ booking: await loadBooking(req.params.id, req.user) });
});

exports.cancel = asyncHandler(async (req, res) => {
  const booking = await loadBooking(req.params.id, req.user);
  if (booking.status !== 'booked') throw httpError(400, `Cannot cancel a booking that is ${booking.status}`);

  const payment = booking.payment;
  if (payment) {
    if (payment.status === 'paid') {
      payment.status = 'refunded';
      payment.refundedAt = new Date();
      await payment.save();
    } else if (payment.status === 'pending') {
      await Payment.findByIdAndDelete(payment._id);
      booking.payment = undefined;
    }
  }
  booking.status = 'cancelled';
  await booking.save();
  res.json({ booking: await Booking.findById(booking._id).populate(POPULATE) });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const booking = await loadBooking(req.params.id, req.user);
  const next = TRANSITIONS[booking.status];
  if (!next || req.body.status !== next) {
    throw httpError(400, `Invalid transition from ${booking.status} to ${req.body.status}`);
  }

  const roomId = booking.room._id;
  if (next === 'checked-in') {
    const room = await Room.findById(roomId);
    if (room.status === 'maintenance') throw httpError(400, 'Room is under maintenance');
    await Room.findByIdAndUpdate(roomId, { status: 'occupied' });
  } else {
    await Room.findByIdAndUpdate(roomId, { status: 'available' });
  }

  booking.status = next;
  await booking.save();
  res.json({ booking: await Booking.findById(booking._id).populate(POPULATE) });
});
