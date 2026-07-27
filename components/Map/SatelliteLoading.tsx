
import React from 'react';
import { Satellite, Zap } from 'lucide-react';

const SatelliteLoading: React.FC = () => {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-500">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-orange-500/20 blur-2xl rounded-full animate-pulse" />
        <div className="relative p-6 border border-orange-500/30 rounded-full bg-black/40">
          <Satellite className="w-12 h-12 text-orange-500 animate-bounce" />
        </div>
        {/* Scanning line */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-full bg-gradient-to-b from-transparent via-orange-500 to-transparent animate-[scan_2s_linear_infinite]" />
      </div>
      
      <div className="text-center space-y-2">
        <h3 className="text-sm font-black text-white uppercase tracking-[0.4em]">Loading Administrative Layer</h3>
        <div className="flex items-center justify-center gap-3 text-[10px] text-orange-400 font-bold uppercase tracking-widest">
          <Zap className="w-3 h-3 animate-pulse" />
          <span>Fetching boundary geometry and modeled heat index</span>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translate(-50%, -100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translate(-50%, 100%); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default SatelliteLoading;
