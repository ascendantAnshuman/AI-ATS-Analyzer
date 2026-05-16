import { useEffect, useMemo, useState } from 'react';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import useDebounce from '../hooks/useDebounce';
import { useUI } from '../context/UIContext';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const { pushToast } = useUI();

  useEffect(() => {
    const fetchStats = async () => {
      const [statsRes, interviewRes] = await Promise.allSettled([
        api.get('/users/stats'),
        api.get('/interviews')
      ]);

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data.stats || null);
      } else {
        setStats({ interviewsCount: 0, completedInterviews: 0, resumeCount: 0, avgOverallScore: 0 });
      }

      if (interviewRes.status === 'fulfilled') {
        setInterviews(interviewRes.value.data.interviews || []);
      } else {
        setInterviews([]);
      }

      if (statsRes.status === 'rejected' || interviewRes.status === 'rejected') {
        pushToast('Loaded dashboard with partial data', 'error');
      }
    };

    fetchStats();
  }, [pushToast]);

  useEffect(() => {
    const fetchBySearch = async () => {
      try {
        const res = await api.get(`/interviews?search=${encodeURIComponent(debouncedSearch)}`);
        setInterviews(res.data.interviews || []);
      } catch (_error) {
        setInterviews([]);
        pushToast('Search failed, showing available data', 'error');
      }
    };

    fetchBySearch();
  }, [debouncedSearch, pushToast]);

  const chartData = useMemo(
    () =>
      interviews.slice(0, 8).reverse().map((item, idx) => ({
        name: `I${idx + 1}`,
        value: item.completed ? 100 : 40
      })),
    [interviews]
  );

  return (
    <main className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-8">
      <Sidebar />

      <section className="w-full space-y-8">
        {/* Header */}
        <div className="animate-fade-in">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Dashboard</h1>
          <p className="mt-2 text-cyan-300/60">Track your interview preparation progress</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 animate-fade-in sm:grid-cols-2 xl:grid-cols-4" style={{
          animationDelay: '0.1s',
          opacity: 0,
          animation: 'fadeIn 0.5s ease-out 0.1s forwards'
        }}>
          <StatCard title="Interviews" value={stats?.interviewsCount ?? 0} />
          <StatCard title="Completed" value={stats?.completedInterviews ?? 0} />
          <StatCard title="Resume Analyses" value={stats?.resumeCount ?? 0} />
          <StatCard title="Avg Score" value={`${stats?.avgOverallScore ?? 0}%`} />
        </div>

        {/* Chart Section */}
        <div className="group relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-8 transition-all duration-300 hover:border-cyan-400/40 hover:shadow-2xl hover:shadow-cyan-500/10" style={{
          animationDelay: '0.2s',
          opacity: 0,
          animation: 'fadeIn 0.5s ease-out 0.2s forwards'
        }}>
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">📈 Progress Overview</h2>
                <p className="mt-1 text-sm text-cyan-300/60">Your interview completion journey</p>
              </div>
            </div>
            <div className="mt-6 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#47556944" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      border: '1px solid #0891b2',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#22d3ee" 
                    strokeWidth={3} 
                    dot={{fill: '#22d3ee', r: 5}}
                    activeDot={{r: 7}}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl transition-all duration-300 group-hover:bg-cyan-500/20"></div>
        </div>

        {/* Interview History Section */}
        <div className="group relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-pink-500/10 transition-all duration-300 hover:border-purple-400/40 hover:shadow-2xl hover:shadow-purple-500/10" style={{
          animationDelay: '0.3s',
          opacity: 0,
          animation: 'fadeIn 0.5s ease-out 0.3s forwards'
        }}>
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
          
          <div className="relative z-10 p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">🎯 Interview History</h2>
                <p className="mt-1 text-sm text-purple-300/60">Your recent interview sessions</p>
              </div>
              <input
                className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-3 text-sm outline-none transition-all duration-300 placeholder-purple-300/40 focus:border-purple-400 focus:bg-purple-500/20 focus:ring-2 focus:ring-purple-500/20"
                placeholder="🔍 Search by role"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="mt-6 overflow-auto">
              {interviews.length === 0 ? (
                <div className="rounded-lg border border-white/10 bg-white/5 p-8 text-center">
                  <p className="text-cyan-300/60">No interviews yet. Start your first interview to see history here! 🚀</p>
                </div>
              ) : (
                <table className="w-full min-w-[580px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-cyan-300/80">
                      <th className="px-4 py-3 font-semibold">Role</th>
                      <th className="px-4 py-3 font-semibold">Difficulty</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interviews.map((item) => (
                      <tr 
                        key={item._id} 
                        className="border-t border-white/5 transition-all duration-200 hover:bg-white/5"
                      >
                        <td className="px-4 py-4">
                          <span className="font-medium text-white">{item.role}</span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.difficulty === 'easy' ? 'bg-green-500/20 text-green-300' :
                            item.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                            'bg-red-500/20 text-red-300'
                          }`}>
                            {item.difficulty}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`flex items-center gap-2 ${
                            item.completed ? 'text-green-400' : 'text-yellow-400'
                          }`}>
                            {item.completed ? '✓ Completed' : '⏳ In Progress'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-cyan-300/70">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
          
          <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-purple-500/10 blur-3xl transition-all duration-300 group-hover:bg-purple-500/20"></div>
        </div>
      </section>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </main>
  );
};

export default Dashboard;
