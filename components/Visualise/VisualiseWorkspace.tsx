
import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Rotate3D, 
  MousePointer2, 
  Zap, 
  BarChart2, 
  Maximize2, 
  ArrowRight,
  ShieldCheck,
  Cpu,
  RefreshCcw,
  Image as ImageIcon,
  FileVideo,
  X,
  Plus
} from 'lucide-react';
import DigitalTwinScene from './DigitalTwinScene';
import ImpactOverlay from './ImpactOverlay';
import { UserSession } from '../../types';
import { AuthService } from '../../services/auth';

interface VisualiseWorkspaceProps {
  session: UserSession;
}

const VisualiseWorkspace: React.FC<VisualiseWorkspaceProps> = ({ session }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRotateMode, setIsRotateMode] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [digitalTwinReady, setDigitalTwinReady] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mitigationState, setMitigationState] = useState<any>({});
  const [impactData, setImpactData] = useState<any>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const startReconstruction = () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    // Simulate Multi-View Photogrammetry / SfM Pipeline
    setTimeout(() => {
      setIsProcessing(false);
      setDigitalTwinReady(true);
    }, 3500);
  };

  const handleApplyMitigation = () => {
    if (!prompt || selectedIds.length === 0) return;
    
    const isCoolRoof = prompt.toLowerCase().includes('cool') || prompt.toLowerCase().includes('white');
    const isGreen = prompt.toLowerCase().includes('green') || prompt.toLowerCase().includes('tree');
    
    setMitigationState((prev: any) => {
      const next = { ...prev };
      selectedIds.forEach(id => {
        next[id] = {
          type: isCoolRoof ? 'cool' : isGreen ? 'green' : 'default',
          color: isCoolRoof ? '#ffffff' : isGreen ? '#10b981' : undefined
        };
      });
      return next;
    });

    const reduction = selectedIds.length * 0.2 + (isCoolRoof ? 1.5 : isGreen ? 2.2 : 0.5);
    const newData = {
      baseline: 38.5,
      reduction: reduction.toFixed(1),
      energySavings: (reduction * 3.5).toFixed(1),
      vegetation: isGreen ? 25 : 5,
      albedo: isCoolRoof ? 85 : 15
    };
    setImpactData(newData);

    AuthService.updateProgress({
      areaName: files.length > 1 ? `Synthesis (${files.length} Assets)` : files[0]?.name || 'Uploaded Area',
      areaId: 'visual-twin-' + Date.now(),
      actionType: 'SIMULATION',
      timestamp: Date.now()
    });
    
    setPrompt('');
  };

  return (
    <div className="relative w-full h-full bg-[#040811] flex overflow-hidden">
      {/* 3D VIEWPORT */}
      <div className="flex-1 relative">
        {!digitalTwinReady ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-20 text-center">
            {isProcessing ? (
              <div className="space-y-8 animate-in fade-in zoom-in duration-500">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full animate-pulse" />
                  <div className="w-24 h-24 border-2 border-dashed border-blue-500/50 rounded-full flex items-center justify-center animate-spin">
                    <Cpu className="w-10 h-10 text-blue-500" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-[0.3em] mb-2">Multi-View Synthesis</h3>
                  <p className="text-xs text-blue-400 font-bold uppercase tracking-widest animate-pulse">Aligning {files.length} Point Clouds...</p>
                </div>
              </div>
            ) : (
              <div className="max-w-xl space-y-10">
                <div className="flex justify-center gap-4">
                  <div className="w-24 h-24 bg-white/5 rounded-[2.5rem] border border-white/10 flex items-center justify-center group-hover:border-blue-500 transition-all">
                    <ImageIcon className="w-10 h-10 text-white/20" />
                  </div>
                  <div className="w-24 h-24 bg-white/5 rounded-[2.5rem] border border-white/10 flex items-center justify-center group-hover:border-blue-500 transition-all">
                    <FileVideo className="w-10 h-10 text-white/20" />
                  </div>
                </div>
                <h2 className="text-4xl font-black font-montserrat text-white tracking-tighter uppercase">Visualise <span className="text-blue-500">Workspace</span></h2>
                <p className="text-slate-500 font-medium leading-relaxed">Upload multiple images or videos to construct a high-fidelity 3D digital twin of your target urban area.</p>
                
                <div className="flex flex-col gap-6">
                  <label className="flex items-center justify-center w-full px-8 py-12 border-2 border-dashed border-white/10 rounded-[3rem] hover:border-blue-500/50 hover:bg-blue-500/5 transition-all cursor-pointer group">
                    <div className="text-center">
                      <Plus className="w-8 h-8 text-blue-500 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-white">Add Urban Media Assets</span>
                    </div>
                    <input 
                      type="file" 
                      multiple 
                      onChange={handleUpload} 
                      className="hidden" 
                      accept="image/*,video/*"
                    />
                  </label>

                  {files.length > 0 && (
                    <div className="space-y-6 animate-in slide-in-from-bottom-4">
                      <div className="flex flex-wrap justify-center gap-3">
                        {files.map((f, i) => (
                          <div key={i} className="px-4 py-2 bg-white/5 rounded-xl border border-white/5 flex items-center gap-3">
                            <span className="text-[10px] font-bold text-white truncate max-w-[120px]">{f.name}</span>
                            <button onClick={() => removeFile(i)} className="text-white/20 hover:text-red-500 transition-colors">
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={startReconstruction}
                        className="w-full py-5 bg-blue-600 rounded-2xl font-black uppercase text-[10px] tracking-widest text-white shadow-2xl hover:bg-blue-500 active:scale-95 transition-all"
                      >
                        Generate 3D Digital Twin ({files.length} Assets)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-full canvas-container relative">
             <DigitalTwinScene 
               isRotateMode={isRotateMode} 
               onSelect={setSelectedIds} 
               selectedIds={selectedIds} 
               mitigationState={mitigationState}
             />
             
             {/* Interaction Controls */}
             <div className="absolute top-8 left-8 flex flex-col gap-4">
                <button 
                  onClick={() => setIsRotateMode(!isRotateMode)}
                  className={`p-5 rounded-2xl border flex items-center justify-center transition-all ${isRotateMode ? 'bg-blue-600 border-blue-400 text-white shadow-2xl' : 'bg-slate-950/80 text-blue-400 border-white/10 hover:border-blue-500/50'}`}
                  title="Toggle 360 Rotate"
                >
                  <Rotate3D className="w-6 h-6" />
                </button>
                <button 
                  onClick={() => setIsRotateMode(false)}
                  className={`p-5 rounded-2xl border flex items-center justify-center transition-all ${!isRotateMode ? 'bg-blue-600 border-blue-400 text-white shadow-2xl' : 'bg-slate-950/80 text-blue-400 border-white/10 hover:border-blue-500/50'}`}
                  title="Area Selection Mode"
                >
                  <MousePointer2 className="w-6 h-6" />
                </button>
             </div>

             <div className="absolute top-8 right-8">
                <button 
                  onClick={() => setShowAnalytics(!showAnalytics)}
                  className="p-5 bg-slate-950/80 rounded-2xl border border-white/10 text-emerald-400 hover:text-white hover:bg-emerald-600 transition-all shadow-2xl"
                  title="Impact Analytics"
                >
                  <BarChart2 className="w-6 h-6" />
                </button>
             </div>

             {selectedIds.length > 0 && (
               <div className="absolute bottom-8 left-8 px-6 py-3 bg-blue-600/20 border border-blue-500/40 rounded-xl backdrop-blur-xl animate-in fade-in slide-in-from-left-4">
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">
                    Selection Active: {selectedIds.length} Objects Focused
                  </p>
               </div>
             )}
          </div>
        )}
      </div>

      {/* PROMPT PANEL */}
      <div className="w-96 border-l border-white/5 bg-[#080d1a] p-8 flex flex-col gap-8 relative z-20">
        <header className="flex items-center gap-4">
           <div className="p-3 bg-blue-600/10 rounded-2xl border border-blue-500/20 text-blue-500">
              <Zap className="w-5 h-5" />
           </div>
           <div>
              <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Strategy Prompt</h3>
              <p className="text-[9px] text-slate-500 uppercase tracking-widest">AI Adaptation Engine</p>
           </div>
        </header>

        <div className="flex-1 space-y-6 overflow-hidden flex flex-col">
           <div className="p-6 bg-white/5 border border-white/5 rounded-[2rem] flex flex-col max-h-[40%]">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest">Asset Context</h4>
                <span className="text-[9px] font-black text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full">{files.length} Files</span>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {files.length > 0 ? files.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-black/40 rounded-xl border border-white/5 group">
                     <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center flex-shrink-0">
                       {f.type.includes('video') ? <FileVideo className="w-4 h-4 text-blue-500" /> : <ImageIcon className="w-4 h-4 text-blue-500" />}
                     </div>
                     <div className="overflow-hidden flex-1">
                       <p className="text-[10px] font-bold text-white truncate">{f.name}</p>
                       <p className="text-[8px] text-slate-500">{(f.size / 1024 / 1024).toFixed(1)} MB</p>
                     </div>
                     <button onClick={() => removeFile(i)} className="opacity-0 group-hover:opacity-100 transition-opacity text-white/20 hover:text-red-500">
                        <X className="w-3 h-3" />
                     </button>
                  </div>
                )) : (
                  <p className="text-[10px] text-slate-600 italic py-4 text-center">No media synthesis active.</p>
                )}
              </div>
              
              {digitalTwinReady && (
                <button 
                  onClick={() => {setFiles([]); setDigitalTwinReady(false);}} 
                  className="mt-4 py-2 border border-white/5 rounded-xl text-[8px] font-black uppercase text-slate-500 hover:text-white hover:bg-white/5 transition-all"
                >
                  Reset Workspace
                </button>
              )}
           </div>

           <div className="space-y-4">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Mitigation Instruction</label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. 'Apply cool roof coatings to selected structures' or 'Insert 15% vegetation increase'..."
                className="w-full bg-slate-950/60 border border-white/10 rounded-2xl p-6 text-sm text-white placeholder-white/5 focus:outline-none focus:border-blue-500/50 min-h-[160px] transition-all resize-none"
              />
              <button 
                onClick={handleApplyMitigation}
                disabled={!prompt || selectedIds.length === 0}
                className={`w-full py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3 transition-all ${!prompt || selectedIds.length === 0 ? 'bg-white/5 text-white/10 cursor-not-allowed' : 'bg-blue-600 text-white shadow-xl hover:bg-blue-500 active:scale-95'}`}
              >
                Apply To Selection <ArrowRight className="w-4 h-4" />
              </button>
           </div>

           <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-[2rem]">
              <div className="flex items-center gap-3 mb-3">
                 <ShieldCheck className="w-4 h-4 text-indigo-400" />
                 <span className="text-[9px] font-black text-white uppercase tracking-widest">Spatial Analysis</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Reconstructed from {files.length} calibrated assets. Geometry derived using photogrammetric point-cloud synthesis.
              </p>
           </div>
        </div>

        <footer className="pt-8 border-t border-white/5 text-center">
           <p className="text-[8px] font-black text-white/10 uppercase tracking-[0.4em]">Digital Twin Sentinel V2.1</p>
        </footer>
      </div>

      {showAnalytics && impactData && <ImpactOverlay data={impactData} onClose={() => setShowAnalytics(false)} />}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default VisualiseWorkspace;
