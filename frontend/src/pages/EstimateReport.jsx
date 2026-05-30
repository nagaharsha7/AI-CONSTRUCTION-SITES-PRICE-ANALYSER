import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  FileDown, 
  ArrowLeft, 
  MapPin, 
  Layers, 
  Building2, 
  Coins, 
  TrendingDown, 
  AlertCircle,
  MessageSquare,
  Send,
  X,
  Bot,
  Sparkles
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import CostCard from '../components/CostCard';
import CostBreakdownChart from '../components/CostBreakdownChart';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EstimateReport() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  
  // Chatbot Drawer State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'model', content: "Hello! I am StructAI. I have studied this project estimate. Ask me anything about material choices, structural designs, or saving tips!" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  const fetchEstimateDetails = async () => {
    try {
      const response = await api.get(`/estimator/estimate/${id}`);
      setData(response.data);
    } catch (err) {
      toast.error("Failed to load estimate detail worksheet");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstimateDetails();
  }, [id]);

  useEffect(() => {
    // Scroll chat to bottom when message arrives
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatOpen]);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const response = await api.get(`/reports/report/${id}`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `construction_estimate_report_${id.substring(0, 8)}.pdf`;
      link.click();
      toast.success("PDF Downloaded successfully!");
    } catch (err) {
      toast.error("Failed to download PDF report");
    } finally {
      setDownloading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    setChatLoading(true);

    try {
      // Inject context of estimate implicitly
      const contextPrompt = `
      CONTEXT INFO (DO NOT display this parameters block unless asked, answer in direct relation to this project):
      - Plot Area: ${data.area} sq ft, Building Type: ${data.building_type}, Floors: ${data.floors}.
      - Quality: ${data.quality}, Location: ${data.location}.
      - Basement: ${data.has_basement ? 'Yes' : 'No'}, Parking: ${data.has_parking ? 'Yes' : 'No'}, Interior Finish: ${data.interior_finish}.
      - Baseline cost: INR ${data.estimated_cost.toLocaleString()}.
      
      USER QUESTION:
      ${userMsg}
      `;

      const response = await api.post('/estimator/chat', { content: contextPrompt });
      setMessages((prev) => [...prev, { role: 'model', content: response.data.reply }]);
    } catch (err) {
      toast.error("Chatbot failed to respond. Please try again.");
    } finally {
      setChatLoading(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (loading) return <LoadingSpinner message="Consulting database records..." />;
  if (!data) return (
    <div className="text-center py-12">
      <p className="text-rose-400">Estimate not found.</p>
      <Link to="/dashboard" className="text-primary-500 hover:underline mt-4 inline-block">Back to Dashboard</Link>
    </div>
  );

  const { breakdown, report } = data;

  return (
    <div className="flex flex-col gap-8 pb-16 relative">
      {/* Detail Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-dark-800 pb-6">
        <div className="flex flex-col gap-2">
          <Link to="/dashboard" className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-wide flex items-center gap-2">
            {data.building_type} Project Worksheet
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-primary-500" /> {data.location} City</span>
            <span className="w-1 h-1 rounded-full bg-slate-600"></span>
            <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5 text-primary-500" /> {data.floors} {data.floors === 1 ? 'Floor' : 'Floors'}</span>
            <span className="w-1 h-1 rounded-full bg-slate-600"></span>
            <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-primary-500" /> {data.area.toLocaleString()} sq ft</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setChatOpen(true)}
            className="p-3 bg-dark-900 hover:bg-dark-800 border border-dark-800 hover:border-slate-700 text-slate-200 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all shadow-inner focus:outline-none"
          >
            <MessageSquare className="w-4 h-4 text-glow text-primary-400" />
            AI Chatbot
          </button>
          
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="bg-sky-gradient hover:opacity-95 shadow-lg shadow-sky-500/15 text-white font-bold py-3 px-5 rounded-xl flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <FileDown className="w-4 h-4 text-glow" />
            {downloading ? 'Downloading...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* Main Grid: Estimates (Left) + AI Consulting Report (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Calculations Breakdown */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Total Cost Jumbotron */}
          <div className="glass-panel border border-dark-800 rounded-2xl p-6 relative overflow-hidden bg-gradient-to-r from-sky-500/10 to-indigo-500/5">
            <div className="absolute right-0 bottom-0 w-36 h-36 rounded-full bg-primary-500/5 blur-2xl pointer-events-none"></div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Total Baseline Cost</span>
              <span className="text-3xl font-extrabold text-slate-100 tracking-wide text-glow">
                {formatCurrency(data.estimated_cost)}
              </span>
              <p className="text-[10px] text-slate-400 font-medium">Calculated based on quality selection: <b>{data.quality}</b></p>
            </div>
          </div>

          {/* Visual Recharts Doughnut */}
          <div className="glass-panel border border-dark-800 rounded-2xl p-6 flex flex-col gap-4 bg-dark-900/10">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Expense Split Chart</h3>
            <CostBreakdownChart breakdown={breakdown} />
          </div>

          {/* Detailed Itemized Cards */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Itemized Cost List</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CostCard title="Materials (55%)" value={breakdown.material_cost} percentage={55} icon={Building2} color="bg-sky-500" />
              <CostCard title="Labor & Contracting (25%)" value={breakdown.labor_cost} percentage={25} icon={Coins} color="bg-purple-500" />
              <CostCard title="Electricals (5%)" value={breakdown.electrical_cost} percentage={5} icon={Sparkles} color="bg-amber-500" />
              <CostCard title="Plumbing (5%)" value={breakdown.plumbing_cost} percentage={5} icon={MapPin} color="bg-emerald-500" />
              <CostCard title="Interiors (7%)" value={breakdown.interior_cost} percentage={7} icon={Layers} color="bg-pink-500" />
              <CostCard title="Permits & Misc (3%)" value={breakdown.approvals_misc_cost} percentage={3} icon={AlertCircle} color="bg-slate-500" />
            </div>
          </div>
        </div>

        {/* Right Side: Gemini AI Report narratives */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="glass-panel border border-dark-800 rounded-2xl p-6 sm:p-8 flex flex-col gap-6 bg-dark-900/10">
            <div className="flex items-center gap-3 border-b border-dark-800 pb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/15">
                <Bot className="w-5 h-5 text-glow" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">AI Consultant Report</h3>
                <p className="text-[10px] text-slate-400 font-medium">Provided by Gemini 2.5 Flash consultant engine</p>
              </div>
            </div>

            {report ? (
              <div className="flex flex-col gap-6 text-slate-300 text-xs sm:text-sm font-medium leading-relaxed divide-y divide-dark-800/60">
                {/* 1. Executive Summary */}
                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-primary-400 text-glow flex items-center gap-1.5">Executive Summary</h4>
                  <p>{report.executive_summary}</p>
                </div>
                
                {/* 2. Cost Analysis */}
                <div className="flex flex-col gap-2 pt-5">
                  <h4 className="font-bold text-primary-400 text-glow">Cost Breakdown Analysis</h4>
                  <p>{report.cost_breakdown_analysis}</p>
                </div>

                {/* 3. Major Cost Drivers */}
                <div className="flex flex-col gap-2 pt-5">
                  <h4 className="font-bold text-primary-400 text-glow">Major Cost Drivers</h4>
                  <p>{report.major_cost_drivers}</p>
                </div>

                {/* 4. Budget Evaluation */}
                <div className="flex flex-col gap-2 pt-5">
                  <h4 className="font-bold text-primary-400 text-glow">Rate & Budget Evaluation</h4>
                  <p>{report.budget_evaluation}</p>
                </div>

                {/* 5. Savings Suggestions */}
                <div className="flex flex-col gap-2 pt-5">
                  <h4 className="font-bold text-primary-400 text-glow flex items-center gap-1.5">
                    <TrendingDown className="w-4 h-4 text-emerald-400" /> Cost Saving Suggestions
                  </h4>
                  <p className="whitespace-pre-line">{report.cost_saving_suggestions}</p>
                </div>

                {/* 6. Construction Risks */}
                <div className="flex flex-col gap-2 pt-5">
                  <h4 className="font-bold text-primary-400 text-glow flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-500" /> Construction Risks
                  </h4>
                  <p>{report.construction_risks}</p>
                </div>

                {/* 7. Contingency Buffer */}
                <div className="flex flex-col gap-2 pt-5">
                  <h4 className="font-bold text-primary-400 text-glow">Recommended Budget Buffer</h4>
                  <p>{report.recommended_buffer}</p>
                </div>

                {/* 8. Final Recommendation */}
                <div className="flex flex-col gap-2 pt-5">
                  <h4 className="font-bold text-primary-400 text-glow">Final Consultant Recommendation</h4>
                  <p className="bg-sky-500/5 border border-sky-500/10 rounded-xl p-4 text-slate-200 italic font-semibold">
                    "{report.final_recommendation}"
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-slate-400 text-xs italic">AI consultant analysis report is preparing. Refresh shortly.</p>
            )}
          </div>
        </div>
      </div>

      {/* Slide-out Chatbot Drawer */}
      {chatOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity"
            onClick={() => setChatOpen(false)}
          ></div>
          
          <div className="fixed top-0 bottom-0 right-0 w-full sm:w-[480px] bg-dark-950/95 backdrop-blur-xl border-l border-dark-800 z-50 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-5 border-b border-dark-800 flex items-center justify-between bg-dark-900/40">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-primary-400 flex items-center justify-center border border-primary-500/10">
                  <Bot className="w-5 h-5 text-glow" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-sm tracking-wide">Project Assistant</h3>
                  <p className="text-[10px] text-slate-400 font-semibold">Context-aware construction chatbot</p>
                </div>
              </div>
              <button 
                onClick={() => setChatOpen(false)}
                className="p-2 rounded-lg hover:bg-dark-800 text-slate-400 hover:text-white transition-colors focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex flex-col gap-1 max-w-[85%] ${msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
                >
                  <span className="text-[9px] font-bold text-slate-500">
                    {msg.role === 'user' ? 'You' : 'StructAI'}
                  </span>
                  <div 
                    className={`rounded-2xl p-4 text-xs font-semibold leading-relaxed shadow-sm
                      ${msg.role === 'user' 
                        ? 'bg-sky-gradient text-white rounded-tr-none' 
                        : 'glass-panel border-dark-800 text-slate-200 rounded-tl-none'}`}
                  >
                    {/* Render message formatting lines */}
                    <p className="whitespace-pre-line">{msg.content}</p>
                  </div>
                </div>
              ))}
              
              {chatLoading && (
                <div className="self-start flex flex-col gap-1 items-start max-w-[80%]">
                  <span className="text-[9px] font-bold text-slate-500">StructAI</span>
                  <div className="glass-panel border-dark-800 text-slate-400 rounded-2xl rounded-tl-none p-4 text-xs flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-dark-800 bg-dark-900/20 flex gap-2.5">
              <input
                type="text"
                placeholder="Ask about saving costs or design adjustments..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={chatLoading}
                className="glass-input flex-1 py-3 text-xs"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                className="p-3 bg-sky-gradient hover:opacity-90 text-white rounded-xl flex items-center justify-center transition-all shadow-lg shadow-sky-500/15 disabled:opacity-50 focus:outline-none"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
