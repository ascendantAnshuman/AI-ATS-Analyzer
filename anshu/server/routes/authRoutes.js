const express = require('express');
const { signup, login, me } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbMiddleware');

const router = express.Router();

router.post('/signup', requireDatabase, signup);
router.post('/login', requireDatabase, login);
router.get('/me', protect, requireDatabase, me);

module.exports = router;
