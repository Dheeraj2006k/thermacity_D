
import React from 'react';

const ImpactSection: React.FC = () => {
  return (
    <section id="impact" className="relative flex flex-col md:flex-row items-center gap-16">
      <div className="flex-1 space-y-8">
        <div className="inline-block px-4 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold uppercase tracking-widest">
          Critical Impact
        </div>
        <h2 className="text-4xl md:text-5xl font-black font-montserrat text-white leading-tight">
          Why Thermal Intelligence <span className="text-red-500 underline decoration-2 underline-offset-8">Matters</span>
        </h2>
        
        <div className="space-y-6">
          <div className="flex gap-6">
            <div className="flex-shrink-0 w-1 bg-gradient-to-b from-orange-500 to-transparent" />
            <div>
              <h4 className="text-xl font-bold text-orange-200 mb-2">Public Health</h4>
              <p className="text-gray-400">Extreme heat is the leading cause of weather-related deaths worldwide. Real-time tracking saves lives.</p>
            </div>
          </div>
          <div className="flex gap-6">
            <div className="flex-shrink-0 w-1 bg-gradient-to-b from-red-500 to-transparent" />
            <div>
              <h4 className="text-xl font-bold text-red-300 mb-2">Climate Stability</h4>
              <p className="text-gray-400">Heat islands exacerbate local weather patterns, leading to more frequent and intense storms.</p>
            </div>
          </div>
          <div className="flex gap-6">
            <div className="flex-shrink-0 w-1 bg-gradient-to-b from-yellow-500 to-transparent" />
            <div>
              <h4 className="text-xl font-bold text-yellow-200 mb-2">Economic Resilience</h4>
              <p className="text-gray-400">Reducing city temperatures by just 2°C can save billions in cooling costs and infrastructure repairs.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full relative">
        <div className="aspect-square rounded-full border-2 border-orange-500/20 absolute -top-10 -right-10 w-full h-full animate-pulse" />
        <img 
          src="https://picsum.photos/seed/thermal/800/800" 
          alt="Impact visualization" 
          className="rounded-3xl shadow-2xl relative z-10 grayscale group-hover:grayscale-0 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0401] via-transparent to-transparent z-20" />
      </div>
    </section>
  );
};

export default ImpactSection;
