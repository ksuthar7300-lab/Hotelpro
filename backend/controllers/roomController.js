const Room = require('../models/Room');
const Booking = require('../models/Booking');
const asyncHandler = require('../middleware/async');
const httpError = require('../utils/httpError');

const FIELDS = ['roomNumber', 'type', 'price', 'capacity', 'status', 'description', 'amenities', 'images'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const buildFilter = async (q, { hideMaintenance }) => {
  const filter = {};
  if (q.type) filter.type = q.type;
  if (q.capacity) filter.capacity = { $gte: Number(q.capacity) };
  if (q.minPrice || q.maxPrice) {
    filter.price = {};
    if (q.minPrice) filter.price.$gte = Number(q.minPrice);
    if (q.maxPrice) filter.price.$lte = Number(q.maxPrice);
  }
  if (q.status) filter.status = q.status;
  if (hideMaintenance && !q.status) filter.status = { $ne: 'maintenance' };

  // Date-range availability: exclude rooms with an active booking that overlaps.
  if (q.checkIn && q.checkOut) {
    const ci = new Date(q.checkIn);
    const co = new Date(q.checkOut);
    if (isNaN(ci) || isNaN(co) || co <= ci) throw httpError(400, 'Invalid date range');
    const busy = await Booking.find({
      status: { $in: Booking.ACTIVE_STATUSES },
      checkIn: { $lt: co },
      checkOut: { $gt: ci },
    }).distinct('room');
    filter._id = { $nin: busy };
    if (filter.status === undefined || filter.status === 'occupied') {
      // Occupancy for a date range is decided by bookings, not the live status flag.
      filter.status = { $ne: 'maintenance' };
    }
  }
  return filter;
};

// Public: guest-facing list (never shows maintenance rooms)
exports.list = asyncHandler(async (req, res) => {
  const filter = await buildFilter(req.query, { hideMaintenance: true });
  const rooms = await Room.find(filter).sort({ price: 1, roomNumber: 1 });
  res.json({ rooms });
});

// Staff/Admin: every room
exports.listAll = asyncHandler(async (req, res) => {
  const filter = await buildFilter(req.query, { hideMaintenance: false });
  const rooms = await Room.find(filter).sort({ roomNumber: 1 });
  res.json({ rooms });
});

exports.get = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw httpError(404, 'Room not found');
  res.json({ room });
});

exports.create = asyncHandler(async (req, res) => {
  const room = await Room.create(pick(req.body));
  res.status(201).json({ room });
});

exports.update = asyncHandler(async (req, res) => {
  const room = await Room.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!room) throw httpError(404, 'Room not found');
  res.json({ room });
});

exports.remove = asyncHandler(async (req, res) => {
  const active = await Booking.exists({ room: req.params.id, status: { $in: Booking.ACTIVE_STATUSES } });
  if (active) throw httpError(400, 'Room has active bookings');
  const room = await Room.findByIdAndDelete(req.params.id);
  if (!room) throw httpError(404, 'Room not found');
  res.json({ message: 'Room deleted' });
});
