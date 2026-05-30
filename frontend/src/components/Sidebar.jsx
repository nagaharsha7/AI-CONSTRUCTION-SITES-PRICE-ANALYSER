import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calculator, 
  History, 
  MessageSquare,
  ChevronLeft,
  Settings
} from 'lucide-react';

export default function Sidebar({ isOpen, onToggle }) {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Cost Estimator', path: '/estimator', icon: Calculator },
    { name: 'Estimate History', path: '/history', icon: History },
  ];

  return (
    <>
      {/* Mobile background overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={onToggle}
        ></div>
      )}

      <aside 
        className={`fixed top-[73px] bottom-0 left-0 z-30 w-64 glass-panel border-r border-dark-800 py-6 px-4 flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col gap-6">
          <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500 px-3">
            Main Navigation
          </div>
          
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all group
                  ${isActive 
                    ? 'bg-sky-gradient text-white shadow-lg shadow-sky-500/15' 
                    : 'text-slate-400 hover:text-white hover:bg-dark-800'}
                `}
                onClick={() => {
                  // Close mobile sidebar on navigation
                  if (window.innerWidth < 768) {
                    onToggle();
                  }
                }}
              >
                <item.icon className="w-5 h-5 transition-transform group-hover:scale-105" />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4">
          <div className="border-t border-dark-800 pt-4">
            <div className="bg-dark-900/60 rounded-xl p-4 border border-dark-800">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Engine Status</span>
              </div>
              <p className="text-xs text-slate-300 font-medium">Gemini 2.5 Flash Online</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
