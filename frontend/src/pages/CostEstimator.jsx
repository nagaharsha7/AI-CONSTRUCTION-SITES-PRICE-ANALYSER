import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import EstimateForm from '../components/EstimateForm';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CostEstimator() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');

  const handleCalculateEstimate = async (formData) => {
    setLoading(true);
    setLoadingMsg('Computing baseline cost sheets...');
    
    // Simulate multi-stage visual updates for premium SaaS feel
    setTimeout(() => {
      setLoadingMsg('Consulting Gemini 2.5 Flash model for strategic advisory details...');
    }, 1500);

    try {
      const response = await api.post('/estimator/estimate', formData);
      toast.success("Estimate calculated successfully!");
      navigate(`/report/${response.data.id}`);
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Failed to calculate estimate. Please try again.";
      toast.error(errMsg);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto pb-12">
      {loading && <LoadingSpinner message={loadingMsg} />}

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-wide">AI Cost Estimator</h1>
        <p className="text-slate-400 text-xs font-semibold mt-1">
          Specify building dimensions and materials to calculate instant baseline estimates and AI analysis
        </p>
      </div>

      <div className="glass-panel border border-dark-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative corner smear */}
        <div className="absolute right-0 top-0 w-32 h-32 rounded-full bg-sky-500/5 blur-2xl pointer-events-none"></div>
        
        <EstimateForm onSubmit={handleCalculateEstimate} loading={loading} />
      </div>
    </div>
  );
}
