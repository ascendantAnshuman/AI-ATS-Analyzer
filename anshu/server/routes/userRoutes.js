const express = require('express');
const { getProfile, getDashboardStats, getHistory } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbMiddleware');

const router = express.Router();

router.get('/profile', protect, requireDatabase, getProfile);
router.get('/stats', protect, requireDatabase, getDashboardStats);
router.get('/history', protect, requireDatabase, getHistory);

module.exports = router;
