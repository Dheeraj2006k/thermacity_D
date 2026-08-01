
import React, { useEffect, useState } from 'react';
import { Search, Activity, Cloud, X, ChevronRight, Leaf, ShieldAlert, Wind, Droplets, Thermometer } from 'lucide-react';
import { mockCountries, getStatesForCountry, getStateData, getCountryData, normalizeCountryId } from '../../services/data';
import { fetchLiveWeatherCached, resolveLocationCoordinate, LiveWeatherResult, LocationCoordinate } from '../../services/liveWeather';
import { MitigationFactors } from '../../types';

interface ControlPanelProps {
  activePanel: 'search' | 'uhi' | 'weather' | 'mitigation' | null;
  onToggle: (panel: 'search' | 'uhi' | 'weather' | 'mitigation') => void;
  selectedCountryId: string;
  selectedStateId: string | null;
  onStateSelect: (id: string | null) => void;
  mitigation: MitigationFactors;
  onMitigationChange: (factors: MitigationFactors) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  activePanel, 
  onToggle, 
  selectedCountryId, 
  selectedStateId, 
  onStateSelect,
  mitigation,
  onMitigationChange
}) => {
  const canonicalCountryId = normalizeCountryId(selectedCountryId);
  const country = mockCountries.find(c => c.id === canonicalCountryId) || getCountryData(canonicalCountryId, selectedCountryId);
  const states = getStatesForCountry(canonicalCountryId);
  const [stateSearch, setStateSearch] = useState('');
  const [liveWeather, setLiveWeather] = useState<LiveWeatherResult | null>(null);
  const [liveLocation, setLiveLocation] = useState<LocationCoordinate | null>(null);
  const [weatherStatus, setWeatherStatus] = useState<'idle' | 'loading' | 'live' | 'fallback'>('idle');
  
  const filteredStates = states.filter(s => s.name.toLowerCase().includes(stateSearch.toLowerCase()));
  const currentData = selectedStateId ? getStateData(selectedStateId, canonicalCountryId) : country;
  const displayWeather = liveWeather?.weather || currentData?.weather;
  const liveTemperature = liveWeather?.temperature;
  const modeledTemperature = currentData?.temp;
  const displayTemp = liveTemperature ?? modeledTemperature;

  useEffect(() => {
    let isActive = true;
    setWeatherStatus('loading');
    setLiveWeather(null);
    setLiveLocation(null);

    resolveLocationCoordinate(selectedStateId || canonicalCountryId, { state: selectedStateId, countryId: canonicalCountryId })
      .then(async (location) => {
        if (!isActive) return;
        if (!location) {
          setWeatherStatus('fallback');
          return;
        }
        setLiveLocation(location);
        const result = await fetchLiveWeatherCached(location);
        if (!isActive) return;
        setLiveWeather(result);
        setWeatherStatus('live');
      })
      .catch(() => {
        if (!isActive) return;
        setLiveWeather(null);
        setWeatherStatus('fallback');
      });

    return () => {
      isActive = false;
    };
  }, [canonicalCountryId, selectedStateId]);

  return (
    <div className="absolute top-6 right-6 bottom-6 flex gap-4 pointer-events-none z-30">
      <div className={`h-full pointer-events-auto transition-all duration-700 cubic-bezier(0.23, 1, 0.32, 1) transform ${activePanel ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0 pointer-events-none'}`}>
        <div className="w-80 h-full glass-card-scientific border border-blue-500/30 rounded-[3rem] overflow-hidden flex flex-col shadow-2xl backdrop-blur-3xl">
          <div className="p-8 pb-5 border-b border-blue-500/10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-600/10 rounded-2xl text-blue-500 border border-blue-500/20">
                {activePanel === 'search' && <Search className="w-5 h-5" />}
                {activePanel === 'uhi' && <Activity className="w-5 h-5" />}
                {activePanel === 'weather' && <Cloud className="w-5 h-5" />}
                {activePanel === 'mitigation' && <Leaf className="w-5 h-5" />}
              </div>
              <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em] leading-none">
                {activePanel === 'search' && "Admin Search"}
                {activePanel === 'uhi' && "Live Heat + Modeled UHI"}
                {activePanel === 'weather' && "Live Weather"}
                {activePanel === 'mitigation' && "Policy Simulator"}
              </h3>
            </div>
            <button onClick={() => onToggle(activePanel!)} className="p-2 hover:bg-white/10 rounded-full text-blue-400 transition-colors"><X className="w-5 h-5" /></button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 scrollbar-hide">
            {activePanel === 'search' && (
              <div className="space-y-6">
                <input 
                  type="text" 
                  className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold placeholder-blue-400/40 text-white focus:ring-1 focus:ring-blue-500 transition-all" 
                  placeholder="Filter boundaries..." 
                  value={stateSearch}
                  onChange={(e) => setStateSearch(e.target.value)}
                />
                <div className="space-y-2">
                  {filteredStates.map(s => (
                    <button key={s.id} onClick={() => onStateSelect(s.name)} className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center justify-between group ${selectedStateId === s.name ? 'bg-blue-600/40 border-blue-500/50 text-white' : 'bg-white/5 border-white/5 text-slate-400 hover:border-blue-500/30 hover:text-white'}`}>
                      <span className="text-[10px] font-black uppercase tracking-tight">{s.name}</span>
                      <ChevronRight className={`w-4 h-4 transition-transform ${selectedStateId === s.name ? 'translate-x-1' : 'group-hover:translate-x-1'}`} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activePanel === 'mitigation' && (
              <div className="space-y-10">
                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-2">
                      <Leaf className="w-3 h-3 text-emerald-500" /> Urban Canopy
                    </span>
                    <span className="text-xs font-black text-white">{mitigation.treeCover}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-emerald-500"
                    value={mitigation.treeCover}
                    onChange={(e) => onMitigationChange({ ...mitigation, treeCover: parseInt(e.target.value) })}
                  />
                  <p className="text-[9px] text-slate-500 italic">Potential Cooling: -{(mitigation.treeCover / 50).toFixed(1)}°C</p>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-2">
                      <Cloud className="w-3 h-3 text-blue-300" /> Albedo Strategy
                    </span>
                    <span className="text-xs font-black text-white">{mitigation.coolRoofs}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-blue-400"
                    value={mitigation.coolRoofs}
                    onChange={(e) => onMitigationChange({ ...mitigation, coolRoofs: parseInt(e.target.value) })}
                  />
                  <p className="text-[9px] text-slate-500 italic">Potential Cooling: -{(mitigation.coolRoofs / 100).toFixed(1)}°C</p>
                </div>

                <div className="p-6 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                   <div className="flex items-center gap-2 mb-3">
                      <ShieldAlert className="w-4 h-4 text-orange-400" />
                      <span className="text-[9px] font-black text-white uppercase tracking-widest">Efficiency Prediction</span>
                   </div>
                   <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                     Policy simulation indicates a possible reduction of <span className="text-emerald-400">{(mitigation.treeCover/50 + mitigation.coolRoofs/100).toFixed(1)}°C</span>.
                   </p>
                </div>
              </div>
            )}

            {activePanel === 'uhi' && (
              <div className="space-y-8">
                {liveWeather && (
                  <div className="p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-[2rem]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">Live Heat Risk</span>
                      <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Open-Meteo</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-5xl font-black text-white leading-none">{liveWeather.heatRisk.score}<span className="text-xl text-white/30">/10</span></p>
                        <p className="mt-2 text-[10px] font-black uppercase tracking-widest text-emerald-400">{liveWeather.heatRisk.label}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-black uppercase tracking-widest text-white/30">Feels Like</p>
                        <p className="text-xl font-black text-white">{liveWeather.weather.feelsLike}°C</p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="p-6 bg-blue-900/10 rounded-[2.5rem] border border-blue-500/20 text-center">
                  <p className="text-[10px] text-blue-400 uppercase font-black tracking-widest mb-2">Modeled LST Drift (ΔT)</p>
                  <p className={`text-6xl font-black font-montserrat tracking-tighter transition-colors ${currentData?.uhiDelta && currentData.uhiDelta > 6 ? 'text-red-500' : 'text-blue-500'}`}>
                    +{currentData?.uhiDelta || '--'}°C
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-white/5 rounded-3xl border border-white/5 text-center">
                    <p className="text-[9px] text-slate-500 uppercase font-black mb-1">Modeled Core</p>
                    <p className="text-xl font-black text-white">{currentData?.temp.toFixed(1) || '--'}°C</p>
                  </div>
                  <div className="p-5 bg-white/5 rounded-3xl border border-white/5 text-center">
                    <p className="text-[9px] text-slate-500 uppercase font-black mb-1">Modeled Base</p>
                    <p className="text-xl font-black text-blue-300">{(currentData?.temp || 0) - (currentData?.uhiDelta || 0)}°C</p>
                  </div>
                </div>
              </div>
            )}

            {activePanel === 'weather' && (
              <div className="space-y-8">
                <div className="p-8 bg-blue-600/5 border border-blue-500/10 rounded-[2.5rem] flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-4">
                    <Cloud className="w-8 h-8 text-blue-400" />
                  </div>
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em] mb-2">Climate Condition</p>
                  <h4 className="text-2xl font-black text-white uppercase tracking-tight mb-1">{displayWeather?.condition || 'N/A'}</h4>
                  <p className="text-[9px] font-black uppercase tracking-[0.35em] text-cyan-300/80">
                    {liveWeather ? liveWeather.source : 'Modeled fallback'}
                  </p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                    {weatherStatus === 'loading' && 'Fetching Open-Meteo...'}
                    {weatherStatus === 'live' && `Open-Meteo live: ${liveLocation?.name || 'Selected Area'}`}
                    {weatherStatus === 'fallback' && 'Live source unavailable - modeled fallback'}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5 group hover:border-blue-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-orange-500/10 rounded-xl text-orange-500">
                        <Thermometer className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Temperature</span>
                        <span className="block text-[8px] font-black text-white/25 uppercase tracking-widest">Modeled reference below</span>
                      </div>
                    </div>
                    <span className="text-lg font-black text-white">{displayTemp?.toFixed(1)}°C</span>
                  </div>

                  <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-500/10 rounded-xl text-blue-300">
                        <Activity className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Modeled Temp</span>
                    </div>
                    <span className="text-lg font-black text-blue-300">{modeledTemperature?.toFixed(1)}°C</span>
                  </div>

                  <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5 group hover:border-blue-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                        <Droplets className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rel. Humidity</span>
                    </div>
                    <span className="text-lg font-black text-white">{displayWeather?.humidity}%</span>
                  </div>

                  <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5 group hover:border-blue-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                        <Wind className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Wind Velocity</span>
                    </div>
                    <span className="text-lg font-black text-white">{displayWeather?.windSpeed} km/h</span>
                  </div>
                </div>

                <div className="p-6 bg-slate-900/40 rounded-3xl border border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[9px] font-black text-slate-500 uppercase">Effective Index</span>
                    <span className="text-[9px] font-black text-blue-400 uppercase">Feels like {displayWeather?.feelsLike}°C</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-1000" 
                      style={{ width: `${Math.min(100, (displayTemp || 0) * 2)}%` }}
                    />
                  </div>
                  <p className="mt-4 text-[8px] font-black uppercase tracking-widest text-white/20">
                    {liveWeather?.observedAt ? `Observed: ${liveWeather.observedAt}` : 'Source: modeled fallback'}
                  </p>
                </div>

                {liveWeather?.airQuality && (
                  <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-3xl">
                    <div className="flex justify-between items-center mb-5">
                      <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Live Air Quality</span>
                      <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Open-Meteo CAMS</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <MiniWeatherMetric label="US AQI" value={liveWeather.airQuality.usAqi} />
                      <MiniWeatherMetric label="PM2.5" value={`${liveWeather.airQuality.pm25} µg/m³`} />
                      <MiniWeatherMetric label="PM10" value={`${liveWeather.airQuality.pm10} µg/m³`} />
                      <MiniWeatherMetric label="UV Index" value={liveWeather.airQuality.uvIndex} />
                    </div>
                    <p className="mt-4 text-[8px] font-black uppercase tracking-widest text-white/20">
                      Observed: {liveWeather.airQuality.observedAt}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="p-6 bg-slate-950/60 border-t border-white/5 text-center">
            <p className="text-[8px] text-blue-500/40 font-black uppercase tracking-[0.4em]">ThermaCity AI Sentinel Node</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 pointer-events-auto">
        <button onClick={() => onToggle('search')} className={`p-5 rounded-[1.5rem] border flex items-center justify-center relative transition-all duration-300 ${activePanel === 'search' ? 'bg-blue-600 border-blue-400 text-white shadow-2xl shadow-blue-500/40' : 'glass-card-scientific border-white/10 text-blue-400 hover:border-blue-500/50'}`} title="Boundary Search"><Search className="w-6 h-6" /></button>
        <button onClick={() => onToggle('uhi')} className={`p-5 rounded-[1.5rem] border flex items-center justify-center relative transition-all duration-300 ${activePanel === 'uhi' ? 'bg-blue-600 border-blue-400 text-white shadow-2xl shadow-blue-500/40' : 'glass-card-scientific border-white/10 text-blue-400 hover:border-blue-500/50'}`} title="Heat Metrics"><Activity className="w-6 h-6" /></button>
        <button onClick={() => onToggle('mitigation')} className={`p-5 rounded-[1.5rem] border flex items-center justify-center relative transition-all duration-300 ${activePanel === 'mitigation' ? 'bg-emerald-600 border-emerald-400 text-white shadow-2xl shadow-emerald-500/40' : 'glass-card-scientific border-white/10 text-emerald-400 hover:border-emerald-500/50'}`} title="Policy Mitigation"><Leaf className="w-6 h-6" /></button>
        <button onClick={() => onToggle('weather')} className={`p-5 rounded-[1.5rem] border flex items-center justify-center relative transition-all duration-300 ${activePanel === 'weather' ? 'bg-blue-600 border-blue-400 text-white shadow-2xl shadow-blue-500/40' : 'glass-card-scientific border-white/10 text-blue-400 hover:border-blue-500/50'}`} title="Weather Feed"><Cloud className="w-6 h-6" /></button>
      </div>
    </div>
  );
};

const MiniWeatherMetric = ({ label, value }: { label: string; value: string | number }) => (
  <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
    <p className="text-[8px] font-black text-white/30 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-sm font-black text-white">{value}</p>
  </div>
);

export default ControlPanel;
