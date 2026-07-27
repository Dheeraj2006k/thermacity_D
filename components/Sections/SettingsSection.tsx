
import React from 'react';
import { Settings, Shield, Bell, Cpu, Database, Eye } from 'lucide-react';

const SettingsSection: React.FC = () => {
  const sections = [
    { name: 'Weather Config', icon: <Cpu className="w-5 h-5" />, desc: 'Configure live weather refresh and modeled indicator settings.' },
    { name: 'Boundary Sets', icon: <Database className="w-5 h-5" />, desc: 'Switch between UN-GIS and Natural Earth datasets.' },
    { name: 'Privacy & Security', icon: <Shield className="w-5 h-5" />, desc: 'Manage role permissions and identity encryption.' },
    { name: 'Alert Thresholds', icon: <Bell className="w-5 h-5" />, desc: 'Set thermal anomaly triggers for region alerts.' },
    { name: 'Visual Interface', icon: <Eye className="w-5 h-5" />, desc: 'Modify heatmap palette and boundary opacity.' }
  ];

  return (
    <div className="min-h-screen bg-[#040811] p-12 md:p-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="max-w-4xl mx-auto">
        <header className="mb-20">
          <h2 className="text-4xl font-black font-montserrat text-white mb-4">Platform <span className="text-slate-500">Configuration</span></h2>
          <p className="text-slate-400 font-medium">Node Administration & GIS Control Systems</p>
        </header>

        <div className="grid gap-6">
          {sections.map(s => (
            <button key={s.name} className="p-10 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-between group hover:border-white/30 transition-all text-left">
              <div className="flex items-center gap-10">
                <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center text-white/40 group-hover:text-white group-hover:bg-white/10 transition-all">
                  {s.icon}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-1.5">{s.name}</h4>
                  <p className="text-sm text-slate-500 font-medium">{s.desc}</p>
                </div>
              </div>
              <Settings className="w-6 h-6 text-white/10 group-hover:text-white transition-all group-hover:rotate-90" />
            </button>
          ))}
        </div>

        <div className="mt-20 p-12 bg-blue-600/10 border border-blue-500/20 rounded-[3rem] text-center">
           <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.5em] mb-4">System Integrity</p>
           <h3 className="text-2xl font-bold text-white mb-6">Environment Node 4.5.1 Status: <span className="text-emerald-500">OPTIMAL</span></h3>
           <div className="h-2 w-full max-w-md mx-auto bg-white/5 rounded-full overflow-hidden">
             <div className="h-full w-[94%] bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
           </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsSection;
