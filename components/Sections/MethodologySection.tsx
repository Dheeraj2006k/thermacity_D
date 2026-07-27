import React from 'react';
import { Cloud, Database, FlaskConical, Map, FileText, Box } from 'lucide-react';

const MethodologySection: React.FC = () => {
  const sources = [
    {
      label: 'Live Weather',
      icon: <Cloud className="w-5 h-5" />,
      status: 'Real-time API',
      color: 'text-blue-400',
      description: 'Current temperature, humidity, wind speed, weather condition, and apparent temperature are fetched from Open-Meteo using selected-area coordinates. District names are resolved through Open-Meteo geocoding when coordinates are not already stored.'
    },
    {
      label: 'Administrative Data',
      icon: <Database className="w-5 h-5" />,
      status: 'Static dataset',
      color: 'text-emerald-400',
      description: 'Population, area, density, and elevation values are stored in the project as a fixed administrative dataset for repeatable academic demonstration.'
    },
    {
      label: 'Map Boundaries',
      icon: <Map className="w-5 h-5" />,
      status: 'External GeoJSON',
      color: 'text-indigo-400',
      description: 'Country, state, and district boundaries are loaded as GeoJSON layers. These define shapes only; they do not provide weather or heat measurements.'
    },
    {
      label: 'Thermal Indicators',
      icon: <FlaskConical className="w-5 h-5" />,
      status: 'Live risk + modeled fallback',
      color: 'text-orange-400',
      description: 'Map colors prefer live heat-risk scores derived from Open-Meteo temperature, humidity, apparent temperature, and air quality where coordinates exist. NDVI, LST, and UHI remain deterministic modeled estimates.'
    },
    {
      label: 'Mitigation Reports',
      icon: <FileText className="w-5 h-5" />,
      status: 'Scenario model',
      color: 'text-cyan-400',
      description: 'Strategy ranking and expected cooling are calculated with a rule-based scoring model, useful for comparison but not a field-validated prediction.'
    },
    {
      label: 'Digital Twin',
      icon: <Box className="w-5 h-5" />,
      status: 'Prototype simulation',
      color: 'text-violet-400',
      description: 'The 3D workspace demonstrates interaction and mitigation workflows. It does not perform real photogrammetry on uploaded files yet.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#040811] p-12 md:p-24 animate-in fade-in duration-700">
      <div className="max-w-6xl mx-auto">
        <header className="mb-16">
          <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.5em] mb-5">Academic Data Transparency</p>
          <h2 className="text-4xl md:text-6xl font-black font-montserrat text-white tracking-tighter mb-6">
            Sources & Methodology
          </h2>
          <p className="max-w-3xl text-slate-400 leading-relaxed font-medium">
            ThermaCity combines live weather and air-quality data, static administrative records, and deterministic modeled estimates.
            This page separates measured data from modeled prototype outputs so the project can be demonstrated honestly.
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          {sources.map(source => (
            <article key={source.label} className="p-8 bg-white/5 border border-white/10 rounded-[2rem]">
              <div className="flex items-start justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                  <div className={`p-4 bg-white/5 rounded-2xl border border-white/10 ${source.color}`}>
                    {source.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight">{source.label}</h3>
                    <p className={`text-[10px] font-black uppercase tracking-[0.25em] mt-1 ${source.color}`}>{source.status}</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{source.description}</p>
            </article>
          ))}
        </div>

        <section className="mt-10 p-10 bg-blue-600/5 border border-blue-500/20 rounded-[2.5rem]">
          <h3 className="text-xl font-black text-white uppercase tracking-tight mb-4">Submission Note</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            The prototype should be described as a climate-tech decision support dashboard that uses live weather and air-quality data
            with modeled urban heat indicators. District-level NDVI/LST values are not claimed as satellite-verified
            measurements in this version.
          </p>
        </section>
      </div>
    </div>
  );
};

export default MethodologySection;
