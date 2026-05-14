
import React, { useState, useMemo } from 'react';
import { 
  X, 
  Table, 
  ArrowRight, 
  ChevronRight, 
  BarChart3, 
  Info, 
  Layers, 
  Users, 
  Activity, 
  ShieldCheck, 
  Zap,
  Maximize2,
  LucideIcon,
  Thermometer,
  TrendingDown,
  Building2
} from 'lucide-react';
import { getDistrictDataForState } from '../../services/data';
import { evaluateMitigation, getUrbanTypology } from '../../services/mitigationEngine';
import { MitigationFactors, DistrictData } from '../../types';

interface RuralDataModuleProps {
  stateId: string;
  countryId: string;
  mitigation: MitigationFactors;
  onClose: () => void;
}

const RuralDataModule: React.FC<RuralDataModuleProps> = ({ stateId, countryId, mitigation, onClose }) => {
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictData | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'effectiveness', direction: 'desc' });

  const districtReports = useMemo(() => {
    const districts = getDistrictDataForState(stateId);
    return districts.map(d => {
      const evaluations = evaluateMitigation(d.metrics, d.temp, mitigation);
      const best = evaluations[0]; 
      return {
        district: d,
        bestStrategy: best,
        allStrategies: evaluations
      };
    });
  }, [stateId, mitigation]);

  const sortedReports = useMemo(() => {
    const reports = [...districtReports];
    reports.sort((a, b) => {
      const aVal = a.bestStrategy.effectiveness;
      const bVal = b.bestStrategy.effectiveness;
      return sortConfig.direction === 'desc' ? bVal - aVal : aVal - bVal;
    });
    return reports;
  }, [districtReports, sortConfig]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-6xl bg-[#040811] border border-white/10 rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] flex flex-col max-h-[90vh]">
        
        <div className="p-10 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-blue-600/10 to-transparent">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-blue-600/20 rounded-2xl border border-blue-500/30 text-blue-400">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Rural Data Module</h3>
              <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">District-Level Mitigation Inventory: {stateId}</p>
              {stateId === 'Telangana' && <p className="text-[8px] font-black text-blue-500/60 uppercase tracking-widest mt-1">Simulated Environmental Layer – Telangana (Prototype)</p>}
              {stateId === 'Delhi' && <p className="text-[8px] font-black text-blue-500/60 uppercase tracking-widest mt-1">Simulated Environmental Layer – Delhi (Prototype)</p>}
              {stateId === 'Rajasthan' && <p className="text-[8px] font-black text-blue-500/60 uppercase tracking-widest mt-1">Simulated Environmental Layer – Rajasthan (Prototype)</p>}
              {stateId === 'Meghalaya' && <p className="text-[8px] font-black text-blue-500/60 uppercase tracking-widest mt-1">Simulated Environmental Layer – Meghalaya (Prototype)</p>}
              {stateId === 'Kerala' && <p className="text-[8px] font-black text-blue-500/60 uppercase tracking-widest mt-1">Simulated Environmental Layer – Kerala (Prototype)</p>}
              {stateId === 'Andhra Pradesh' && <p className="text-[8px] font-black text-blue-500/60 uppercase tracking-widest mt-1">Simulated Environmental Layer – Andhra Pradesh (Prototype)</p>}
            </div>
          </div>
          <button onClick={onClose} className="p-4 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-all">
            <X className="w-8 h-8" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* SUMMARY TABLE WITH NEW COLUMNS */}
          <div className="flex-1 p-10 overflow-y-auto custom-scrollbar bg-black/20">
            <div className="mb-8 flex items-center justify-between">
              <h4 className="text-xs font-black text-white/40 uppercase tracking-[0.4em]">Administrative Level 2 Summary</h4>
              <button 
                onClick={() => setSortConfig({ key: 'eff', direction: sortConfig.direction === 'desc' ? 'asc' : 'desc' })}
                className="text-[9px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2 hover:text-white transition-colors"
              >
                Sort By Effectiveness {sortConfig.direction === 'desc' ? '↓' : '↑'}
              </button>
            </div>

            <div className="overflow-x-auto rounded-[2rem] border border-white/5 bg-white/[0.02]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-white/5">
                  <tr>
                    <th className="p-6 text-[8px] font-black text-white/30 uppercase tracking-[0.2em]">District</th>
                    <th className="p-6 text-[8px] font-black text-white/30 uppercase tracking-[0.2em]">Population</th>
                    <th className="p-6 text-[8px] font-black text-white/30 uppercase tracking-[0.2em]">Density</th>
                    <th className="p-6 text-[8px] font-black text-white/30 uppercase tracking-[0.2em]">Built-up %</th>
                    <th className="p-6 text-[8px] font-black text-white/30 uppercase tracking-[0.2em]">LST (°C)</th>
                    <th className="p-6 text-[8px] font-black text-white/30 uppercase tracking-[0.2em]">UHI Score</th>
                    <th className="p-6 text-[8px] font-black text-white/30 uppercase tracking-[0.2em]">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedReports.map((report) => (
                    <tr 
                      key={report.district.id}
                      className={`border-b border-white/5 hover:bg-white/[0.04] transition-colors group cursor-pointer ${selectedDistrict?.id === report.district.id ? 'bg-blue-600/5' : ''}`}
                      onClick={() => setSelectedDistrict(report.district)}
                    >
                      <td className="p-6">
                        <p className="text-xs font-bold text-white uppercase tracking-tight">{report.district.name}</p>
                        <p className="text-[9px] text-blue-500/50 font-black uppercase mt-1">Best: {report.bestStrategy.name}</p>
                      </td>
                      <td className="p-6 text-xs text-slate-400 font-bold tabular-nums">
                        {(report.district.metrics.population * 1000000).toLocaleString()}
                      </td>
                      <td className="p-6 text-xs text-slate-400 font-bold tabular-nums">
                        {report.district.metrics.popDensity}/km²
                      </td>
                      <td className="p-6 text-xs text-slate-400 font-bold tabular-nums">
                        {report.district.metrics.builtUpPercentage.toFixed(1)}%
                      </td>
                      <td className="p-6">
                        <span className={`text-xs font-black tabular-nums ${report.district.temp > 38 ? 'text-red-500' : report.district.temp > 35 ? 'text-orange-500' : 'text-emerald-500'}`}>
                          {report.district.temp.toFixed(1)}°C
                        </span>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                           <div className="h-1 w-12 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500" style={{ width: `${report.district.metrics.riskScore}%` }} />
                           </div>
                           <span className="text-xs font-black text-white tabular-nums">{report.district.metrics.riskScore}</span>
                        </div>
                      </td>
                      <td className="p-6">
                        <button className="p-3 bg-white/5 rounded-xl border border-white/5 text-white/40 group-hover:text-blue-400 group-hover:border-blue-500/30 transition-all">
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="w-[420px] border-l border-white/5 bg-black/40 p-10 overflow-y-auto custom-scrollbar">
            {selectedDistrict ? (
              <div className="space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
                <header>
                  <div className="flex items-center gap-3 mb-2">
                    <MapPinIcon className="w-4 h-4 text-blue-500" />
                    <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{stateId} / District Node</p>
                  </div>
                  <h4 className="text-3xl font-black text-white uppercase tracking-tighter">{selectedDistrict.name}</h4>
                </header>

                <div className="grid grid-cols-2 gap-4">
                  <MiniMetric Icon={Users} label="Density" value={`${selectedDistrict.metrics.popDensity}/km²`} />
                  <MiniMetric Icon={Building2} label="Built-up Area" value={`${selectedDistrict.metrics.builtUpPercentage.toFixed(1)}%`} />
                  <MiniMetric Icon={ShieldCheck} label="Veg. NDVI" value={selectedDistrict.metrics.avgNdvi.toFixed(2)} />
                  <MiniMetric Icon={Activity} label="Risk Profile" value={selectedDistrict.metrics.riskScore} />
                  <MiniMetric Icon={TrendingDown} label="Free Land" value={`${(100 - selectedDistrict.metrics.builtUpPercentage).toFixed(1)}%`} />
                  <MiniMetric Icon={Thermometer} label="Elevation" value={`${selectedDistrict.metrics.avgElevation}m`} />
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    <h5 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Precision Mitigation Scoring</h5>
                  </div>
                  
                  <div className="space-y-3">
                    {evaluateMitigation(selectedDistrict.metrics, selectedDistrict.temp, mitigation).map(s => (
                      <div key={s.name} className="p-4 bg-white/5 border border-white/5 rounded-2xl group hover:border-emerald-500/30 transition-all">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-bold text-white">{s.name}</span>
                          <span className="text-[10px] font-black text-emerald-500">-{s.tempReduction}°C</span>
                        </div>
                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${s.effectiveness}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 bg-blue-600/5 border border-blue-500/20 rounded-[2rem]">
                  <h6 className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Info className="w-3 h-3" /> Synthesis Rationale
                  </h6>
                  <p className="text-[11px] text-slate-400 leading-relaxed italic">
                    Recommended Strategy: {evaluateMitigation(selectedDistrict.metrics, selectedDistrict.temp, mitigation)[0].name}. 
                    Reason: {selectedDistrict.name} shows {selectedDistrict.metrics.builtUpPercentage.toFixed(1)}% built-up density with approx {Math.round(100 - selectedDistrict.metrics.builtUpPercentage)}% free land. Given NDVI of {selectedDistrict.metrics.avgNdvi.toFixed(2)}, {getUrbanTypology(selectedDistrict.metrics).toLowerCase()} adaptations are prioritized.
                  </p>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-10 opacity-20">
                <BarChart3 className="w-16 h-16 mb-6" />
                <p className="text-xs font-black uppercase tracking-[0.4em]">Select a District to View Precision Analytics</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MapPinIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
);

const MiniMetric = ({ Icon, label, value }: { Icon: LucideIcon; label: string; value: string | number }) => (
  <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
    <div className="flex items-center gap-2 mb-1">
      <Icon className="w-3 h-3 text-white/30" />
      <p className="text-[8px] font-black text-white/30 uppercase tracking-widest">{label}</p>
    </div>
    <p className="text-sm font-black text-white">{value}</p>
  </div>
);

export default RuralDataModule;
