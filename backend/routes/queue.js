const express = require('express');
const router = express.Router();
const { getQueue } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

// Admin routes
router.get('/:serviceId', protect, adminOnly, getQueue);

module.exports = router;
