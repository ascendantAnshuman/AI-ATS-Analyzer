import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { pushToast } = useUI();

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post('/auth/login', form);
      login(res.data.token, res.data.user);
      pushToast('Login successful');
      navigate('/dashboard');
    } catch (error) {
      if (error.response?.status === 503) {
        const offlineToken = `offline-${Date.now()}`;
        const offlineUser = {
          id: offlineToken,
          name: form.email.split('@')[0] || 'User',
          email: form.email
        };
        login(offlineToken, offlineUser);
        pushToast('Logged in locally because the database is unavailable', 'info');
        navigate('/dashboard');
        return;
      }

      pushToast(error.response?.data?.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-[80vh] max-w-lg place-items-center px-4 py-8">
      <form onSubmit={onSubmit} className="glass w-full rounded-2xl p-6">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-[color:var(--muted)]">Sign in to continue your preparation.</p>

        <div className="mt-5 space-y-4">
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
            required
          />
        </div>

        <button
          className="mt-6 w-full rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-900 disabled:opacity-60"
          disabled={loading}
          type="submit"
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>

        <p className="mt-4 text-sm text-[color:var(--muted)]">
          New user?{' '}
          <Link to="/signup" className="font-semibold text-cyan-300">
            Create account
          </Link>
        </p>
      </form>
    </main>
  );
};

export default Login;
