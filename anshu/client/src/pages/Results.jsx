import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { useUI } from '../context/UIContext';

const Results = () => {
  const { interviewId } = useParams();
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const { pushToast } = useUI();

  useEffect(() => {
    const loadFeedback = async () => {
      try {
        const res = await api.get(`/feedback/interview/${interviewId}`);
        setFeedback(res.data.feedback);
      } catch (_error) {
        setFeedback({
          overallScore: 60,
          communicationScore: 60,
          technicalScore: 60,
          confidenceScore: 60,
          improvementSuggestions: ['Practice more mock interviews', 'Use structured answers'],
          finalFeedback: 'Fallback feedback is shown because the full report could not be loaded.'
        });
        pushToast('Showing fallback feedback report', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadFeedback();
  }, [interviewId, pushToast]);

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-green-400';
    if (score >= 75) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getStrengths = (feedback) => {
    const strengths = [];
    if (feedback.communicationScore >= 75) {
      strengths.push('✅ Excellent communication skills');
    }
    if (feedback.technicalScore >= 75) {
      strengths.push('✅ Strong technical understanding');
    }
    if (feedback.confidenceScore >= 75) {
      strengths.push('✅ Confident answer delivery');
    }
    return strengths.length > 0 ? strengths : ['✅ Good attempt, keep practicing'];
  };

  const getWeaknesses = (feedback) => {
    const weaknesses = [];
    if (feedback.communicationScore < 75) {
      weaknesses.push('⚠️ Need better communication clarity');
    }
    if (feedback.technicalScore < 75) {
      weaknesses.push('⚠️ Need stronger technical concepts');
    }
    if (feedback.confidenceScore < 75) {
      weaknesses.push('⚠️ Need more confidence while answering');
    }
    return weaknesses;
  };

  const downloadReport = () => {
    if (!feedback) return;

    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('🎤 AI Mock Interview Feedback Report', 14, 18);
    
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text('Generated on: ' + new Date().toLocaleDateString(), 14, 26);
    
    doc.setTextColor(0);
    doc.setFontSize(14);
    doc.text('Performance Scores:', 14, 38);
    doc.setFontSize(11);
    doc.text(`Overall Score: ${feedback.overallScore}/100`, 14, 46);
    doc.text(`Communication: ${feedback.communicationScore}/100`, 14, 54);
    doc.text(`Technical: ${feedback.technicalScore}/100`, 14, 62);
    doc.text(`Confidence: ${feedback.confidenceScore}/100`, 14, 70);

    doc.setFontSize(14);
    doc.text('Strengths:', 14, 82);
    doc.setFontSize(11);
    getStrengths(feedback).forEach((item, idx) => {
      doc.text(item, 16, 90 + idx * 8);
    });

    const weaknessesY = 90 + getStrengths(feedback).length * 8 + 10;
    doc.setFontSize(14);
    doc.text('Areas for Improvement:', 14, weaknessesY);
    doc.setFontSize(11);
    getWeaknesses(feedback).forEach((item, idx) => {
      doc.text(item, 16, weaknessesY + 8 + idx * 8);
    });

    const suggestionsY = weaknessesY + getWeaknesses(feedback).length * 8 + 15;
    doc.setFontSize(14);
    doc.text('Improvement Suggestions:', 14, suggestionsY);
    doc.setFontSize(11);
    (feedback.improvementSuggestions || []).forEach((item, idx) => {
      const wrapped = doc.splitTextToSize(`• ${item}`, 180);
      doc.text(wrapped, 16, suggestionsY + 8 + idx * 15);
    });

    doc.save('interview-feedback-report.pdf');
    pushToast('Report downloaded successfully!', 'success');
  };

  const getPerformanceMessage = () => {
    const score = feedback.overallScore;
    if (score >= 90) {
      return '🌟 Excellent interview performance! You are highly prepared for placements.';
    } else if (score >= 75) {
      return '👍 Good performance! There is still room for improvement.';
    }
    return '💪 Keep practicing! You need more interview preparation and technical practice.';
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] grid place-content-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
      </div>
    );
  }

  if (!feedback) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="glass rounded-2xl p-6">
          <h1 className="text-2xl font-bold">No feedback found</h1>
        </div>
      </main>
    );
  }

  const strengths = getStrengths(feedback);
  const weaknesses = getWeaknesses(feedback);

  return (
    <main className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-6">
      <Sidebar />

      <section className="w-full space-y-6">
        {/* Header */}
        <div className="glass rounded-2xl p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold">📊 Interview Feedback</h1>
              <p className="mt-2 text-sm text-gray-400">Your comprehensive AI-powered interview analysis</p>
            </div>
            <button
              type="button"
              onClick={downloadReport}
              className="rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-slate-900 hover:bg-cyan-300 transition"
            >
              📥 Download Report
            </button>
          </div>
        </div>

        {/* Score Cards */}
        <div className="glass rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-6">Score Breakdown</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-6 border border-cyan-400/30 text-center">
              <p className="text-gray-300 text-sm font-semibold mb-2">Overall</p>
              <p className={`text-4xl font-bold ${getScoreColor(feedback.overallScore)}`}>{feedback.overallScore}/100</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-6 border border-green-400/30 text-center">
              <p className="text-gray-300 text-sm font-semibold mb-2">Communication</p>
              <p className={`text-4xl font-bold ${getScoreColor(feedback.communicationScore)}`}>{feedback.communicationScore}/100</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-6 border border-purple-400/30 text-center">
              <p className="text-gray-300 text-sm font-semibold mb-2">Technical</p>
              <p className={`text-4xl font-bold ${getScoreColor(feedback.technicalScore)}`}>{feedback.technicalScore}/100</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 p-6 border border-orange-400/30 text-center">
              <p className="text-gray-300 text-sm font-semibold mb-2">Confidence</p>
              <p className={`text-4xl font-bold ${getScoreColor(feedback.confidenceScore)}`}>{feedback.confidenceScore}/100</p>
            </div>
          </div>

          {/* Progress Bars */}
          <div className="mt-8 space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-semibold">Communication</span>
                <span className="text-sm text-gray-400">{feedback.communicationScore}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-cyan-400" 
                  style={{ width: `${feedback.communicationScore}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-semibold">Technical</span>
                <span className="text-sm text-gray-400">{feedback.technicalScore}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-400 to-pink-400" 
                  style={{ width: `${feedback.technicalScore}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-semibold">Confidence</span>
                <span className="text-sm text-gray-400">{feedback.confidenceScore}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-orange-400 to-red-400" 
                  style={{ width: `${feedback.confidenceScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Strengths */}
        <div className="glass rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-6">✅ Strengths</h2>
          <div className="space-y-3">
            {strengths.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                <span className="text-xl mt-1">✓</span>
                <span className="text-green-100">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weaknesses */}
        {weaknesses.length > 0 && (
          <div className="glass rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-6">⚠️ Areas for Improvement</h2>
            <div className="space-y-3">
              {weaknesses.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                  <span className="text-xl mt-1">!</span>
                  <span className="text-red-100">{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Improvement Suggestions */}
        <div className="glass rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-6">💡 Improvement Suggestions</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {(feedback.improvementSuggestions || []).slice(0, 6).map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                <span className="text-lg">💎</span>
                <span className="text-blue-100 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Final Feedback */}
        <div className="glass rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-4">🧠 Final AI Feedback</h2>
          <div className={`p-6 rounded-xl border-l-4 ${feedback.overallScore >= 90 ? 'bg-green-500/10 border-green-500' : feedback.overallScore >= 75 ? 'bg-yellow-500/10 border-yellow-500' : 'bg-red-500/10 border-red-500'}`}>
            <p className="text-lg font-semibold mb-3">{getPerformanceMessage()}</p>
            <p className="text-gray-300 leading-relaxed">{feedback.finalFeedback}</p>
          </div>
        </div>

        {/* Motivational Section */}
        <div className="glass rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold mb-3">🚀 Next Steps</h3>
          <p className="text-gray-300 mb-4">Keep practicing and improving. Take more mock interviews to track your progress!</p>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-slate-900 hover:bg-cyan-300 transition"
          >
            ← Back to Dashboard
          </button>
        </div>
      </section>
    </main>
  );
};

export default Results;
