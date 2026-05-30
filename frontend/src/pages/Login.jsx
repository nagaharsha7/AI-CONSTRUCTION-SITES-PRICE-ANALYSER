import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, LogIn, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import authService from '../services/auth';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Show session expired notification if redirected
    if (searchParams.get('expired')) {
      toast.error('Session expired. Please sign in again.');
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields.");
      return;
    }
    
    setLoading(true);
    try {
      await authService.login(formData.email, formData.password);
      toast.success("Successfully logged in!");
      navigate('/dashboard');
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Invalid email or password. Please try again.";
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto px-6 py-12 flex flex-col justify-center min-h-[calc(100vh-140px)]">
      <div className="glass-panel border border-dark-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle background color smudge */}
        <div className="absolute -left-16 -top-16 w-36 h-36 rounded-full bg-primary-500/10 blur-2xl -z-10"></div>
        
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <h2 className="text-2xl font-extrabold text-slate-100">Welcome Back</h2>
          <p className="text-slate-400 text-xs font-medium">Log in to manage your construction estimates</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-sm">
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-slate-300">Email Address</label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                disabled={loading}
                className="glass-input w-full pl-12 pr-4"
              />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-semibold text-slate-300">Password</label>
            <div className="relative">
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                disabled={loading}
                className="glass-input w-full pl-12 pr-4"
              />
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 font-bold text-white bg-sky-gradient hover:opacity-95 shadow-lg shadow-sky-500/25 py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-55 disabled:cursor-not-allowed group"
          >
            {loading ? 'Signing In...' : 'Sign In'}
            {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-dark-800 text-center text-xs font-semibold text-slate-400 flex items-center justify-center gap-1.5">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-500 hover:text-primary-400 transition-colors">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
