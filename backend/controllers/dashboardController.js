const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const asyncHandler = require('../middleware/async');

const POPULATE = [
  { path: 'guest', select: 'name email phone' },
  { path: 'room', select: 'roomNumber type price' },
  { path: 'payment' },
];

exports.stats = asyncHandler(async (_req, res) => {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  const [roomAgg, arrivals, departures, inHouse, upcoming, revenueAgg, pendingPayments] = await Promise.all([
    Room.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.find({ status: 'booked', checkIn: { $gte: start, $lt: end } }).populate(POPULATE),
    Booking.find({ status: 'checked-in', checkOut: { $lte: end } }).populate(POPULATE),
    Booking.countDocuments({ status: 'checked-in' }),
    Booking.countDocuments({ status: 'booked', checkIn: { $gte: end } }),
    Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Payment.countDocuments({ status: 'pending' }),
  ]);

  const rooms = { total: 0, available: 0, occupied: 0, maintenance: 0 };
  roomAgg.forEach(({ _id, count }) => {
    rooms[_id] = count;
    rooms.total += count;
  });
  const sellable = rooms.total - rooms.maintenance;

  res.json({
    rooms,
    occupancyRate: sellable ? Math.round((rooms.occupied / sellable) * 100) : 0,
    inHouse,
    upcoming,
    revenue: revenueAgg[0] ? revenueAgg[0].total : 0,
    pendingPayments,
    arrivals,
    departures,
  });
});
