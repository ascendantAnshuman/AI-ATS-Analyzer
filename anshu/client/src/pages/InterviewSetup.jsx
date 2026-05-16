import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { useUI } from '../context/UIContext';

const roles = [
  'Frontend Developer',
  'Backend Developer',
  'MERN Developer',
  'Java Developer',
  'HR Interview'
];

const difficulties = ['Easy', 'Medium', 'Hard'];

const InterviewSetup = () => {
  const [role, setRole] = useState(roles[0]);
  const [difficulty, setDifficulty] = useState(difficulties[1]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { pushToast } = useUI();

  const createInterview = async () => {
    try {
      setLoading(true);
      const res = await api.post('/interviews', { role, difficulty });
      pushToast('Interview generated');
      navigate(`/interview/${res.data.interview._id}`);
    } catch (_error) {
      pushToast('Failed to generate interview', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-6">
      <Sidebar />

      <section className="w-full">
        <div className="glass rounded-2xl p-6">
          <h1 className="text-2xl font-bold">Mock Interview Setup</h1>
          <p className="mt-1 text-sm text-[color:var(--muted)]">Choose role and difficulty, then start your AI interview.</p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">Role</label>
              <select
                className="w-full rounded-xl border border-white/20 bg-white/5 px-3 py-2"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">Difficulty</label>
              <select
                className="w-full rounded-xl border border-white/20 bg-white/5 px-3 py-2"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                {difficulties.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={createInterview}
            className="mt-6 rounded-xl bg-teal-400 px-5 py-3 font-semibold text-slate-900 disabled:opacity-60"
          >
            {loading ? 'Generating...' : 'Start Interview'}
          </button>
        </div>
      </section>
    </main>
  );
};

export default InterviewSetup;
