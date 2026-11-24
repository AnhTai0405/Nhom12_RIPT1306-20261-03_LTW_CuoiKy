const express = require('express');
const { listRooms, getRoom } = require('../controllers/publicController');

const router = express.Router();

// Công khai: không dùng protect/authorize
router.get('/rooms', listRooms);
router.get('/rooms/:id', getRoom);

module.exports = router;