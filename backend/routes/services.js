const express = require('express');
const router = express.Router();
const { getServices, getService, createService, initializeServices } = require('../controllers/serviceController');
const { protect, adminOnly } = require('../middleware/auth');

// Public routes
router.get('/', getServices);
router.get('/:id', getService);

// Admin routes
router.post('/', protect, adminOnly, createService);
router.post('/initialize', protect, adminOnly, initializeServices);

module.exports = router;
