const express = require('express');
const router = express.Router();
const {
  getAvailableRooms, createBooking, getMyBookings,
  getAllBookings, cancelBooking, checkIn, checkOut,
} = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/available', getAvailableRooms);
router.get('/my', protect, getMyBookings);
router.get('/', protect, adminOnly, getAllBookings);
router.post('/', protect, createBooking);
router.put('/:id/cancel', protect, cancelBooking);
router.put('/:id/checkin', protect, adminOnly, checkIn);
router.put('/:id/checkout', protect, adminOnly, checkOut);

module.exports = router;