const Booking = require('../models/Booking');
const Room = require('../models/Room');

const ACTIVE = ['confirmed', 'checked_in'];

// Overlap wale bookings ki room IDs nikalo
const getBookedRoomIds = async (checkIn, checkOut) => {
  const booked = await Booking.find({
    status: { $in: ACTIVE },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  }).select('room');
  return booked.map((b) => b.room);
};

// GET /api/bookings/available?checkIn=2026-12-20&checkOut=2026-12-22&roomType=Double
exports.getAvailableRooms = async (req, res) => {
  try {
    const { checkIn, checkOut, roomType } = req.query;
    if (!checkIn || !checkOut) {
      return res.status(400).json({ message: 'checkIn and checkOut required' });
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (isNaN(start) || isNaN(end) || end <= start) {
      return res.status(400).json({ message: 'Invalid dates' });
    }

    const bookedIds = await getBookedRoomIds(start, end);

    const filter = {
      _id: { $nin: bookedIds },
      status: { $ne: 'maintenance' },
    };
    if (roomType) filter.roomType = roomType;

    const rooms = await Room.find(filter).sort({ roomNumber: 1 });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { roomId, checkIn, checkOut } = req.body;

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(start) || isNaN(end)) {
      return res.status(400).json({ message: 'Invalid dates' });
    }
    if (end <= start) {
      return res.status(400).json({ message: 'Check-out must be after check-in' });
    }
    if (start < today) {
      return res.status(400).json({ message: 'Check-in cannot be in the past' });
    }

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (room.status === 'maintenance') {
      return res.status(400).json({ message: 'Room is under maintenance' });
    }

    // Double booking check
    const conflict = await Booking.findOne({
      room: roomId,
      status: { $in: ACTIVE },
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    });
    if (conflict) {
      return res.status(409).json({ message: 'Room already booked for these dates' });
    }

    const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * room.pricePerNight;

    const booking = await Booking.create({
      user: req.user._id,
      room: roomId,
      checkIn: start,
      checkOut: end,
      totalPrice,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET /api/bookings/my
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('room', 'roomNumber roomType pricePerNight')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings  (admin)
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('room', 'roomNumber roomType')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/bookings/:id/cancel
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: `Cannot cancel a ${booking.status} booking` });
    }

    booking.status = 'cancelled';
    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/bookings/:id/checkin  (admin)
exports.checkIn = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Only confirmed bookings can check in' });
    }

    booking.status = 'checked_in';
    await booking.save();
    await Room.findByIdAndUpdate(booking.room, { status: 'occupied' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/bookings/:id/checkout  (admin)
exports.checkOut = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'checked_in') {
      return res.status(400).json({ message: 'Only checked-in bookings can check out' });
    }

    booking.status = 'checked_out';
    await booking.save();
    await Room.findByIdAndUpdate(booking.room, { status: 'available' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};