import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-900/70 px-4 py-3 backdrop-blur-md dark:bg-slate-900/70">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link to="/" className="text-lg font-bold tracking-wide text-cyan-300">
          AI Mock Interview Analyzer
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="rounded-lg bg-rose-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
              type="button"
            >
              Logout
            </button>
          ) : (
            <>
              <Link className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-semibold text-slate-900" to="/login">
                Login
              </Link>
              <Link className="rounded-lg bg-teal-400 px-3 py-2 text-sm font-semibold text-slate-900" to="/signup">
                Signup
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
