
import React from 'react';

const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-entry-gradient overflow-hidden">
      <div className="heat-wave" />
      <div className="relative z-10 text-center animate-splash-title">
        <h1 className="text-6xl md:text-8xl font-black font-montserrat tracking-tighter text-white">
          ThermaCity
        </h1>
        <p className="mt-4 text-white/40 text-[10px] uppercase tracking-[1em] font-medium">
          Urban Thermal Intelligence
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
