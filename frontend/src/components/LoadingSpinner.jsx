import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ message = "Processing requests..." }) {
  return (
    <div className="fixed inset-0 bg-dark-950/70 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4">
      <div className="glass-panel border border-sky-500/20 max-w-sm w-full p-8 rounded-2xl flex flex-col items-center gap-6 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="relative">
          {/* Outer glowing spinning ring */}
          <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-primary-500 animate-spin"></div>
          {/* Inner pulse */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary-500/20 animate-pulse"></div>
        </div>
        
        <div className="text-center">
          <h3 className="text-lg font-bold text-slate-100 mb-1">Please Wait</h3>
          <p className="text-sm text-slate-400 font-medium animate-pulse">{message}</p>
        </div>
      </div>
    </div>
  );
}
