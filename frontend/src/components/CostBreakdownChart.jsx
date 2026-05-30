import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export default function CostBreakdownChart({ breakdown }) {
  if (!breakdown) return null;

  const data = [
    { name: 'Materials', value: breakdown.material_cost, color: '#0ea5e9' }, // Sky 500
    { name: 'Labor', value: breakdown.labor_cost, color: '#a855f7' },      // Purple 500
    { name: 'Electrical', value: breakdown.electrical_cost, color: '#f59e0b' },  // Amber 500
    { name: 'Plumbing', value: breakdown.plumbing_cost, color: '#10b981' },    // Emerald 500
    { name: 'Interior finish', value: breakdown.interior_cost, color: '#ec4899' }, // Pink 500
    { name: 'Approvals & Misc', value: breakdown.approvals_misc_cost, color: '#64748b' } // Slate 500
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const total = payload[0].value;
      return (
        <div className="glass-panel px-4 py-3 rounded-xl border border-dark-800 text-xs shadow-2xl">
          <p className="font-bold text-slate-100 mb-1">{payload[0].name}</p>
          <p className="text-primary-400 font-semibold">{formatCurrency(total)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-80 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            iconType="circle"
            iconSize={8}
            formatter={(value, entry) => (
              <span className="text-xs text-slate-300 font-medium px-1">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
