
import React from 'react';
import { MapPin, Navigation, Thermometer, Activity, Building2, Users, Leaf } from 'lucide-react';

interface MapTooltipProps {
  data: any;
  pos: [number, number];
}

const MapTooltip: React.FC<MapTooltipProps> = ({ data, pos }) => {
  if (!data) return null;
  const liveClimate = data.liveClimate;
  const liveTemp = Number(liveClimate?.temperature ?? liveClimate?.weather?.feelsLike ?? liveClimate?.heatRisk?.apparentTemperature);
  const colorBucket = Number.isFinite(liveTemp)
    ? liveTemp <= -10
      ? '≤ -10°C'
      : liveTemp < 0
        ? '-10 to 0°C'
        : liveTemp < 10
          ? '0 to 10°C'
          : liveTemp < 20
            ? '10 to 20°C'
            : liveTemp < 25
              ? '20 to 25°C'
              : liveTemp < 30
                ? '25 to 30°C'
                : liveTemp < 35
                  ? '30 to 35°C'
                  : liveTemp < 40
                    ? '35 to 40°C'
                    : liveTemp < 45
                      ? '40 to 45°C'
                      : liveTemp < 50
                        ? '45 to 50°C'
                        : '≥ 50°C'
    : 'No live temp';

  return (
    <div 
      className="fixed z-[100] w-80 bg-slate-950/90 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-7 shadow-[0_0_50px_rgba(0,0,0,0.5)] pointer-events-none animate-in fade-in zoom-in-95 duration-200"
      style={{ 
        left: pos[0] + 25, 
        top: pos[1] - 50 
      }}
    >
      <div className="flex items-center justify-between mb-5 pb-5 border-b border-white/10">
        <div>
           <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest mb-1">{data.level || 'Node Identifier'}</p>
           <h4 className="text-xl font-black text-white uppercase tracking-tight leading-none">{data.name}</h4>
           {liveClimate && (
             <p className="mt-2 text-[8px] font-black text-emerald-400 uppercase tracking-widest">Open-Meteo Live Layer</p>
           )}
        </div>
        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5">
           <MapPin className="w-6 h-6 text-blue-500" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-6 gap-x-4">
        {liveClimate && (
          <>
            <div>
              <p className="text-[8px] font-black text-white/20 uppercase mb-1.5 tracking-widest">Live Temp</p>
              <div className="flex items-center gap-2">
                <Thermometer className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-sm font-black text-white">{liveClimate.temperature?.toFixed(1)}°C</span>
              </div>
            </div>
            <div>
              <p className="text-[8px] font-black text-white/20 uppercase mb-1.5 tracking-widest">Color Bucket</p>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: data.color || 'transparent' }} />
                <span className="text-[10px] font-black text-white">{colorBucket}</span>
              </div>
            </div>
            <div>
              <p className="text-[8px] font-black text-white/20 uppercase mb-1.5 tracking-widest">Live Heat Risk</p>
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-red-500" />
                <span className="text-sm font-black text-white">{liveClimate.heatRisk.score}/10</span>
              </div>
            </div>
          </>
        )}
        <div>
           <p className="text-[8px] font-black text-white/20 uppercase mb-1.5 tracking-widest">Modeled LST</p>
           <div className="flex items-center gap-2">
             <Thermometer className="w-3.5 h-3.5 text-orange-500" />
             <span className="text-sm font-black text-white">{data.temp?.toFixed(1)}°C</span>
           </div>
        </div>
        <div>
           <p className="text-[8px] font-black text-white/20 uppercase mb-1.5 tracking-widest">Modeled UHI</p>
           <div className="flex items-center gap-2">
             <Activity className="w-3.5 h-3.5 text-red-500" />
             <span className="text-sm font-black text-white">+{data.uhiDelta}°C</span>
           </div>
        </div>
        <div>
           <p className="text-[8px] font-black text-white/20 uppercase mb-1.5 tracking-widest">Built Density</p>
           <div className="flex items-center gap-2">
             <Building2 className="w-3.5 h-3.5 text-blue-400" />
             <span className="text-sm font-black text-white">{data.metrics?.builtUpPercentage}%</span>
           </div>
        </div>
        <div>
           <p className="text-[8px] font-black text-white/20 uppercase mb-1.5 tracking-widest">Pop Density</p>
           <div className="flex items-center gap-2">
             <Users className="w-3.5 h-3.5 text-indigo-400" />
             <span className="text-sm font-black text-white">{data.metrics?.popDensity} <span className="text-[8px] opacity-40">/km²</span></span>
           </div>
        </div>
        <div className="col-span-2">
           <p className="text-[8px] font-black text-white/20 uppercase mb-1.5 tracking-widest">Modeled NDVI</p>
           <div className="flex items-center gap-3">
             <div className="h-1.5 flex-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${(data.metrics?.avgNdvi || 0) * 100}%` }} />
             </div>
             <span className="text-[10px] font-black text-emerald-500">{(data.metrics?.avgNdvi || 0).toFixed(2)}</span>
           </div>
        </div>
        {liveClimate?.airQuality && (
          <div className="col-span-2 grid grid-cols-3 gap-3">
            <div className="p-3 bg-white/5 rounded-xl">
              <p className="text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">AQI</p>
              <p className="text-xs font-black text-white">{liveClimate.airQuality.usAqi}</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl">
              <p className="text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">PM2.5</p>
              <p className="text-xs font-black text-white">{liveClimate.airQuality.pm25}</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl">
              <p className="text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">UV</p>
              <p className="text-xs font-black text-white">{liveClimate.airQuality.uvIndex}</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between">
         {liveClimate && (
           <div className="text-[8px] font-black text-cyan-400 uppercase tracking-widest leading-tight">
             <div>{liveClimate.source}</div>
             <div>{liveClimate.observedAt}</div>
           </div>
         )}
         <div className="flex items-center gap-2 text-[8px] font-black text-white/40 uppercase tracking-widest">
            <Navigation className="w-3 h-3" />
            {liveClimate ? 'Live Weather + Modeled Indicators' : 'Static GIS + Modeled Indicators'}
         </div>
         <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${data.metrics?.riskScore > 65 ? 'bg-red-500/20 text-red-500 border border-red-500/20' : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/20'}`}>
           Score: {data.metrics?.riskScore}
         </span>
      </div>
    </div>
  );
};

export default MapTooltip;
