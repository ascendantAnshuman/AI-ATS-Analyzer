import { useUI } from '../context/UIContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useUI();

  return (
    <button
      onClick={toggleTheme}
      className="glass rounded-lg px-3 py-2 text-sm font-semibold transition hover:scale-105"
      type="button"
    >
      {theme === 'dark' ? 'Light' : 'Dark'}
    </button>
  );
};

export default ThemeToggle;
