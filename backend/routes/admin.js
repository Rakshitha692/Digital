const express = require('express');
const router = express.Router();
const { callNextToken, completeToken, getAllQueues } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

// Admin routes
router.post('/next/:serviceId', protect, adminOnly, callNextToken);
router.post('/complete/:tokenId', protect, adminOnly, completeToken);
router.get('/queues/all', protect, adminOnly, getAllQueues);

module.exports = router;
