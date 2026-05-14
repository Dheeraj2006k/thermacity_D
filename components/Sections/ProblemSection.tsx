
import React from 'react';
import { AlertTriangle, Home, ThermometerSnowflake } from 'lucide-react';

const ProblemSection: React.FC = () => {
  return (
    <section id="problem" className="relative">
      <div className="max-w-4xl mx-auto text-center mb-20">
        <h2 className="text-4xl md:text-6xl font-black font-montserrat text-white mb-8 tracking-tight">
          The <span className="text-orange-500">Invisible</span> Crisis.
        </h2>
        <p className="text-xl text-gray-400 leading-relaxed font-light">
          Urban centers are becoming heat traps. As asphalt and concrete absorb radiation, cities are experiencing temperature spikes 3-5°C higher than their rural surroundings.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {[
          {
            icon: <Home className="w-10 h-10 text-orange-500" />,
            title: "Urban Heat Island",
            desc: "Pavement and glass absorb solar radiation during the day and release it at night, preventing cooling."
          },
          {
            icon: <AlertTriangle className="w-10 h-10 text-red-500" />,
            title: "Critical Thresholds",
            desc: "Human health risks surge when ambient temperatures exceed 35°C for sustained periods."
          },
          {
            icon: <ThermometerSnowflake className="w-10 h-10 text-yellow-500" />,
            title: "Resource Strain",
            desc: "Peak energy demand for cooling systems often leads to grid failures and increased carbon footprint."
          }
        ].map((item, i) => (
          <div key={i} className="glass-card p-8 rounded-3xl group hover:border-orange-500/40 transition-all hover:-translate-y-2">
            <div className="mb-6 group-hover:scale-110 transition-transform">{item.icon}</div>
            <h3 className="text-2xl font-bold text-white mb-4 font-montserrat">{item.title}</h3>
            <p className="text-gray-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ProblemSection;
