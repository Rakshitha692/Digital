const express = require('express');
const router = express.Router();
const { generateToken, getMyTokens, getTokenPosition, getTokenById } = require('../controllers/tokenController');
const { protect } = require('../middleware/auth');

// Protected routes
router.post('/generate', protect, generateToken);
router.get('/my', protect, getMyTokens);
router.get('/position/:id', protect, getTokenPosition);
router.get('/:id', protect, getTokenById);

module.exports = router;
