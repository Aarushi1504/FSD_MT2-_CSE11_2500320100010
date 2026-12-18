const Room = require('../models/Room');
const Booking = require('../models/Booking');
const User = require('../models/User');

// GET /api/dashboard
exports.getStats = async (req, res) => {
  try {
    const [totalRooms, available, occupied, maintenance, totalUsers, totalBookings] =
      await Promise.all([
        Room.countDocuments(),
        Room.countDocuments({ status: 'available' }),
        Room.countDocuments({ status: 'occupied' }),
        Room.countDocuments({ status: 'maintenance' }),
        User.countDocuments({ role: 'user' }),
        Booking.countDocuments(),
      ]);

    const revenueData = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'checked_in', 'checked_out'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);

    res.json({
      totalRooms,
      available,
      occupied,
      maintenance,
      totalUsers,
      totalBookings,
      totalRevenue: revenueData[0]?.total || 0,
      occupancyRate: totalRooms ? Math.round((occupied / totalRooms) * 100) : 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};