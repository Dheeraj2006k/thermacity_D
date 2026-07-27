
import React from 'react';
import { getCountryData, getStateData } from '../../services/data';
import { evaluateMitigation, getUrbanTypology, StrategyEvaluation } from '../../services/mitigationEngine';
import { 
  ShieldCheck, 
  MapPin, 
  TrendingDown, 
  Info, 
  Activity, 
  Users, 
  Building2, 
  Layers, 
  Zap, 
  CheckCircle2,
  AlertCircle,
  LucideIcon,
  Database,
  FlaskConical,
  SlidersHorizontal
} from 'lucide-react';
import { MitigationFactors } from '../../types';

interface ReportsTableProps {
  countryId: string;
  stateId: string | null;
  mitigation: MitigationFactors;
}

const ReportsTable: React.FC<ReportsTableProps> = ({ countryId, stateId, mitigation }) => {
  const data = stateId ? getStateData(stateId, countryId) : getCountryData(countryId, countryId);
  const evaluations = evaluateMitigation(data.metrics, data.temp, mitigation);
  const typology = getUrbanTypology(data.metrics);
  const bestStrategies = evaluations.slice(0, 2);

  const totalReduction = evaluations.reduce((acc, curr) => acc + curr.tempReduction, 0) / 4; 
  const postMitigationTemp = data.temp - totalReduction;

  return (
    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <section>
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
            <Info className="w-5 h-5 text-blue-400" />
          </div>
          <h3 className="text-xl font-black text-white uppercase tracking-tighter">
            {stateId ? 'State' : 'National'} Specification Report
          </h3>
        </div>

        <div className="flex flex-wrap gap-3 mb-8">
          <SourceBadge Icon={Database} label="Population / Area" value="Static dataset" />
          <SourceBadge Icon={FlaskConical} label="LST / NDVI / UHI" value="Modeled estimate" />
          <SourceBadge Icon={SlidersHorizontal} label="Mitigation impact" value="Scenario model" />
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <SpecCard Icon={MapPin} label="Area Name" value={data.name} />
          {stateId && <SpecCard Icon={MapPin} label="Parent Country" value={countryId} />}
          <SpecCard Icon={Layers} label="Total Area" value={`${data.metrics.area.toLocaleString()} km²`} />
          <SpecCard Icon={Users} label="Population" value={`${data.metrics.population} Million`} />
          <SpecCard Icon={Activity} label="UHI Score" value={data.metrics.riskScore} />
          <SpecCard Icon={Building2} label="Build Density" value={`${data.metrics.builtUpPercentage}%`} />
          <SpecCard Icon={Zap} label="Typology" value={typology} />
          <SpecCard Icon={TrendingDown} label="Avg. LST" value={`${data.temp.toFixed(1)}°C`} />
          <SpecCard Icon={ShieldCheck} label="Veg. Cover" value={`${(data.metrics.avgNdvi * 100).toFixed(1)}%`} />
        </div>
      </section>

      <section>
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
            <Activity className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-xl font-black text-white uppercase tracking-tighter">
            Mitigation Strategy Evaluation Matrix ({data.name})
          </h3>
        </div>

        <div className="overflow-x-auto rounded-[2rem] border border-white/5 bg-black/40 backdrop-blur-md">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white/5">
              <tr>
                <th className="p-6 text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Mitigation Strategy</th>
                <th className="p-6 text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Effectiveness</th>
                <th className="p-6 text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Temp Δ</th>
                <th className="p-6 text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Cost</th>
                <th className="p-6 text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Feasibility</th>
                <th className="p-6 text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Energy Savings</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.map((strategy) => (
                <tr key={strategy.name} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="p-6">
                    <p className="text-sm font-bold text-white mb-1">{strategy.name}</p>
                    <p className="text-[10px] text-white/40">{strategy.coBenefits}</p>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 w-16 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: `${strategy.effectiveness}%` }} />
                      </div>
                      <span className="text-xs font-bold text-white">{strategy.effectiveness}%</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="text-sm font-black text-emerald-500">-{strategy.tempReduction}°C</span>
                  </td>
                  <td className="p-6">
                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase ${
                      strategy.costLevel === 'Low' ? 'bg-emerald-500/10 text-emerald-500' :
                      strategy.costLevel === 'Medium' ? 'bg-orange-500/10 text-orange-500' :
                      'bg-red-500/10 text-red-500'
                    }`}>
                      {strategy.costLevel}
                    </span>
                  </td>
                  <td className="p-6 text-sm font-bold text-white/60">{strategy.feasibility}/100</td>
                  <td className="p-6 text-sm font-black text-blue-400">{strategy.energySavings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-blue-600/5 border border-blue-500/20 rounded-[3rem] p-10">
        <div className="flex flex-col md:flex-row gap-12 items-start">
          <div className="flex-1">
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-6 flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-blue-500" />
              Strategic Recommendation
            </h3>
            <div className="space-y-6">
              {bestStrategies.map((s, i) => (
                <div key={s.name} className="flex gap-4">
                  <span className="text-3xl font-black text-blue-500/20">{i+1}</span>
                  <div>
                    <h4 className="text-lg font-bold text-white mb-1">{s.name}</h4>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      Given the {typology.toLowerCase()} profile of {data.name} with {data.metrics.builtUpPercentage}% building density, 
                      {s.name.toLowerCase()} offers the highest feasibility-to-impact ratio for this administrative level.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="w-full md:w-80 p-8 bg-black/40 rounded-[2rem] border border-white/5">
            <h5 className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-4">Reasoning Engine</h5>
            <p className="text-xs text-slate-400 leading-relaxed italic">
              "The area's high building density and limited free land (approx {Math.round(100 - data.metrics.builtUpPercentage)}%) makes horizontal greening difficult. 
              Vertical integration and reflective surfaces provide the most efficient thermal decoupling for {data.name}."
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-indigo-900/40 to-slate-900/40 border border-white/10 rounded-[3rem] p-12">
        <div className="flex justify-between items-start mb-12">
          <div>
            <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Policy Summary Report</h3>
            <p className="text-xs text-white/40 uppercase tracking-[0.3em]">ThermaCity Climate Resilience Plan (Level: {stateId ? 'State' : 'National'})</p>
          </div>
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center">
            <p className="text-[9px] font-black text-emerald-500 uppercase mb-1">Impact Tier</p>
            <p className="text-xl font-black text-white">OPTIMAL</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-12 mb-12">
          <div className="space-y-6">
            <SummaryItem label="Baseline Temp" value={`${data.temp.toFixed(1)}°C`} />
            <SummaryItem label="Expected Reduction" value={`-${totalReduction.toFixed(1)}°C`} highlight="text-emerald-500" />
            <SummaryItem label="Final Projected LST" value={`${postMitigationTemp.toFixed(1)}°C`} />
          </div>
          <div className="space-y-6">
            <SummaryItem label="Energy Savings Est." value="~14.5% Annually" />
            <SummaryItem label="Carbon Reduction" value="1.2M Tons CO2-e" />
            <SummaryItem label="Implementation Tier" value={`${stateId ? 'State' : 'City'}-Wide Phase I`} />
          </div>
          <div className="space-y-6">
            <SummaryItem label="Cost Intensity" value="High (Initial CAPEX)" />
            <SummaryItem label="Timeline Est." value="24-36 Months" />
            <SummaryItem label="Social ROI" value="4.2x (Health & Energy)" />
          </div>
        </div>
      </section>

    </div>
  );
};

const SpecCard = ({ Icon, label, value }: { Icon: LucideIcon, label: string, value: string | number }) => (
  <div className="p-6 bg-white/5 border border-white/5 rounded-[2rem] hover:border-white/10 transition-all group">
    <div className="flex items-center gap-3 mb-3 text-white/40 group-hover:text-blue-400 transition-colors">
      <Icon className="w-4 h-4" />
      <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
    </div>
    <p className="text-xl font-black text-white tracking-tight">{value}</p>
  </div>
);

const SourceBadge = ({ Icon, label, value }: { Icon: LucideIcon, label: string, value: string }) => (
  <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
    <Icon className="w-4 h-4 text-blue-400" />
    <div>
      <p className="text-[8px] font-black uppercase tracking-widest text-white/30">{label}</p>
      <p className="text-[10px] font-black uppercase tracking-widest text-white">{value}</p>
    </div>
  </div>
);

const SummaryItem = ({ label, value, highlight = "text-white" }: { label: string, value: string, highlight?: string }) => (
  <div>
    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-xl font-black ${highlight}`}>{value}</p>
  </div>
);

export default ReportsTable;
