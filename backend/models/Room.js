const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, unique: true, trim: true },
    type: {
      type: String,
      enum: ['single', 'double', 'deluxe', 'suite'],
      required: true,
    },
    price: { type: Number, required: true, min: 0 }, // per night
    capacity: { type: Number, default: 2, min: 1 },
    status: {
      type: String,
      enum: ['available', 'occupied', 'maintenance'],
      default: 'available',
    },
    description: { type: String, trim: true },
    amenities: [{ type: String, trim: true }],
    images: [{ type: String }],
  },
  { timestamps: true }
);

roomSchema.index({ type: 1, status: 1, price: 1 });

module.exports = mongoose.model('Room', roomSchema);
