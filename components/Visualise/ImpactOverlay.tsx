
import React from 'react';
import { X, TrendingDown, Thermometer, Zap, Leaf, Activity } from 'lucide-react';

interface ImpactOverlayProps {
  data: any;
  onClose: () => void;
}

const ImpactOverlay: React.FC<ImpactOverlayProps> = ({ data, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-4xl bg-[#080d1a] border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-10 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-emerald-600/10 rounded-2xl text-emerald-500 border border-emerald-500/20">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Impact Simulation Analysis</h3>
              <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Digital Twin Telemetry Output</p>
            </div>
          </div>
          <button onClick={onClose} className="p-4 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-all">
            <X className="w-8 h-8" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-12 space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <ResultCard label="Net Reduction" value={`-${data.reduction}°C`} icon={<TrendingDown className="text-emerald-500" />} />
            <ResultCard label="Energy Efficiency" value={`+${data.energySavings}%`} icon={<Zap className="text-blue-500" />} />
            <ResultCard label="Albedo Drift" value={`${data.albedo}%`} icon={<Thermometer className="text-orange-500" />} />
          </div>

          <div className="grid md:grid-cols-2 gap-12">
             <div className="space-y-6">
                <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">Temperature Projection (Hourly)</h4>
                <div className="h-64 bg-white/5 border border-white/5 rounded-[2.5rem] p-8 flex items-end justify-between gap-3">
                   {[40, 50, 70, 85, 95, 80, 60, 45, 30].map((h, i) => (
                     <div key={i} className="flex-1 space-y-2 group">
                        <div className="h-full flex flex-col justify-end gap-1">
                           <div className="bg-white/10 rounded-t-lg transition-all" style={{ height: `${h}%` }} />
                           <div className="bg-emerald-500 rounded-t-lg transition-all group-hover:brightness-125" style={{ height: `${h * 0.7}%` }} />
                        </div>
                     </div>
                   ))}
                </div>
                <div className="flex justify-between px-2">
                   <span className="text-[9px] font-black text-white/20 uppercase">Baseline</span>
                   <span className="text-[9px] font-black text-emerald-500 uppercase">Projected (Post-Mitigation)</span>
                </div>
             </div>

             <div className="space-y-6">
                <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">Resource Synergy Breakdown</h4>
                <div className="space-y-6 pt-4">
                   <ProgressBar label="Albedo Reflectivity" percent={data.albedo} color="bg-blue-500" />
                   <ProgressBar label="Vegetation Coefficient" percent={data.vegetation} color="bg-emerald-500" />
                   <ProgressBar label="Thermal Decoupling" percent={88} color="bg-indigo-500" />
                </div>
             </div>
          </div>

          <div className="p-10 bg-emerald-600/5 border border-emerald-500/10 rounded-[3rem]">
             <div className="flex gap-6">
                <Leaf className="w-10 h-10 text-emerald-500 flex-shrink-0" />
                <div>
                   <h5 className="text-lg font-bold text-white mb-2 uppercase tracking-tight">Environmental Conclusion</h5>
                   <p className="text-sm text-slate-400 leading-relaxed italic">
                     "Simulation models indicate that applying high-reflectance coatings coupled with targeted urban canopy expansion across the selected nodes will achieve a critical thermal decoupling. Expected reduction of {data.reduction}°C significantly lowers the heat-index risk for local populations."
                   </p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ResultCard = ({ label, value, icon }: any) => (
  <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] flex flex-col gap-4">
    <div className="flex items-center justify-between">
       <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">{label}</span>
       <div className="p-3 bg-white/5 rounded-xl">{icon}</div>
    </div>
    <p className="text-4xl font-black text-white font-montserrat tracking-tight">{value}</p>
  </div>
);

const ProgressBar = ({ label, percent, color }: any) => (
  <div className="space-y-2">
     <div className="flex justify-between text-[10px] font-black uppercase text-white/40 tracking-widest">
        <span>{label}</span>
        <span className="text-white">{percent}%</span>
     </div>
     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all duration-1000`} style={{ width: `${percent}%` }} />
     </div>
  </div>
);

export default ImpactOverlay;
