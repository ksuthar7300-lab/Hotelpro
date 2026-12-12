const mongoose = require('mongoose');

const ACTIVE_STATUSES = ['booked', 'checked-in'];

const bookingSchema = new mongoose.Schema(
  {
    guest: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    checkIn: { type: Date, required: true },
    checkOut: {
      type: Date,
      required: true,
      validate: {
        validator: function (v) {
          return v > this.checkIn;
        },
        message: 'checkOut must be after checkIn',
      },
    },
    guestsCount: { type: Number, default: 1, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'checked-out', 'cancelled'],
      default: 'booked',
    },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

bookingSchema.index({ room: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index({ guest: 1, createdAt: -1 });

// Returns true if the room has an active booking overlapping [checkIn, checkOut)
bookingSchema.statics.hasOverlap = async function (roomId, checkIn, checkOut, excludeId) {
  const query = {
    room: roomId,
    status: { $in: ACTIVE_STATUSES },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  };
  if (excludeId) query._id = { $ne: excludeId };
  return !!(await this.exists(query));
};

bookingSchema.statics.ACTIVE_STATUSES = ACTIVE_STATUSES;

module.exports = mongoose.model('Booking', bookingSchema);
