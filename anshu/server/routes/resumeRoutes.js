const express = require('express');
const { upload, analyzeResume, listResumeAnalyses } = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const { requireDatabase } = require('../middleware/dbMiddleware');

const router = express.Router();

router.post('/analyze', protect, requireDatabase, upload.single('resume'), analyzeResume);
router.get('/', protect, requireDatabase, listResumeAnalyses);

module.exports = router;
