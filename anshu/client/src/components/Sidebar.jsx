import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/resume-analyzer', label: 'Resume Analyzer' },
  { to: '/interview-setup', label: 'Mock Interview' },
  { to: '/profile', label: 'Profile' }
];

const Sidebar = () => {
  return (
    <aside className="glass hidden h-fit rounded-2xl p-4 lg:block lg:w-64">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-sky-300">Workspace</h3>
      <nav className="space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block rounded-lg px-3 py-2 text-sm font-semibold transition ${
                isActive ? 'bg-cyan-400 text-slate-900' : 'text-[color:var(--text)] hover:bg-white/10'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
