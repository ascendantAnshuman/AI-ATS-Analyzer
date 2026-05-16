import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { pushToast } = useUI();

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post('/auth/signup', form);
      login(res.data.token, res.data.user);
      pushToast('Signup successful');
      navigate('/dashboard');
    } catch (error) {
      if (error.response?.status === 503) {
        const offlineToken = `offline-${Date.now()}`;
        const offlineUser = {
          id: offlineToken,
          name: form.name.trim() || 'User',
          email: form.email
        };
        login(offlineToken, offlineUser);
        pushToast('Signed up locally because the database is unavailable', 'info');
        navigate('/dashboard');
        return;
      }

      pushToast(error.response?.data?.message || 'Signup failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-[80vh] max-w-lg place-items-center px-4 py-8">
      <form onSubmit={onSubmit} className="glass w-full rounded-2xl p-6">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-[color:var(--muted)]">Start your AI interview journey today.</p>

        <div className="mt-5 space-y-4">
          <input
            className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
            type="text"
            name="name"
            value={form.name}
            onChange={onChange}
            placeholder="Full name"
            required
          />
          <input
            className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
            type="email"
            name="email"
            value={form.email}
            onChange={onChange}
            placeholder="Email"
            required
          />
          <input
            className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            placeholder="Password"
            minLength={6}
            required
          />
        </div>

        <button
          className="mt-6 w-full rounded-xl bg-teal-400 px-4 py-3 font-semibold text-slate-900 disabled:opacity-60"
          disabled={loading}
          type="submit"
        >
          {loading ? 'Creating...' : 'Signup'}
        </button>

        <p className="mt-4 text-sm text-[color:var(--muted)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-cyan-300">
            Login
          </Link>
        </p>
      </form>
    </main>
  );
};

export default Signup;
