
import React from 'react';
import { ShieldCheck, BarChart3, Leaf } from 'lucide-react';

const SolutionSection: React.FC = () => {
  return (
    <section id="solution" className="relative glass-card-orange p-12 md:p-20 rounded-[3rem] overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 blur-[100px]" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-500/10 blur-[100px]" />

      <div className="relative z-10">
        <div className="max-w-3xl mb-16">
          <h2 className="text-4xl md:text-5xl font-black font-montserrat text-white mb-6">
            ThermaCity <span className="text-orange-500">Solutions</span>
          </h2>
          <p className="text-xl text-orange-100/70">
            We provide the tools needed to design heat-resilient cities through advanced thermal modeling and satellite intelligence.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {[
            {
              icon: <BarChart3 className="w-12 h-12 text-white" />,
              title: "Heat Visualization",
              desc: "Hyper-local thermal maps identifying specific buildings and streets radiating dangerous levels of heat."
            },
            {
              icon: <ShieldCheck className="w-12 h-12 text-white" />,
              title: "Risk Mitigation",
              desc: "Early warning systems for municipal authorities to deploy cooling centers during peak events."
            },
            {
              icon: <Leaf className="w-12 h-12 text-white" />,
              title: "Eco-Planning",
              desc: "Simulation tools to measure the cooling impact of proposed parks, white roofs, and green walls."
            }
          ].map((item, i) => (
            <div key={i} className="flex flex-col gap-6">
              <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10 shadow-lg">
                {item.icon}
              </div>
              <h3 className="text-2xl font-bold text-white font-montserrat">{item.title}</h3>
              <p className="text-orange-100/60 leading-relaxed text-lg">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
