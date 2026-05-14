
import React from 'react';
import { X, BarChart2, TrendingUp, Activity } from 'lucide-react';

interface AnalyticsPanelProps {
  onClose: () => void;
}

const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-4xl bg-slate-950 border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600/10 rounded-2xl text-blue-500 border border-blue-500/20">
              <BarChart2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-tighter">Global Thermal Analytics</h3>
              <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Aggregate Telemetry Stream</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-12 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard label="Global Avg Delta" value="+1.84°C" icon={<TrendingUp className="text-red-500" />} />
            <StatCard label="Active Hotspots" value="1,284" icon={<Activity className="text-orange-500" />} />
            <StatCard label="Mitigation ROI" value="4.2x" icon={<BarChart2 className="text-emerald-500" />} />
          </div>

          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em]">Historical Temperature Drift (1980-2025)</h4>
            <div className="h-64 flex items-end gap-2 bg-white/5 rounded-3xl p-8 border border-white/5">
              {[20, 25, 30, 35, 32, 45, 50, 55, 65, 60, 75, 85, 95].map((h, i) => (
                <div 
                  key={i} 
                  className="flex-1 bg-gradient-to-t from-blue-600/20 to-blue-500 rounded-t-lg transition-all hover:scale-105" 
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>

          <div className="p-8 bg-blue-600/5 border border-blue-500/10 rounded-[2rem]">
             <p className="text-sm text-slate-400 leading-relaxed italic">
               "Cross-referenced analysis of MODIS LST and GHSL Built-Up layers reveals a strong correlation (r=0.82) between urban morphology and nighttime thermal retention. Current trends suggest an additional 0.4°C increase by 2030 without radical cool-roof implementation."
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon }: { label: string, value: string, icon: any }) => (
  <div className="p-8 bg-white/5 border border-white/5 rounded-[2rem] flex items-center justify-between">
    <div>
      <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-2xl font-black text-white">{value}</p>
    </div>
    <div className="p-4 bg-white/5 rounded-2xl">
      {icon}
    </div>
  </div>
);

export default AnalyticsPanel;
