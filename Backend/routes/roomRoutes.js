const express = require('express');
const router = express.Router();
const {
  createRoom, getRooms, getRoom, updateRoom, deleteRoom,
} = require('../controllers/roomController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/').get(getRooms).post(protect, adminOnly, createRoom);
router.route('/:id')
  .get(getRoom)
  .put(protect, adminOnly, updateRoom)
  .delete(protect, adminOnly, deleteRoom);

module.exports = router;