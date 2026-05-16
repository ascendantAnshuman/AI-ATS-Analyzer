const User = require('../models/User');
const Interview = require('../models/Interview');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Feedback = require('../models/Feedback');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error('Profile load error:', error.message);
    return res.status(200).json({
      user: {
        _id: req.user.id,
        name: 'User',
        email: 'user@example.com'
      },
      fallback: true
    });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [interviewsCount, completedInterviews, resumeCount, feedbackDocs] = await Promise.all([
      Interview.countDocuments({ user: req.user.id }),
      Interview.countDocuments({ user: req.user.id, completed: true }),
      ResumeAnalysis.countDocuments({ user: req.user.id }),
      Feedback.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(20)
    ]);

    const avgOverall = feedbackDocs.length
      ? Math.round(feedbackDocs.reduce((sum, item) => sum + (item.overallScore || 0), 0) / feedbackDocs.length)
      : 0;

    return res.status(200).json({
      stats: {
        interviewsCount,
        completedInterviews,
        resumeCount,
        avgOverallScore: avgOverall
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error.message);
    return res.status(200).json({
      stats: {
        interviewsCount: 0,
        completedInterviews: 0,
        resumeCount: 0,
        avgOverallScore: 0
      },
      fallback: true
    });
  }
};

const getHistory = async (req, res) => {
  try {
    const interviews = await Interview.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
    const feedback = await Feedback.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
    const resumes = await ResumeAnalysis.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);

    return res.status(200).json({ interviews, feedback, resumes });
  } catch (error) {
    console.error('History load error:', error.message);
    return res.status(200).json({ interviews: [], feedback: [], resumes: [], fallback: true });
  }
};

module.exports = { getProfile, getDashboardStats, getHistory };
