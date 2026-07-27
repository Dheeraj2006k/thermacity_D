
import React, { useState, useMemo, useEffect } from 'react';
import { Search, Thermometer, Droplets, Wind, Activity, MapPin, AlertCircle, CloudRain, ShieldCheck, Database, Info } from 'lucide-react';
import { getDisasterRanking } from '../../services/data';

interface RiskAreasSectionProps {
  onNavigate: (id: string) => void;
}

const RiskAreasSection: React.FC<RiskAreasSectionProps> = ({ onNavigate }) => {
  const [disasterType, setDisasterType] = useState('heatwave');
  const [searchQuery, setSearchQuery] = useState('');

  const disasters = [
    { id: 'heatwave', name: 'Heatwave', icon: <Thermometer className="w-5 h-5" />, color: 'orange' },
    { id: 'heavyrain', name: 'Heavy Rain', icon: <CloudRain className="w-5 h-5" />, color: 'blue' },
    { id: 'flood', name: 'Flood', icon: <Droplets className="w-5 h-5" />, color: 'cyan' },
    { id: 'wind', name: 'Strong Winds', icon: <Wind className="w-5 h-5" />, color: 'indigo' },
    { id: 'drought', name: 'Drought', icon: <Activity className="w-5 h-5" />, color: 'red' }
  ];

  // Logic to dynamically handle typing in the top center search bar
  useEffect(() => {
    if (searchQuery.length < 2) return;
    const matchingDisaster = disasters.find(d => 
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      d.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (matchingDisaster) {
      setDisasterType(matchingDisaster.id);
    }
  }, [searchQuery]);

  const ranking = useMemo(() => getDisasterRanking(disasterType), [disasterType]);
  
  const getRiskColor = (v: string) => {
    switch(v) {
      case 'Severe': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'High': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'Moderate': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      default: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  const currentDisaster = disasters.find(d => d.id === disasterType) || disasters[0];

  return (
    <div className="min-h-screen bg-[#040811] p-12 md:p-24 animate-in fade-in duration-700 relative overflow-x-hidden">
      {/* BACKGROUND AMBIANCE */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* HEADER & CENTERED DISASTER SEARCH */}
        <div className="flex flex-col items-center mb-24">
          <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-[0.3em] text-white/30 mb-8">
            <AlertCircle className="w-4 h-4 text-blue-400" />
            Active Risk Assessment Model
          </div>
          
          <h2 className="text-5xl md:text-7xl font-black font-montserrat text-white mb-12 tracking-tighter text-center">
            Global Risk <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-indigo-600">Ranking</span>
          </h2>

          <div className="relative w-full max-w-3xl group">
            <div className="absolute inset-y-0 left-10 flex items-center pointer-events-none z-20">
              <Search className="w-7 h-7 text-white/10 group-focus-within:text-blue-500 transition-colors" />
            </div>
            <input 
              className="w-full bg-slate-950/40 backdrop-blur-3xl border border-white/5 rounded-[3rem] py-10 pl-24 pr-12 text-2xl font-bold text-white placeholder-white/5 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-2xl relative z-10"
              placeholder="Search Disaster Type (Heatwave, Heavy Rain, Flood, Wind, Drought...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {/* FLOATING INDICATOR */}
            <div className="absolute -bottom-4 right-10 z-20 px-6 py-2 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-xl">
              Model: {currentDisaster.name}
            </div>
          </div>
        </div>

        {/* QUICK TOGGLE BUTTONS */}
        <div className="flex flex-wrap justify-center gap-3 mb-20">
          {disasters.map(d => (
            <button 
              key={d.id}
              onClick={() => {
                setDisasterType(d.id);
                setSearchQuery('');
              }}
              className={`px-8 py-5 rounded-3xl border transition-all flex items-center gap-4 font-black uppercase tracking-widest text-[9px] ${disasterType === d.id ? 'bg-white border-white text-black shadow-2xl scale-105' : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:border-white/30 hover:bg-white/10'}`}
            >
              <div className={disasterType === d.id ? 'text-blue-600' : 'text-inherit'}>{d.icon}</div>
              {d.name}
            </button>
          ))}
        </div>

        {/* RISK INVENTORY LIST */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-10 text-[10px] font-black uppercase tracking-[0.4em] text-white/20 mb-8">
            <span>Ranked Proximity Index</span>
            <div className="flex items-center gap-6">
              <span>Risk Metric</span>
              <span>Vector Navigation</span>
            </div>
          </div>

          {ranking.map((rank, idx) => (
            <div 
              key={`${rank.countryId}-${disasterType}`}
              className="group relative animate-in fade-in slide-in-from-bottom-4 duration-500"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-[3rem] pointer-events-none" />
              <div className="p-10 bg-white/[0.03] border border-white/5 rounded-[3rem] flex flex-col lg:flex-row items-center justify-between transition-all duration-300 group-hover:border-white/20 group-hover:bg-white/[0.06] group-hover:translate-x-1">
                
                <div className="flex items-center gap-12 flex-1 w-full">
                  <span className="text-6xl font-black text-white/5 group-hover:text-blue-500/10 transition-colors tabular-nums">{idx + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-5 mb-4">
                      <h4 className="text-4xl font-black text-white tracking-tighter uppercase">{rank.countryName}</h4>
                      <span className={`px-4 py-1.5 border rounded-full text-[9px] font-black uppercase tracking-widest ${getRiskColor(rank.vulnerability)}`}>
                        {rank.vulnerability} Sensitivity
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rank.factors.map(f => (
                        <span key={f} className="text-[9px] font-black uppercase text-white/30 px-4 py-2 bg-black/40 rounded-xl border border-white/5 group-hover:text-white/60 transition-colors">{f}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-14 mt-10 lg:mt-0 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 border-white/5 pt-10 lg:pt-0">
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-white/20 tracking-widest mb-1">Risk Index</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-6xl font-black text-white tabular-nums tracking-tighter leading-none">{rank.riskScore}</p>
                      <span className="text-lg font-black text-blue-500/40">/100</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => onNavigate(rank.countryId)}
                    className="group/btn relative w-24 h-24 bg-white rounded-[2rem] flex flex-col items-center justify-center transition-all duration-500 hover:bg-blue-600 hover:shadow-[0_20px_60px_-15px_rgba(37,99,235,0.6)] overflow-hidden active:scale-95"
                  >
                    <MapPin className="w-10 h-10 text-black group-hover/btn:text-white transition-all relative z-10 group-hover/btn:scale-110 duration-500 mb-1" />
                    <span className="text-[8px] font-black text-black/40 group-hover/btn:text-white/60 uppercase tracking-widest relative z-10">Map View</span>
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* METADATA FOOTER */}
        <div className="mt-32 pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-10 opacity-30">
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/50 text-center md:text-left">
            Disaster Analytics Engine V5.8.0 · Scientific Parameter Mapping
          </p>
          <div className="flex gap-8">
            <span className="text-[9px] font-bold text-white flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> UN-GIS Registry
            </span>
            <span className="text-[9px] font-bold text-white flex items-center gap-3">
              <Database className="w-4 h-4 text-blue-500" /> Modeled LST/NDVI Inputs
            </span>
            <span className="text-[9px] font-bold text-white flex items-center gap-3">
              <Info className="w-4 h-4 text-white/40" /> Weighted Model LST-GHSL
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskAreasSection;
