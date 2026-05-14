
import React from 'react';
import { User, Activity, Clock, Layout, ArrowRight, Shield, ChevronRight, Globe, BarChart3, FileText, Zap } from 'lucide-react';
import { UserSession } from '../../types';

interface UserDashboardProps {
  session: UserSession;
  onNavigate: (view: string) => void;
  onCountrySelect: (id: string) => void;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ session, onNavigate, onCountrySelect }) => {
  if (!session.user) return null;

  const { username, role, activity, stats } = session.user;

  // Percentage calculations
  const simPercent = Math.min(100, (stats.simulationsCompleted / 20) * 100);
  const mapPercent = Math.min(100, (stats.areasAnalyzed / 50) * 100);
  const reportPercent = Math.min(100, (stats.reportsGenerated / 10) * 100);

  return (
    <div className="min-h-screen bg-[#040811] p-12 md:p-24 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="max-w-6xl mx-auto">
        <header className="mb-20 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-center gap-10">
            <div className="w-24 h-24 rounded-[2.5rem] bg-blue-600/10 border border-blue-500/20 flex items-center justify-center relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 to-transparent animate-pulse" />
               <User className="w-12 h-12 text-blue-500 relative z-10" />
            </div>
            <div>
              <h2 className="text-4xl font-black font-montserrat text-white mb-2 tracking-tight">Observer {username}</h2>
              <div className="flex items-center gap-4">
                 <span className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[9px] font-black uppercase text-blue-400 tracking-widest">
                   <Shield className="w-3 h-3" />
                   {role}
                 </span>
                 <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Global Sentinel V4.5</span>
              </div>
            </div>
          </div>
          <button onClick={() => onNavigate('home')} className="px-8 py-4 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-2xl flex items-center gap-3 hover:bg-blue-500 hover:text-white transition-all shadow-2xl">
            Resume Environmental Mapping <ArrowRight className="w-4 h-4" />
          </button>
        </header>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Recent Activity */}
          <div className="lg:col-span-2 space-y-8">
             <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white/40 flex items-center gap-3">
                   <Clock className="w-4 h-4" />
                   Recently Viewed Locations
                </h3>
             </div>
             <div className="grid gap-4">
                {activity.length > 0 ? activity.map((act, idx) => (
                  <button 
                    key={`${act.areaId}-${idx}`} 
                    onClick={() => { onCountrySelect(act.areaId); onNavigate('home'); }}
                    className="p-10 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-between group hover:border-white/30 transition-all text-left"
                  >
                     <div className="flex items-center gap-8">
                        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-blue-400 transition-colors">
                           <Globe className="w-5 h-5" />
                        </div>
                        <div>
                           <h4 className="text-xl font-bold text-white mb-1">{act.areaName}</h4>
                           <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                             {act.actionType} &bull; {new Date(act.timestamp).toLocaleTimeString()}
                           </p>
                        </div>
                     </div>
                     <ChevronRight className="w-5 h-5 text-white/10 group-hover:text-white transition-all" />
                  </button>
                )) : (
                  <div className="p-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                    <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.5em]">No activity detected in current session</p>
                  </div>
                )}
             </div>
          </div>

          {/* User Progress Section */}
          <div className="space-y-8">
             <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white/40">Engagement Progress</h3>
             <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem] space-y-10">
                <ProgressItem label="Areas Analyzed" value={stats.areasAnalyzed} percent={mapPercent} icon={<BarChart3 className="w-3 h-3" />} />
                <ProgressItem label="Simulations" value={stats.simulationsCompleted} percent={simPercent} icon={<Zap className="w-3 h-3" />} />
                <ProgressItem label="Reports Generated" value={stats.reportsGenerated} percent={reportPercent} icon={<FileText className="w-3 h-3" />} />
                
                <div className="pt-8 border-t border-white/5">
                   <h5 className="text-[10px] font-black uppercase text-blue-500 mb-4 flex items-center gap-2">
                     <Activity className="w-4 h-4" />
                     User Activity Insight
                   </h5>
                   <p className="text-xs text-slate-500 font-medium leading-relaxed italic mb-8">
                     "Your profile is active. Recent focus on {activity[0]?.areaName || 'global nodes'} is aiding the localized UHI tracking algorithms."
                   </p>
                   <div className="flex items-center gap-6">
                      <div className="text-center">
                         <p className="text-2xl font-black text-white">{stats.areasAnalyzed}</p>
                         <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Nodes Scanned</p>
                      </div>
                      <div className="w-px h-8 bg-white/10" />
                      <div className="text-center">
                         <p className="text-2xl font-black text-white">{stats.simulationsCompleted}</p>
                         <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Models Run</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProgressItem = ({ label, value, percent, icon }: any) => (
  <div>
    <div className="flex justify-between mb-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
      <span className="flex items-center gap-2">{icon} {label}</span>
      <span className="text-white">{value}</span>
    </div>
    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
      <div className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-1000" style={{ width: `${percent}%` }} />
    </div>
  </div>
);

export default UserDashboard;
