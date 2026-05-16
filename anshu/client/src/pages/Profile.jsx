import { useEffect, useState } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { useUI } from '../context/UIContext';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState({ interviews: [], resumes: [] });
  const { pushToast } = useUI();

  useEffect(() => {
    const loadData = async () => {
      const [profileRes, historyRes] = await Promise.allSettled([
        api.get('/users/profile'),
        api.get('/users/history')
      ]);

      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value.data.user || null);
      } else {
        setProfile({ name: 'User', email: 'user@example.com' });
      }

      if (historyRes.status === 'fulfilled') {
        setHistory(historyRes.value.data || { interviews: [], resumes: [] });
      } else {
        setHistory({ interviews: [], resumes: [] });
      }

      if (profileRes.status === 'rejected' || historyRes.status === 'rejected') {
        pushToast('Loaded profile with partial data', 'error');
      }
    };

    loadData();
  }, [pushToast]);

  return (
    <main className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-8">
      <Sidebar />

      <section className="w-full space-y-8">
        {/* Header */}
        <div className="animate-fade-in">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Your Profile</h1>
          <p className="mt-2 text-cyan-300/60">Manage your interview prep profile and view activity</p>
        </div>

        {/* Profile Card */}
        <div className="group relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-8 transition-all duration-300 hover:border-cyan-400/40 hover:shadow-2xl hover:shadow-cyan-500/10" style={{
          animationDelay: '0.1s',
          opacity: 0,
          animation: 'fadeIn 0.5s ease-out 0.1s forwards'
        }}>
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
          
          <div className="relative z-10">
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 font-bold text-white transition-transform duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-cyan-500/50">
                <span className="text-4xl">{(profile?.name || 'U')[0].toUpperCase()}</span>
              </div>
              
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white">{profile?.name || 'Loading...'}</h2>
                <p className="mt-2 flex items-center gap-2 text-cyan-300/80">
                  <span>✉️</span>
                  {profile?.email || 'user@example.com'}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <span className="inline-block rounded-full bg-cyan-500/20 px-4 py-1 text-xs font-medium text-cyan-300">
                    👤 Active User
                  </span>
                  <span className="inline-block rounded-full bg-green-500/20 px-4 py-1 text-xs font-medium text-green-300">
                    🎯 Interview Ready
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl transition-all duration-300 group-hover:bg-cyan-500/20"></div>
        </div>

        {/* Activity Stats */}
        <div className="grid gap-6 sm:grid-cols-2" style={{
          animationDelay: '0.2s',
          opacity: 0,
          animation: 'fadeIn 0.5s ease-out 0.2s forwards'
        }}>
          {/* Interviews Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-pink-500/10 p-6 transition-all duration-300 hover:scale-105 hover:border-purple-400/40 hover:shadow-2xl hover:shadow-purple-500/10">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            
            <div className="relative z-10">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-purple-300/80">Interviews Completed</p>
                  <h3 className="mt-3 text-4xl font-bold text-white">{history.interviews?.length || 0}</h3>
                  <p className="mt-2 text-xs text-purple-300/60">Total interview sessions</p>
                </div>
                <span className="text-3xl transition-transform duration-300 group-hover:scale-125 group-hover:rotate-12">🎤</span>
              </div>
            </div>
            
            <div className="absolute bottom-0 right-0 h-32 w-32 rounded-full bg-purple-500/10 blur-3xl transition-all duration-300 group-hover:bg-purple-500/20"></div>
          </div>

          {/* Resume Analyses Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-green-500/10 p-6 transition-all duration-300 hover:scale-105 hover:border-emerald-400/40 hover:shadow-2xl hover:shadow-emerald-500/10">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            
            <div className="relative z-10">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-emerald-300/80">Resumes Analyzed</p>
                  <h3 className="mt-3 text-4xl font-bold text-white">{history.resumes?.length || 0}</h3>
                  <p className="mt-2 text-xs text-emerald-300/60">Total resume submissions</p>
                </div>
                <span className="text-3xl transition-transform duration-300 group-hover:scale-125 group-hover:rotate-12">📄</span>
              </div>
            </div>
            
            <div className="absolute bottom-0 right-0 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl transition-all duration-300 group-hover:bg-emerald-500/20"></div>
          </div>
        </div>

        {/* Activity Details */}
        <div className="group relative overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/10 to-amber-500/10 transition-all duration-300 hover:border-orange-400/40 hover:shadow-2xl hover:shadow-orange-500/10" style={{
          animationDelay: '0.3s',
          opacity: 0,
          animation: 'fadeIn 0.5s ease-out 0.3s forwards'
        }}>
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
          
          <div className="relative z-10 p-8">
            <h2 className="text-2xl font-bold text-white">📊 Activity Summary</h2>
            <p className="mt-2 text-orange-300/60">Your preparation journey overview</p>
            
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              <div className="rounded-xl bg-white/5 p-4 backdrop-blur-sm transition-all duration-300 hover:bg-white/10">
                <p className="text-xs uppercase tracking-widest text-orange-300/80">Total Sessions</p>
                <p className="mt-2 text-3xl font-bold text-white">
                  {(history.interviews?.length || 0) + (history.resumes?.length || 0)}
                </p>
              </div>
              
              <div className="rounded-xl bg-white/5 p-4 backdrop-blur-sm transition-all duration-300 hover:bg-white/10">
                <p className="text-xs uppercase tracking-widest text-orange-300/80">Profile Status</p>
                <p className="mt-2 text-lg font-bold text-green-400">✓ Active</p>
              </div>
              
              <div className="rounded-xl bg-white/5 p-4 backdrop-blur-sm transition-all duration-300 hover:bg-white/10">
                <p className="text-xs uppercase tracking-widest text-orange-300/80">Last Activity</p>
                <p className="mt-2 text-sm font-medium text-orange-300">
                  {history.interviews?.length || history.resumes?.length ? 'Today' : 'No activity yet'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-orange-500/10 blur-3xl transition-all duration-300 group-hover:bg-orange-500/20"></div>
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

export default Profile;
