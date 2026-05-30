import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Eye, Trash2, Calendar, FileDown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EstimateHistory() {
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [buildingType, setBuildingType] = useState('');
  const [quality, setQuality] = useState('');

  const buildingTypes = [
    'Residential House',
    'Villa',
    'Apartment',
    'Commercial Building',
    'Office Building'
  ];

  const qualities = ['Basic', 'Standard', 'Premium', 'Luxury'];

  const fetchHistory = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (buildingType) params.building_type = buildingType;
      if (quality) params.quality = quality;

      const response = await api.get('/estimator/history', { params });
      setEstimates(response.data);
    } catch (err) {
      toast.error("Failed to load historical calculations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Implement debounce for search queries to avoid spamming the backend
    const delayDebounceFn = setTimeout(() => {
      fetchHistory();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, buildingType, quality]);

  const handleDelete = async (id, e) => {
    e.preventDefault();
    if (!window.confirm("Are you sure you want to delete this estimate record?")) return;

    try {
      await api.delete(`/estimator/estimate/${id}`);
      toast.success("Estimate deleted successfully");
      fetchHistory();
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

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading && estimates.length === 0) return <LoadingSpinner message="Retrieving logs history..." />;

  return (
    <div className="flex flex-col gap-8 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-wide">Estimate History</h1>
        <p className="text-slate-400 text-xs font-semibold mt-1">Search, sort, filter, and review your previous structural projects</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel border border-dark-800 rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <input
            type="text"
            placeholder="Search by city or property..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input w-full pl-10 py-2.5 text-xs"
          />
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>

        {/* Dropdown filters */}
        <div className="flex flex-wrap w-full md:w-auto items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters:
          </div>
          
          <select
            value={buildingType}
            onChange={(e) => setBuildingType(e.target.value)}
            className="glass-input py-2 px-3 text-xs appearance-none bg-dark-900 cursor-pointer w-[150px]"
          >
            <option value="">All Types</option>
            {buildingTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="glass-input py-2 px-3 text-xs appearance-none bg-dark-900 cursor-pointer w-[130px]"
          >
            <option value="">All Qualities</option>
            {qualities.map((q) => (
              <option key={q} value={q}>{q} Quality</option>
            ))}
          </select>
        </div>
      </div>

      {estimates.length === 0 ? (
        <div className="glass-panel border border-dark-800 rounded-2xl p-16 text-center flex flex-col items-center gap-4">
          <Calendar className="w-12 h-12 text-slate-600" />
          <h3 className="text-lg font-bold text-slate-200">No Projects Found</h3>
          <p className="text-slate-400 text-xs font-semibold max-w-xs leading-relaxed">
            No history logs match your search. Try resetting filters or generate a new calculation.
          </p>
        </div>
      ) : (
        /* Estimate Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in-50 duration-300">
          {estimates.map((est) => (
            <div key={est.id} className="glass-panel border border-dark-800 rounded-2xl p-6 flex flex-col justify-between gap-5 relative overflow-hidden group">
              {/* Card visual hover border highlight */}
              <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-sky-500 to-indigo-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
              
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-dark-800 text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(est.created_at)}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary-500/10 text-primary-400 border border-primary-500/10">
                    {est.quality}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-bold text-slate-200 group-hover:text-primary-400 transition-colors">
                    {est.building_type}
                  </h3>
                  <p className="text-slate-400 text-xs font-semibold">{est.location} City</p>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-dark-950/40 rounded-xl p-3 border border-dark-900/60 mt-1.5 text-xs">
                  <div>
                    <p className="text-slate-500 font-semibold mb-0.5">Plot Size</p>
                    <p className="font-bold text-slate-300">{est.area.toLocaleString()} sq ft</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-semibold mb-0.5">Floor Plan</p>
                    <p className="font-bold text-slate-300">{est.floors} {est.floors === 1 ? 'Floor' : 'Floors'}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-dark-800/80">
                <div className="flex flex-col">
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Est. Budget</span>
                  <span className="text-base font-extrabold text-slate-100">{formatCurrency(est.estimated_cost)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/report/${est.id}`}
                    className="p-2 rounded-xl bg-dark-900 hover:bg-primary-500/10 border border-dark-800 text-primary-400 hover:text-primary-300 hover:border-primary-500/20 transition-all shadow-inner"
                    title="View Detailed Report"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={(e) => handleDelete(est.id, e)}
                    className="p-2 rounded-xl bg-dark-900 hover:bg-rose-500/10 border border-dark-800 text-rose-400 hover:text-rose-300 hover:border-rose-500/20 transition-all focus:outline-none"
                    title="Delete Record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
