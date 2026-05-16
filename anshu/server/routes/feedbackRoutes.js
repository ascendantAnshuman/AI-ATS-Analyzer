const express = require('express');
const { generateFeedback, getFeedbackByInterview } = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbMiddleware');

const router = express.Router();

router.post('/generate', protect, requireDatabase, generateFeedback);
router.get('/interview/:interviewId', protect, requireDatabase, getFeedbackByInterview);

module.exports = router;
