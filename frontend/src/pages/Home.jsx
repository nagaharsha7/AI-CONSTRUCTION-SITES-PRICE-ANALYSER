import React from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Shield, Cpu, FileText, CheckCircle, BarChart3 } from 'lucide-react';
import authService from '../services/auth';

export default function Home() {
  const isAuth = authService.isAuthenticated();

  const features = [
    {
      title: "Real-time Estimations",
      desc: "Get instantaneous baseline cost models based on dimensions, location parameters, and features.",
      icon: Calculator,
      color: "text-sky-500 bg-sky-500/10"
    },
    {
      title: "Gemini 2.5 Flash Advisory",
      desc: "Receive deep AI consulting evaluations covering structural saving options, risks, and recommended buffer sizes.",
      icon: Cpu,
      color: "text-purple-500 bg-purple-500/10"
    },
    {
      title: "Exportable PDF Summaries",
      desc: "Download professionally formatted PDF construction briefs complete with itemized breakdowns and AI tips.",
      icon: FileText,
      color: "text-emerald-500 bg-emerald-500/10"
    },
    {
      title: "Interactive Analytics",
      desc: "Monitor project expenditures, material distributions, and trend lines through custom charts.",
      icon: BarChart3,
      color: "text-amber-500 bg-amber-500/10"
    }
  ];

  return (
    <div className="relative overflow-hidden pt-12 pb-24">
      {/* Decorative absolute glow orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-primary-500/5 blur-3xl -z-10 pointer-events-none"></div>

      <div className="max-w-5xl mx-auto px-6 flex flex-col items-center text-center gap-8">
        {/* Banner badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-sky-500/20 bg-sky-500/5 text-xs text-primary-400 font-semibold shadow-inner">
          <Cpu className="w-3.5 h-3.5" />
          Powered by Gemini 2.5 Flash API
        </div>

        {/* Hero title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight max-w-3xl">
          AI-Powered Construction{' '}
          <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent text-glow">
            Cost Estimator
          </span>
        </h1>

        {/* Hero description */}
        <p className="text-slate-400 text-base sm:text-lg max-w-xl leading-relaxed">
          Instantly generate accurate baseline construction cost worksheets and expert consulting analysis reports to respond to clients in seconds.
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-2">
          {isAuth ? (
            <Link
              to="/dashboard"
              className="font-bold text-white bg-sky-gradient hover:opacity-90 px-8 py-4 rounded-xl shadow-xl shadow-sky-500/20 transition-all"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="font-bold text-white bg-sky-gradient hover:opacity-90 px-8 py-4 rounded-xl shadow-xl shadow-sky-500/20 transition-all"
              >
                Start Estimating Free
              </Link>
              <Link
                to="/login"
                className="font-bold text-slate-300 hover:text-white border border-white/10 hover:border-white/20 bg-dark-900/60 px-8 py-4 rounded-xl transition-all"
              >
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Specs Grid */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 mt-16 text-left">
          {features.map((f, i) => (
            <div key={i} className="glass-panel glass-panel-hover p-8 rounded-2xl border border-dark-800 flex items-start gap-4">
              <div className={`p-3 rounded-xl flex items-center justify-center shrink-0 ${f.color}`}>
                <f.icon className="w-6 h-6" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-base font-bold text-slate-100">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-medium">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Indian Market Metrics banner */}
        <div className="w-full glass-panel border border-dark-800 rounded-2xl p-8 mt-12 flex flex-col sm:flex-row items-center justify-around gap-6 bg-dark-900/40">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Base Rates</span>
            <span className="text-lg font-bold text-slate-200">₹1,800 to ₹3,500 / sq ft</span>
          </div>
          <div className="w-px h-8 bg-dark-800 hidden sm:block"></div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Supported Cities</span>
            <span className="text-lg font-bold text-slate-200">Hyderabad, Bangalore, Mumbai, Delhi +</span>
          </div>
          <div className="w-px h-8 bg-dark-800 hidden sm:block"></div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Turnaround</span>
            <span className="text-lg font-bold text-primary-400 text-glow flex items-center gap-1.5 justify-center sm:justify-start">
              Instant AI Generation
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
