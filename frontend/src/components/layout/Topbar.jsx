import { Link } from 'react-router-dom';
import { Bell, Menu, Moon, Plus, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function Topbar({ onMenuClick }) {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="btn-ghost p-2 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="hidden text-sm font-medium text-slate-500 dark:text-slate-400 sm:inline">
          Track applications, interviews &amp; AI skill insights
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Link to="/applications" className="btn-primary px-3 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-sm">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Application</span>
        </Link>

        <Link to="/reminders" className="btn-ghost p-2" aria-label="Upcoming reminders">
          <Bell className="h-4 w-4" />
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="btn-ghost p-2"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
