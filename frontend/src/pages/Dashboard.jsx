import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calculator, 
  TrendingUp, 
  BarChart3, 
  Layers, 
  Sparkles,
  ArrowRight,
  Eye,
  Trash2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import SummaryCard from '../components/SummaryCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/dashboard');
      setData(response.data);
    } catch (err) {
      toast.error("Failed to load dashboard statistics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteEstimate = async (id, e) => {
    e.preventDefault();
    if (!window.confirm("Are you sure you want to delete this estimate?")) return;
    
    try {
      await api.delete(`/estimator/estimate/${id}`);
      toast.success("Estimate deleted successfully");
      fetchDashboardData(); // Refresh analytics
    } catch (err) {
      toast.error("Failed to delete estimate");
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (loading) return <LoadingSpinner message="Assembling analytics..." />;

  const { summary, recent_estimates, charts } = data || {
    summary: { total_estimates: 0, average_cost: 0, highest_cost: 0, lowest_cost: 0 },
    recent_estimates: [],
    charts: { bar_comparison: [], trend_line: [], type_distribution: [] }
  };

  const CustomChartTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel px-4 py-3 rounded-xl border border-dark-800 text-xs shadow-2xl">
          <p className="font-bold text-slate-200 mb-1">{label}</p>
          <p className="text-primary-400 font-semibold">{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Welcome banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-wide">Dashboard</h1>
          <p className="text-slate-400 text-xs font-semibold mt-1">Review aggregated insights and historical cost comparisons</p>
        </div>
        <Link 
          to="/estimator"
          className="bg-sky-gradient hover:opacity-95 shadow-lg shadow-sky-500/20 text-white font-bold py-3 px-5 rounded-xl flex items-center gap-2 text-sm justify-center"
        >
          <Calculator className="w-4 h-4 text-glow" />
          Create New Estimate
        </Link>
      </div>

      {summary.total_estimates === 0 ? (
        /* Empty State */
        <div className="glass-panel border border-dark-800 rounded-2xl p-12 text-center flex flex-col items-center gap-6 max-w-xl mx-auto mt-8">
          <div className="w-16 h-16 rounded-2xl bg-sky-500/10 flex items-center justify-center text-primary-500">
            <Calculator className="w-8 h-8 text-glow" />
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-bold text-slate-200">No Estimates Found</h3>
            <p className="text-slate-400 text-sm max-w-sm leading-relaxed font-semibold">
              You haven't run any calculations yet. Launch your first project cost engine estimate with our easy-to-use estimator.
            </p>
          </div>
          <Link 
            to="/estimator"
            className="bg-sky-gradient hover:opacity-95 px-6 py-3 rounded-xl font-bold text-white text-sm flex items-center gap-2 shadow-lg shadow-sky-500/15"
          >
            Create Estimate <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <SummaryCard 
              title="Total Estimates" 
              value={summary.total_estimates} 
              icon={Layers} 
              color="from-sky-500/20 to-sky-500/5" 
              iconColor="text-sky-500"
            />
            <SummaryCard 
              title="Average Project Cost" 
              value={summary.average_cost} 
              icon={TrendingUp} 
              color="from-purple-500/20 to-purple-500/5" 
              iconColor="text-purple-500"
              isCurrency={true}
            />
            <SummaryCard 
              title="Highest Estimate" 
              value={summary.highest_cost} 
              icon={Sparkles} 
              color="from-amber-500/20 to-amber-500/5" 
              iconColor="text-amber-500"
              isCurrency={true}
            />
            <SummaryCard 
              title="Lowest Estimate" 
              value={summary.lowest_cost} 
              icon={BarChart3} 
              color="from-emerald-500/20 to-emerald-500/5" 
              iconColor="text-emerald-500"
              isCurrency={true}
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Comparison Chart */}
            <div className="glass-panel border border-dark-800 rounded-2xl p-6 flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Project Cost Comparison</h3>
              <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.bar_comparison} margin={{ bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis 
                      dataKey="name" 
                      stroke="#94a3b8" 
                      fontSize={10} 
                      tickLine={false}
                      dy={10}
                    />
                    <YAxis 
                      stroke="#94a3b8" 
                      fontSize={10} 
                      tickLine={false}
                      tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                    />
                    <Tooltip content={<CustomChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                    <Bar dataKey="cost" fill="#0ea5e9" radius={[6, 6, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Line Trend Chart */}
            <div className="glass-panel border border-dark-800 rounded-2xl p-6 flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Estimate Cost Trends</h3>
              <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts.trend_line} margin={{ bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#94a3b8" 
                      fontSize={10} 
                      tickLine={false} 
                      dy={10}
                    />
                    <YAxis 
                      stroke="#94a3b8" 
                      fontSize={10} 
                      tickLine={false}
                      tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                    />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Line 
                      type="monotone" 
                      dataKey="cost" 
                      stroke="#a855f7" 
                      strokeWidth={2}
                      activeDot={{ r: 6 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Estimates Section */}
          <div className="glass-panel border border-dark-800 rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-dark-800 pb-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Recent Estimates</h3>
              <Link to="/history" className="text-xs font-bold text-primary-500 hover:text-primary-400 flex items-center gap-1 transition-colors">
                View All History <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-500 font-bold uppercase tracking-wider border-b border-dark-800">
                    <th className="pb-3 font-semibold">Location</th>
                    <th className="pb-3 font-semibold">Building Type</th>
                    <th className="pb-3 font-semibold">Area</th>
                    <th className="pb-3 font-semibold">Quality</th>
                    <th className="pb-3 font-semibold">Total Cost</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800/50">
                  {recent_estimates.map((est) => (
                    <tr key={est.id} className="group hover:bg-dark-900/30 transition-colors">
                      <td className="py-4 text-slate-200 font-semibold">{est.location}</td>
                      <td className="py-4 text-slate-400 font-medium">{est.building_type}</td>
                      <td className="py-4 text-slate-400 font-medium">{est.area.toLocaleString()} sq ft</td>
                      <td className="py-4 font-semibold text-slate-300">{est.quality}</td>
                      <td className="py-4 text-primary-400 font-bold">{formatCurrency(est.estimated_cost)}</td>
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <Link
                            to={`/report/${est.id}`}
                            className="p-1.5 rounded-lg hover:bg-primary-500/10 text-primary-400 hover:text-primary-300 transition-colors"
                            title="View Report"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={(e) => handleDeleteEstimate(est.id, e)}
                            className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 transition-colors focus:outline-none"
                            title="Delete Estimate"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
