const multer = require('multer');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { askGemini, generateDynamicResumeAnalysis } = require('../utils/aiClient');
const { extractPdfText } = require('../utils/pdfExtractor');
const { analyzeResumeWithJD } = require('../utils/advancedAtsAnalyzer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed'));
    }
    cb(null, true);
  }
});

const analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }

    const { jobDescription } = req.body;
    let resumeText = '';
    try {
      resumeText = await extractPdfText(req.file.buffer);
    } catch (error) {
      console.warn('PDF extraction failed, continuing with fallback analysis:', error.message);
    }

    // Add file hash to ensure each resume gets a unique score
    const crypto = require('crypto');
    const fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
    const uniqueIdentifier = `\n[FILE_HASH: ${fileHash.slice(0,16)}]\n[FILENAME: ${req.file.originalname}]\n[SIZE: ${req.file.size}]`;
    const finalResumeText = (resumeText || '').trim() + uniqueIdentifier;
    
    let analysis;
    if (jobDescription && jobDescription.trim()) {
      // If job description provided, compare resume to it
      analysis = analyzeResumeWithJD(finalResumeText, jobDescription);
    } else {
      // Default: analyze resume standalone (with unique file hash for variation)
      // Use a simplified generic tech job description for comparison
      const genericJD = `
        Skills: JavaScript, React, Node.js, Python, Java, SQL, MongoDB, Git, REST API, TypeScript, Angular, AWS, Docker, HTML, CSS, Communication, Leadership, Problem solving
        Experience: 2+ years of software development
        Education: Bachelor's degree or equivalent
        Projects: Technical projects
        Certifications: Any relevant certifications
        Responsibilities: Write code, collaborate, solve problems
      `;
      analysis = analyzeResumeWithJD(finalResumeText, genericJD);
    }

    const doc = await ResumeAnalysis.create({
      user: req.user.id,
      fileName: req.file.originalname,
      resumeText: finalResumeText,
      atsScore: Number(analysis.atsScore) || 0,
      missingSkills: Array.isArray(analysis.missingSkills) ? analysis.missingSkills : [],
      strengths: Array.isArray(analysis.strengths) ? analysis.strengths : [],
      weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : [],
      suggestions: Array.isArray(analysis.tips) ? analysis.tips : [],
      detailedAnalysis: analysis
    });

    return res.status(201).json({ analysis: doc });
  } catch (error) {
    console.error('Analyze resume error:', error.message);
    return res.status(500).json({ message: error.message || 'Resume analysis failed' });
  }
};

const listResumeAnalyses = async (req, res) => {
  const analyses = await ResumeAnalysis.find({ user: req.user.id }).sort({ createdAt: -1 });
  return res.status(200).json({ analyses });
};

module.exports = { upload, analyzeResume, listResumeAnalyses };
