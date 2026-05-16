const Interview = require('../models/Interview');

const { askGemini, generateMCQQuestions } = require('../utils/aiClient');

const fallbackMcqQuestions = (role, difficulty) => {
  const questionBank = {
    'Frontend Developer': [
      {
        question: 'What does HTML stand for?',
        options: ['HyperText Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language'],
        correct: 0
      },
      {
        question: 'Which React hook is used for state?',
        options: ['useState', 'useEffect', 'useMemo', 'useRef'],
        correct: 0
      },
      {
        question: 'What is the purpose of CSS?',
        options: ['Styling web pages', 'Managing databases', 'Handling server routes', 'Storing data'],
        correct: 0
      },
      {
        question: 'Which of these is a JavaScript framework/library?',
        options: ['React', 'MySQL', 'Docker', 'Nginx'],
        correct: 0
      },
      {
        question: 'What is the DOM?',
        options: ['Document Object Model', 'Data Object Manager', 'Digital Output Mode', 'Design Object Map'],
        correct: 0
      },
      {
        question: 'What does responsive design mean?',
        options: ['Adapts to screen sizes', 'Uses only CSS', 'Works offline', 'Has animations'],
        correct: 0
      },
      {
        question: 'What is an API?',
        options: ['Application Programming Interface', 'Advanced Program Input', 'Application Process Interaction', 'Automated Program Interface'],
        correct: 0
      },
      {
        question: 'What is the virtual DOM?',
        options: ['An in-memory UI representation', 'A real database', 'A CSS engine', 'A server renderer'],
        correct: 0
      },
      {
        question: 'What does the useEffect hook handle?',
        options: ['Side effects', 'Routing', 'API keys', 'Database queries'],
        correct: 0
      },
      {
        question: 'What is Tailwind CSS?',
        options: ['Utility-first CSS framework', 'Backend framework', 'Database tool', 'State manager'],
        correct: 0
      }
    ],
    'Backend Developer': [
      {
        question: 'What does REST stand for?',
        options: ['Representational State Transfer', 'Remote Execution Standard', 'Resource Engine State Transfer', 'Request Service Tool'],
        correct: 0
      },
      {
        question: 'What is Express.js?',
        options: ['Node.js web framework', 'Database', 'Frontend library', 'CSS framework'],
        correct: 0
      },
      {
        question: 'What is middleware?',
        options: ['Code between request and response', 'A database table', 'A CSS file', 'A server port'],
        correct: 0
      },
      {
        question: 'What is authentication?',
        options: ['Verifying identity', 'Giving permissions', 'Encrypting files', 'Rendering pages'],
        correct: 0
      },
      {
        question: 'What is MongoDB?',
        options: ['NoSQL database', 'SQL database', 'Web server', 'Cache layer'],
        correct: 0
      },
      {
        question: 'What does CRUD mean?',
        options: ['Create Read Update Delete', 'Connect Route Upload Deploy', 'Cache Render Update Delete', 'Create Route Use Delete'],
        correct: 0
      },
      {
        question: 'What is an API endpoint?',
        options: ['A URL that exposes data or functionality', 'A CSS selector', 'A database index', 'A browser cache'],
        correct: 0
      },
      {
        question: 'What is rate limiting?',
        options: ['Restricting number of requests', 'Limiting server memory', 'Blocking users permanently', 'Compressing responses'],
        correct: 0
      },
      {
        question: 'What is JWT used for?',
        options: ['Secure token-based auth', 'Database indexing', 'Image compression', 'CSS styling'],
        correct: 0
      },
      {
        question: 'What is connection pooling?',
        options: ['Reusing database connections', 'Copying records', 'Encrypting traffic', 'Sorting tables'],
        correct: 0
      }
    ]
  };

  const normalizedRole = questionBank[role] ? role : 'Frontend Developer';
  const questions = questionBank[normalizedRole].slice(0, 10);
  return questions;
};

const normalizeQuestions = (questions, role, difficulty) => {
  if (!Array.isArray(questions) || questions.length === 0) {
    return fallbackMcqQuestions(role, difficulty);
  }

  const normalized = questions
    .map((item) => {
      if (typeof item === 'string') {
        return {
          question: item,
          options: ['Yes', 'No', 'Partially', 'Need more context'],
          correct: 0
        };
      }

      if (item && typeof item === 'object' && item.question) {
        return {
          question: item.question,
          options: Array.isArray(item.options) && item.options.length ? item.options : ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
          correct: Number.isInteger(item.correct) ? item.correct : 0
        };
      }

      return null;
    })
    .filter(Boolean)
    .slice(0, 10);

  return normalized.length ? normalized : fallbackMcqQuestions(role, difficulty);
};

const createInterview = async (req, res) => {
  try {
    const { role, difficulty } = req.body;
    if (!role || !difficulty) {
      return res.status(400).json({ message: 'Role and difficulty are required' });
    }

    // Try to fetch generated questions from AI (or local fallback inside askGemini)
    let questions = [];
    try {
      const prompt = `Generate 8 multiple choice interview questions for role ${role} with ${difficulty} difficulty. Return strict JSON array of objects with keys: question, options (string[]), correct (index).`;
      const raw = await askGemini(prompt);
      const parsed = JSON.parse(raw);
      // If AI returned { questions: [...] } or an array directly
      if (Array.isArray(parsed)) {
        questions = parsed;
      } else if (parsed && Array.isArray(parsed.questions)) {
        questions = parsed.questions;
      }
    } catch (err) {
      console.warn('AI question generation failed, using local fallback:', err.message);
      questions = [];
    }

    questions = normalizeQuestions(questions, role, difficulty);

    const interview = await Interview.create({
      user: req.user.id,
      role,
      difficulty,
      questions,
      answers: questions.map((q) => ({ question: q.question, answer: '' }))
    });

    return res.status(201).json({ interview });
  } catch (error) {
    console.error('Create interview error:', error.message);
    const { role = 'Frontend Developer', difficulty = 'Medium' } = req.body || {};
    const questions = normalizeQuestions([], role, difficulty);
    const interview = await Interview.create({
      user: req.user.id,
      role,
      difficulty,
      questions,
      answers: questions.map((q) => ({ question: q.question, answer: '' }))
    });

    return res.status(201).json({ interview, fallback: true });
  }
};

const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    const normalized = {
      ...interview.toObject(),
      questions: normalizeQuestions(interview.questions, interview.role, interview.difficulty)
    };

    return res.status(200).json({ interview: normalized });
  } catch (error) {
    console.error('Get interview error:', error.message);
    return res.status(500).json({ message: error.message || 'Failed to load interview' });
  }
};

const submitAnswer = async (req, res) => {
  try {
    const { questionIndex, answer } = req.body;
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    if (
      typeof questionIndex !== 'number' ||
      questionIndex < 0 ||
      questionIndex >= interview.answers.length
    ) {
      return res.status(400).json({ message: 'Invalid question index' });
    }

    interview.answers[questionIndex].answer = String(answer ?? '');
    await interview.save();

    return res.status(200).json({ interview });
  } catch (error) {
    console.error('Submit answer error:', error.message);
    return res.status(500).json({ message: error.message || 'Failed to save answer' });
  }
};

const completeInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    // Compute MCQ score if possible
    let score = null;
    try {
      const total = interview.questions.length || 0;
      let correct = 0;
      for (let i = 0; i < total; i++) {
        const q = interview.questions[i];
        const ansObj = interview.answers[i];
        if (!q || !ansObj) continue;
        const given = parseInt(ansObj.answer, 10);
        if (!Number.isNaN(given) && Number.isInteger(q.correct) && given === q.correct) correct += 1;
      }
      score = total > 0 ? Math.round((correct / total) * 100) : null;
      interview.completed = true;
      interview.score = score;
      await interview.save();
    } catch (scErr) {
      console.warn('Failed to compute interview score:', scErr.message);
      interview.completed = true;
      await interview.save();
    }

    return res.status(200).json({ interview, score });
  } catch (error) {
    console.error('Complete interview error:', error.message);
    return res.status(500).json({ message: error.message || 'Failed to complete interview' });
  }
};

const listInterviews = async (req, res) => {
  try {
    const { search = '' } = req.query;
    const query = {
      user: req.user.id,
      role: { $regex: search, $options: 'i' }
    };

    const interviews = await Interview.find(query).sort({ createdAt: -1 });
    return res.status(200).json({
      interviews: interviews.map((item) => ({
        ...item.toObject(),
        questions: normalizeQuestions(item.questions, item.role, item.difficulty)
      }))
    });
  } catch (error) {
    console.error('List interviews error:', error.message);
    return res.status(500).json({ message: error.message || 'Failed to load interviews' });
  }
};

module.exports = {
  createInterview,
  getInterviewById,
  submitAnswer,
  completeInterview,
  listInterviews
};
