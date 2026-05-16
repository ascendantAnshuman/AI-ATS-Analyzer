import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { useUI } from '../context/UIContext';

const InterviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pushToast } = useUI();

  const [interview, setInterview] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const res = await api.get(`/interviews/${id}`);
        setInterview(res.data.interview);
      } catch (_error) {
        pushToast('Failed to load interview', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id, pushToast]);

  const total = interview?.questions?.length || 0;
  const currentQuestion = interview?.questions?.[currentIndex];
  const isLastQuestion = useMemo(() => currentIndex === total - 1, [currentIndex, total]);

  useEffect(() => {
    setSelectedAnswer(answers[currentIndex] || null);
  }, [currentIndex, answers]);

  const saveCurrentAnswer = async () => {
    if (selectedAnswer === null) {
      pushToast('Please select an answer', 'error');
      return;
    }

    try {
      const newAnswers = { ...answers, [currentIndex]: selectedAnswer };
      setAnswers(newAnswers);
      
      await api.put(`/interviews/${id}/answer`, {
        questionIndex: currentIndex,
        answer: selectedAnswer
      });
    } catch (_error) {
      pushToast('Failed to save answer', 'error');
    }
  };

  const nextQuestion = async () => {
    try {
      setSaving(true);
      await saveCurrentAnswer();
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
    } catch (_error) {
      pushToast('Failed to proceed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const previousQuestion = async () => {
    const prevIdx = currentIndex - 1;
    setCurrentIndex(prevIdx);
  };

  const finishInterview = async () => {
    try {
      setSaving(true);
      await saveCurrentAnswer();
      await api.put(`/interviews/${id}/complete`);
      await api.post('/feedback/generate', { interviewId: id });
      pushToast('Interview completed! 🎉');
      navigate(`/results/${id}`);
    } catch (_error) {
      pushToast('Failed to complete interview', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin mx-auto" />
          <p className="text-gray-400">Loading interview...</p>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-400">Failed to load interview</p>
      </div>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl gap-6 px-4 py-8">
      <Sidebar />

      <section className="w-full space-y-8">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-cyan-400">Question Progress</h3>
            <span className="text-sm font-bold text-gray-400">{currentIndex + 1}/{total}</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500"
              style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="glass rounded-2xl p-8 backdrop-blur-xl border border-white/10 hover:border-cyan-400/30 transition-all">
          <div className="mb-6">
            <div className="inline-block px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold mb-4">
              QUESTION {currentIndex + 1}
            </div>
            <h2 className="text-2xl font-bold leading-relaxed">{currentQuestion.question}</h2>
          </div>

          {/* MCQ Options */}
          <div className="space-y-3 mt-8">
            {currentQuestion.options && currentQuestion.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedAnswer(idx)}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 transform hover:scale-102 ${
                  selectedAnswer === idx
                    ? 'border-cyan-400 bg-cyan-500/10 shadow-lg shadow-cyan-500/20'
                    : 'border-white/10 bg-white/5 hover:border-cyan-400/50 hover:bg-white/10'
                } group`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                      selectedAnswer === idx
                        ? 'border-cyan-400 bg-cyan-400'
                        : 'border-white/30 group-hover:border-cyan-400'
                    }`}
                  >
                    {selectedAnswer === idx && <span className="text-slate-900 font-bold">✓</span>}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-100">{option}</p>
                    <p className="text-xs text-gray-500 mt-1">Option {String.fromCharCode(65 + idx)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {selectedAnswer !== null && (
            <div className="mt-6 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
              <p className="text-sm text-cyan-300">
                ✓ You selected: <span className="font-semibold">{currentQuestion.options[selectedAnswer]}</span>
              </p>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-4 justify-between">
          <button
            type="button"
            onClick={previousQuestion}
            disabled={currentIndex === 0}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed font-semibold transition-all"
          >
            ← Previous
          </button>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={saveCurrentAnswer}
              disabled={selectedAnswer === null || saving}
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 font-semibold transition-all"
            >
              {saving ? 'Saving...' : '💾 Save'}
            </button>

            {!isLastQuestion ? (
              <button
                type="button"
                onClick={nextQuestion}
                disabled={selectedAnswer === null || saving}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-60 text-slate-900 font-bold transition-all transform hover:scale-105 active:scale-95"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={finishInterview}
                disabled={selectedAnswer === null || saving}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-60 text-slate-900 font-bold transition-all transform hover:scale-105 active:scale-95"
              >
                🏁 Finish
              </button>
            )}
          </div>
        </div>

        {/* Question Summary */}
        <div className="glass rounded-2xl p-6 backdrop-blur-xl border border-white/10">
          <h4 className="text-sm font-bold text-cyan-400 mb-4">QUESTIONS ANSWERED</h4>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: total }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-10 h-10 rounded-lg font-bold transition-all ${
                  idx === currentIndex
                    ? 'bg-cyan-400 text-slate-900 scale-110'
                    : answers[idx] !== undefined
                    ? 'bg-green-500/30 text-green-400 border border-green-500/50'
                    : 'bg-white/10 text-gray-400 hover:bg-white/20'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default InterviewPage;
