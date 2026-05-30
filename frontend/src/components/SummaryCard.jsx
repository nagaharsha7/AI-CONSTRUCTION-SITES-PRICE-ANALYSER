import React from 'react';

export default function SummaryCard({ title, value, icon: Icon, color = 'from-sky-500/20 to-sky-500/5', iconColor = 'text-primary-500', isCurrency = false }) {
  const formatValue = (val) => {
    if (!isCurrency) return val;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-dark-800 flex items-center justify-between relative overflow-hidden group">
      {/* Background radial highlight */}
      <div className={`absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-gradient-to-br ${color} opacity-40 blur-2xl group-hover:scale-125 transition-transform duration-500`}></div>
      
      <div className="flex flex-col gap-2 relative z-10">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
        <span className="text-2xl font-extrabold text-slate-100 tracking-wide">
          {formatValue(value)}
        </span>
      </div>

      <div className={`p-4 rounded-2xl bg-dark-900/60 border border-dark-800 ${iconColor} relative z-10 flex items-center justify-center group-hover:border-slate-700/60 transition-colors`}>
        {Icon && <Icon className="w-6 h-6 text-glow" />}
      </div>
    </div>
  );
}
