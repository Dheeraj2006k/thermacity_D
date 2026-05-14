
import React, { useState } from 'react';
import { ShieldCheck, Leaf, ChevronDown, ChevronUp, Zap, FileText, Table } from 'lucide-react';
import { MitigationFactors } from '../../types';
import RuralDataModule from '../Layout/RuralDataModule';

interface StrategyPanelProps {
  selectedCountryId: string;
  selectedStateId: string | null;
  mitigation: MitigationFactors;
  onGenerateReport?: () => void;
  isLoggedIn?: boolean;
}

const StrategyPanel: React.FC<StrategyPanelProps> = ({ 
  selectedCountryId, 
  selectedStateId, 
  mitigation, 
  onGenerateReport,
  isLoggedIn 
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showRuralData, setShowRuralData] = useState(false);

  return (
    <>
      <div className="absolute bottom-8 left-8 z-40 w-80 animate-in slide-in-from-left-full duration-700 pointer-events-auto">
        <div className="bg-slate-950/80 backdrop-blur-3xl border border-blue-500/30 rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col transition-all duration-500">
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-6 flex items-center justify-between group hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-500" />
              <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em]">
                {selectedStateId ? 'State' : 'National'} Strategy
              </h3>
            </div>
            {isCollapsed ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
          </button>

          {!isCollapsed && (
            <div className="p-8 pt-0 space-y-6 animate-in fade-in duration-300">
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-2 mb-2">
                      <Leaf className="w-4 h-4 text-emerald-500" />
                      <span className="text-[9px] font-black text-white uppercase">Veg +{mitigation.treeCover}%</span>
                    </div>
                    <p className="text-xs text-slate-400">Improvement</p>
                 </div>
                 <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-orange-500" />
                      <span className="text-[9px] font-black text-white uppercase">Reflect {mitigation.coolRoofs}%</span>
                    </div>
                    <p className="text-xs text-slate-400">Albedo Control</p>
                 </div>
              </div>

              {/* RURAL DATA TRIGGER (Logged in + State selected only) */}
              {isLoggedIn && selectedStateId && (
                <button 
                  onClick={() => setShowRuralData(true)}
                  className="w-full py-4 bg-white/5 border border-blue-500/20 rounded-xl text-blue-400 font-black uppercase text-[9px] tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-blue-600 hover:text-white transition-all shadow-xl group"
                >
                  <Table className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Show Rural Data
                </button>
              )}

              <div className="space-y-3">
                 <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Recommended Actions</h4>
                 <ul className="space-y-2 text-[11px] text-slate-400 font-medium">
                    <li className="flex gap-2">• {selectedStateId ? 'State' : 'City'}-wide high-albedo roofing.</li>
                    <li className="flex gap-2">• Expand urban green corridors.</li>
                    <li className="flex gap-2">• Enhance water retention zones.</li>
                 </ul>
              </div>

              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl mb-4">
                <p className="text-[9px] font-black text-emerald-500 uppercase mb-1">Impact Projection</p>
                <p className="text-xs text-emerald-400 font-bold leading-tight">
                  Est. Thermal Reduction: -{(mitigation.treeCover / 45 + mitigation.coolRoofs / 90).toFixed(1)}°C
                </p>
              </div>

              <button 
                onClick={onGenerateReport}
                className="w-full py-5 bg-blue-600 rounded-2xl text-white font-black uppercase text-[9px] tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-blue-500 transition-all shadow-xl active:scale-95"
              >
                <FileText className="w-4 h-4" />
                Generate {selectedStateId ? 'State' : 'Policy'} Report
              </button>
            </div>
          )}
        </div>
      </div>

      {showRuralData && selectedStateId && (
        <RuralDataModule 
          stateId={selectedStateId} 
          countryId={selectedCountryId}
          mitigation={mitigation}
          onClose={() => setShowRuralData(false)}
        />
      )}
    </>
  );
};

export default StrategyPanel;
