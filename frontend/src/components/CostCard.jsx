import React from 'react';

export default function CostCard({ title, value, percentage, icon: Icon, color = 'bg-primary-500' }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="glass-panel glass-panel-hover p-6 rounded-2xl border border-dark-800 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${color}/10 text-slate-100 flex items-center justify-center`}>
            {Icon && <Icon className="w-5 h-5 text-glow" />}
          </div>
          <span className="text-sm font-semibold text-slate-400">{title}</span>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-dark-800 text-slate-300">
          {percentage}%
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xl font-bold text-slate-100 tracking-wide">
          {formatCurrency(value)}
        </span>
        
        {/* Dynamic visual slider */}
        <div className="w-full h-1.5 bg-dark-900 rounded-full overflow-hidden">
          <div 
            className={`h-full ${color} rounded-full transition-all duration-1000 ease-out`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}
