const express = require('express');
const {
  createInterview,
  getInterviewById,
  submitAnswer,
  completeInterview,
  listInterviews
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbMiddleware');

const router = express.Router();

router.post('/', protect, requireDatabase, createInterview);
router.get('/', protect, requireDatabase, listInterviews);
router.get('/:id', protect, requireDatabase, getInterviewById);
router.put('/:id/answer', protect, requireDatabase, submitAnswer);
router.put('/:id/complete', protect, requireDatabase, completeInterview);

module.exports = router;
