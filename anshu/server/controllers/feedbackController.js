const Feedback = require('../models/Feedback');
const Interview = require('../models/Interview');
const { askGemini } = require('../utils/aiClient');

const buildFallbackFeedback = (interview) => {
  const answeredCount = interview.answers.filter((item) => String(item.answer || '').trim()).length;
  const answerRatio = interview.answers.length ? answeredCount / interview.answers.length : 0;
  const score = Math.max(45, Math.min(92, Math.round(55 + answerRatio * 35)));

  return {
    overallScore: score,
    communicationScore: Math.max(45, score - 4),
    technicalScore: Math.max(45, score - 2),
    confidenceScore: Math.max(45, score - 6),
    improvementSuggestions: [
      'Answer with more structure: point, explanation, example.',
      'Use stronger project examples and measurable outcomes.',
      'Practice speaking in short, confident sentences.'
    ],
    finalFeedback: 'This is a fallback feedback report generated when AI analysis is unavailable. Keep practicing with structured answers and project examples.'
  };
};

const generateFeedback = async (req, res) => {
  try {
    const { interviewId } = req.body;

    if (!interviewId) {
      return res.status(400).json({ message: 'interviewId is required' });
    }

    const interview = await Interview.findOne({ _id: interviewId, user: req.user.id });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    const payload = interview.answers.map((a, idx) => ({
      questionNumber: idx + 1,
      question: a.question,
      answer: a.answer
    }));

    const prompt = `You are an expert interview coach. Analyze candidate responses and return strict JSON with keys: overallScore(number), communicationScore(number), technicalScore(number), confidenceScore(number), improvementSuggestions(string[]), finalFeedback(string). Data: ${JSON.stringify(payload)}`;

    let parsed;
    try {
      const raw = await askGemini(prompt);
      parsed = JSON.parse(raw);
    } catch (_error) {
      parsed = buildFallbackFeedback(interview);
    }

    const upserted = await Feedback.findOneAndUpdate(
      { interview: interview._id, user: req.user.id },
      {
        user: req.user.id,
        interview: interview._id,
        overallScore: Number(parsed.overallScore) || 0,
        communicationScore: Number(parsed.communicationScore) || 0,
        technicalScore: Number(parsed.technicalScore) || 0,
        confidenceScore: Number(parsed.confidenceScore) || 0,
        improvementSuggestions: parsed.improvementSuggestions || [],
        finalFeedback: parsed.finalFeedback || ''
      },
      { upsert: true, new: true }
    );

    return res.status(200).json({ feedback: upserted });
  } catch (error) {
    console.error('Generate feedback error:', error.message);
    return res.status(200).json({
      feedback: {
        overallScore: 60,
        communicationScore: 60,
        technicalScore: 60,
        confidenceScore: 60,
        improvementSuggestions: ['Practice structured answers', 'Use more technical examples'],
        finalFeedback: 'Fallback feedback generated because AI analysis failed.'
      },
      fallback: true
    });
  }
};

const getFeedbackByInterview = async (req, res) => {
  try {
    const feedback = await Feedback.findOne({ interview: req.params.interviewId, user: req.user.id });
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    return res.status(200).json({ feedback });
  } catch (error) {
    console.error('Get feedback error:', error.message);
    return res.status(200).json({
      feedback: {
        overallScore: 60,
        communicationScore: 60,
        technicalScore: 60,
        confidenceScore: 60,
        improvementSuggestions: ['Practice more mock interviews'],
        finalFeedback: 'Fallback feedback because the generated report could not be loaded.'
      },
      fallback: true
    });
  }
};

module.exports = { generateFeedback, getFeedbackByInterview };
