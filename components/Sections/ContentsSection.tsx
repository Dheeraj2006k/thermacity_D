
import React, { useState, useMemo } from 'react';
import { Search, Globe, Map, AlertTriangle, Cpu, Layout, ArrowRight, User } from 'lucide-react';
import { globalSearchIndex } from '../../services/data';

interface ContentsSectionProps {
  onNavigate: (route: string, type: string) => void;
}

const ContentsSection: React.FC<ContentsSectionProps> = ({ onNavigate }) => {
  const [query, setQuery] = useState('');

  const filteredResults = useMemo(() => {
    if (!query) return [];
    const lower = query.toLowerCase();
    return globalSearchIndex.filter(item => 
      item.name.toLowerCase().includes(lower) || 
      item.type.toLowerCase().includes(lower)
    ).slice(0, 8);
  }, [query]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'Page': return <Layout className="w-4 h-4" />;
      case 'Country': return <Globe className="w-4 h-4" />;
      case 'Disaster': return <AlertTriangle className="w-4 h-4 text-orange-400" />;
      case 'Tool': return <Cpu className="w-4 h-4 text-blue-400" />;
      default: return <Map className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#040811] p-12 md:p-32 animate-in fade-in duration-1000">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-black font-montserrat text-white mb-6 tracking-tight">Global <span className="text-blue-500">Node Explorer</span></h2>
          <p className="text-slate-500 font-medium">Query any platform entity: countries, administrative pages, disaster models, or toolkits.</p>
        </div>

        <div className="relative group mb-20">
          <div className="absolute inset-y-0 left-10 flex items-center pointer-events-none">
            <Search className="w-8 h-8 text-white/10 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <input 
            type="text"
            autoFocus
            className="w-full bg-white/5 border border-white/10 rounded-[3rem] py-10 pl-24 pr-12 text-2xl font-medium text-white placeholder-white/5 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-2xl"
            placeholder="Search pages, countries, disasters, or tools..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          {query && (
            <div className="absolute top-full left-0 right-0 mt-6 bg-[#0a0f1d] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl z-50 animate-in fade-in zoom-in-95">
              {filteredResults.length > 0 ? filteredResults.map(res => (
                <button 
                  key={res.id}
                  onClick={() => onNavigate(res.route, res.type)}
                  className="w-full p-8 flex items-center justify-between group hover:bg-white/5 transition-all text-left border-b border-white/5 last:border-0"
                >
                  <div className="flex items-center gap-6">
                    <div className="p-4 bg-white/5 rounded-2xl text-white/40 group-hover:text-blue-400 transition-colors">
                      {getIcon(res.type)}
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white mb-1">{res.name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-white/20">{res.type}</span>
                        {res.tags?.map(tag => (
                          <span key={tag} className="px-1.5 py-0.5 bg-blue-500/10 text-blue-500 text-[8px] font-black rounded uppercase">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-white/10 group-hover:text-white transition-all">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Select Node</span>
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                  </div>
                </button>
              )) : (
                <div className="p-20 text-center">
                  <p className="text-slate-600 font-black uppercase tracking-widest text-sm">No registry entries matching query</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Geography', icon: <Globe className="w-5 h-5 text-white/40" /> },
            { label: 'Risk Models', icon: <AlertTriangle className="w-5 h-5 text-white/40" /> },
            { label: 'User Assets', icon: <User className="w-5 h-5 text-white/40" /> },
            { label: 'System Config', icon: <Cpu className="w-5 h-5 text-white/40" /> }
          ].map(cat => (
            <div key={cat.label} className="p-10 border border-white/5 rounded-[2rem] text-center group hover:bg-white/5 transition-all">
               <div className="w-12 h-12 rounded-2xl bg-white/5 mx-auto mb-4 flex items-center justify-center group-hover:text-blue-500 transition-colors">
                 {cat.icon}
               </div>
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 group-hover:text-white transition-colors">{cat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContentsSection;
