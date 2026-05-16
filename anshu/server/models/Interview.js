const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, default: '' }
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: {
      type: String,
      required: true,
      enum: ['Frontend Developer', 'Backend Developer', 'MERN Developer', 'Java Developer', 'HR Interview']
    },
    difficulty: { type: String, required: true, enum: ['Easy', 'Medium', 'Hard'] },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correct: { type: Number, default: 0 }
      }
    ],
    answers: [answerSchema],
    completed: { type: Boolean, default: false }
    ,score: { type: Number, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Interview', interviewSchema);
