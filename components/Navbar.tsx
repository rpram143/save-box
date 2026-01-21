import React, { useState, useEffect } from 'react';
import { PiggyBank, Moon, Sun, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface NavbarProps {
  isDark: boolean;
  toggleTheme: () => void;
  currentUser?: string | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ isDark, toggleTheme, currentUser, onLogout }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 px-6 lg:px-12 pt-6 pointer-events-none">
      <nav
        className={`w-full mx-auto transition-all duration-500 ease-in-out pointer-events-auto ${isScrolled
          ? 'glass rounded-3xl px-10 py-4 shadow-2xl scale-100'
          : 'bg-transparent py-4 px-2'
          }`}
      >
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 group cursor-pointer">
            <div
              className={`bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center transition-all duration-500 ease-spring ${isScrolled ? 'p-1.5 -rotate-12 scale-90 shadow-sm' : 'p-2 rotate-0 scale-100 shadow-lg shadow-emerald-200/50'
                }`}
            >
              <PiggyBank className={`text-white transition-all duration-300 ${isScrolled ? 'h-5 w-5' : 'h-6 w-6'}`} />
            </div>
            <span
              className={`font-extrabold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent transition-all duration-300 tracking-tight ${isScrolled ? 'text-lg' : 'text-2xl'
                }`}
            >
              SaveBox
            </span>
          </Link>

          <div className="flex items-center space-x-3 md:space-x-8">
            <div className="hidden md:flex space-x-8 text-gray-600 dark:text-gray-300 font-semibold text-sm uppercase tracking-wider">
              <a href="#features" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Features</a>
              {currentUser && (
                <Link to="/dashboard" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">Dashboard</Link>
              )}
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-all focus:outline-none border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                aria-label="Toggle Dark Mode"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {!currentUser && (
                <Link
                  to="/login"
                  className="text-gray-600 dark:text-gray-300 hover:text-emerald-500 dark:hover:text-emerald-400 font-bold text-sm tracking-wide hidden sm:inline transition-colors"
                >
                  Login
                </Link>
              )}

              {currentUser ? (
                <button
                  onClick={() => {
                    onLogout?.();
                    navigate('/');
                  }}
                  className="flex items-center space-x-2 px-4 py-2 rounded-full bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all font-bold text-sm border border-rose-100 dark:border-rose-900/30 shadow-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              ) : (
                <Link
                  to="/register"
                  className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all shadow-xl shadow-emerald-200/50 dark:shadow-emerald-900/20 hover:scale-105 active:scale-95 translate-y-0 hover:-translate-y-0.5"
                >
                  Get Started
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};