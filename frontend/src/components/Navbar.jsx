import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, User, Calculator } from 'lucide-react';
import authService from '../services/auth';

export default function Navbar({ onMenuToggle }) {
  const user = authService.getCurrentUser();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    authService.logout();
  };

  // Get user initials
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-dark-800 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {/* Toggle mobile sidebar */}
        {!isAuthPage && (
          <button 
            onClick={onMenuToggle}
            className="p-2 mr-1 rounded-lg hover:bg-dark-800 md:hidden focus:outline-none transition-colors"
          >
            <Menu className="w-5 h-5 text-slate-300" />
          </button>
        )}
        
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sky-gradient flex items-center justify-center shadow-lg shadow-sky-500/25">
            <Calculator className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-wider bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Struct<span className="text-primary-500 text-glow">AI</span>
          </span>
        </Link>
      </div>

      {user ? (
        <div className="relative">
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 focus:outline-none group"
          >
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-semibold text-slate-200 group-hover:text-primary-500 transition-colors">{user.name}</span>
              <span className="text-[10px] text-slate-400">{user.email}</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-primary-400 group-hover:border-primary-500 transition-all">
              {getInitials(user.name)}
            </div>
          </button>

          {dropdownOpen && (
            <>
              {/* Overlay to close dropdown */}
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setDropdownOpen(false)}
              ></div>
              
              <div className="absolute right-0 mt-3 w-56 glass-panel rounded-xl border border-dark-800 shadow-xl py-2 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-3 border-b border-dark-800 md:hidden">
                  <p className="text-sm font-semibold text-slate-200">{user.name}</p>
                  <p className="text-xs text-slate-400 truncate">{user.email}</p>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-3 text-left text-sm text-rose-400 hover:bg-rose-500/10 flex items-center gap-3 transition-colors focus:outline-none"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        !isAuthPage && (
          <div className="flex gap-4">
            <Link 
              to="/login"
              className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 rounded-lg hover:bg-dark-800 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              to="/register"
              className="text-sm font-semibold text-white bg-sky-gradient hover:opacity-90 px-4 py-2 rounded-lg transition-opacity shadow-lg shadow-sky-500/20"
            >
              Get Started
            </Link>
          </div>
        )
      )}
    </nav>
  );
}
