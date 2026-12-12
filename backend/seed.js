require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');

const day = (offset) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return new Date(d.getTime() + offset * 86400000);
};

(async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Room.deleteMany(), Booking.deleteMany(), Payment.deleteMany()]);

  const [, , guest] = await User.create([
    { name: 'Admin', email: 'admin@hotelpro.com', password: 'Admin@123', role: 'admin' },
    { name: 'Front Desk', email: 'staff@hotelpro.com', password: 'Staff@123', role: 'staff' },
    { name: 'Demo Guest', email: 'guest@hotelpro.com', password: 'Guest@123', role: 'guest' },
  ]);

  const base = ['wifi', 'air conditioning', 'tv'];
  const rooms = await Room.create([
    { roomNumber: '101', type: 'single', price: 60, capacity: 1, amenities: base, description: 'Compact and quiet, ideal for solo travellers.' },
    { roomNumber: '102', type: 'single', price: 65, capacity: 1, amenities: base, description: 'Garden-facing single with a work desk.' },
    { roomNumber: '103', type: 'single', price: 60, capacity: 1, amenities: base, description: 'Cosy single near the lobby.' },
    { roomNumber: '201', type: 'double', price: 95, capacity: 2, amenities: [...base, 'mini bar'], description: 'Queen bed, city view, spacious bathroom.' },
    { roomNumber: '202', type: 'double', price: 95, capacity: 2, amenities: [...base, 'mini bar'], description: 'Twin beds option, bright and airy.' },
    { roomNumber: '203', type: 'double', price: 105, capacity: 3, amenities: [...base, 'mini bar', 'balcony'], description: 'Double with balcony and sofa bed.' },
    { roomNumber: '204', type: 'double', price: 90, capacity: 2, amenities: base, description: 'Comfortable double on the second floor.' },
    { roomNumber: '301', type: 'deluxe', price: 140, capacity: 3, amenities: [...base, 'mini bar', 'balcony', 'bathtub'], description: 'King bed, balcony and soaking tub.' },
    { roomNumber: '302', type: 'deluxe', price: 150, capacity: 3, amenities: [...base, 'mini bar', 'balcony', 'bathtub'], description: 'Corner deluxe with panoramic windows.' },
    { roomNumber: '303', type: 'deluxe', price: 135, capacity: 2, amenities: [...base, 'mini bar', 'bathtub'], status: 'maintenance', description: 'Currently being refurbished.' },
    { roomNumber: '401', type: 'suite', price: 240, capacity: 4, amenities: [...base, 'mini bar', 'balcony', 'bathtub', 'lounge', 'kitchenette'], description: 'Two-room suite with lounge and kitchenette.' },
    { roomNumber: '402', type: 'suite', price: 320, capacity: 4, amenities: [...base, 'mini bar', 'balcony', 'bathtub', 'lounge', 'kitchenette', 'city view'], description: 'Top-floor penthouse suite.' },
  ]);

  const make = async (room, ci, co, status, paid) => {
    const total = Math.ceil((co - ci) / 86400000) * room.price;
    const b = await Booking.create({ guest: guest._id, room: room._id, checkIn: ci, checkOut: co, guestsCount: 1, totalPrice: total, status });
    const p = await Payment.create({
      booking: b._id, user: guest._id, amount: total,
      status: paid ? 'paid' : 'pending', method: 'mock',
      ...(paid && { paidAt: new Date(), transactionId: `MOCK-SEED${Math.floor(Math.random() * 9000 + 1000)}` }),
    });
    b.payment = p._id;
    await b.save();
    return b;
  };

  await make(rooms[0], day(-1), day(2), 'checked-in', true);
  await Room.findByIdAndUpdate(rooms[0]._id, { status: 'occupied' });
  await make(rooms[3], day(0), day(3), 'booked', false);
  await make(rooms[7], day(5), day(8), 'booked', true);
  await make(rooms[4], day(-6), day(-3), 'checked-out', true);

  console.log('Seeded.\n  admin@hotelpro.com / Admin@123\n  staff@hotelpro.com / Staff@123\n  guest@hotelpro.com / Guest@123');
  await mongoose.disconnect();
})();
