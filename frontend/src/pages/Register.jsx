import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import authService from '../services/auth';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      // 1. Create account
      await authService.register(formData.name, formData.email, formData.password);
      toast.success("Account created successfully!");
      
      // 2. Perform auto login
      await authService.login(formData.email, formData.password);
      toast.success("Signed in automatically.");
      navigate('/dashboard');
    } catch (err) {
      const errMsg = err.response?.data?.detail || "An error occurred during registration. Please try again.";
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto px-6 py-12 flex flex-col justify-center min-h-[calc(100vh-140px)]">
      <div className="glass-panel border border-dark-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle background color smudge */}
        <div className="absolute -right-16 -bottom-16 w-36 h-36 rounded-full bg-purple-500/10 blur-2xl -z-10"></div>
        
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <h2 className="text-2xl font-extrabold text-slate-100">Create Account</h2>
          <p className="text-slate-400 text-xs font-medium">Join us and start estimating building projects</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-sm">
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-slate-300">Full Name</label>
            <div className="relative">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                disabled={loading}
                className="glass-input w-full pl-12 pr-4"
              />
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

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
                placeholder="Min. 6 characters"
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
            {loading ? 'Registering...' : 'Register'}
            {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-t-dark-800 text-center text-xs font-semibold text-slate-400 flex items-center justify-center gap-1.5">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-500 hover:text-primary-400 transition-colors">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
