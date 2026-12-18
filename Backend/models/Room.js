const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, unique: true, trim: true },
    roomType: {
      type: String,
      enum: ['Single', 'Double', 'Suite', 'Deluxe'],
      required: true,
    },
    pricePerNight: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['available', 'occupied', 'maintenance', 'reserved'],
      default: 'available',
    },
    amenities: [{ type: String }], // ['WiFi', 'AC', 'TV']
  },
  { timestamps: true } // createdAt aur updatedAt automatic
);

module.exports = mongoose.model('Room', roomSchema);