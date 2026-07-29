
import React, { useState, useEffect } from 'react';
import Header from './Layout/Header';
import Sidebar from './Layout/Sidebar';
import WorldMap from './Map/WorldMap';
import { fetchLiveDataRecord } from '../services/liveDataApi';
import LocationIndicator from './Map/LocationIndicator';
import SatelliteLoading from './Map/SatelliteLoading';
import ControlPanel from './Map/ControlPanel';
import ContentsSection from './Sections/ContentsSection';
import RiskAreasSection from './Sections/RiskAreasSection';
import LoginSection from './Sections/LoginSection';
import SettingsSection from './Sections/SettingsSection';
import MethodologySection from './Sections/MethodologySection';
import UserDashboard from './Sections/UserDashboard';
import ProblemSection from './Sections/ProblemSection';
import ImpactSection from './Sections/ImpactSection';
import SolutionSection from './Sections/SolutionSection';
import ContactSection from './Sections/ContactSection';
import StrategyPanel from './Map/StrategyPanel';
import AnalyticsPanel from './Map/AnalyticsPanel';
import ReportsTable from './Layout/ReportsTable';
import MapTooltip from './Map/MapTooltip';
import VisualiseWorkspace from './Visualise/VisualiseWorkspace';
import { Bot, BarChart2, Zap } from 'lucide-react';
import { UserSession, MitigationFactors, UserProfile, SearchResult } from '../types';
import { AuthService } from '../services/auth';

type ViewState = 'home' | 'contents' | 'risk' | 'settings' | 'login' | 'dashboard' | 'build' | 'visualise' | 'methodology';

const Dashboard: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [session, setSession] = useState<UserSession>({ isLoggedIn: false });
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activePanel, setActivePanel] = useState<'search' | 'uhi' | 'weather' | 'mitigation' | null>(null);
  const [mitigation, setMitigation] = useState<MitigationFactors>({ treeCover: 15, coolRoofs: 10 });
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [hoveredData, setHoveredData] = useState<{ data: any, pos: [number, number] } | null>(null);
  const [mapCountries, setMapCountries] = useState<SearchResult[]>([]);
  const [liveSnapshot, setLiveSnapshot] = useState<any>(null);
  const [isRefreshingLiveData, setIsRefreshingLiveData] = useState(false);

  // Persistence: Check session on mount
  useEffect(() => {
    const profile = AuthService.getSession();
    if (profile) {
      setSession({ isLoggedIn: true, user: profile });
    }
  }, []);

  useEffect(() => {
    if (!selectedCountry) {
      setLiveSnapshot(null);
      return;
    }

    let cancelled = false;
    const loadSnapshot = async (forceRefresh = false) => {
      if (forceRefresh) setIsRefreshingLiveData(true);
      const snapshot = await fetchLiveDataRecord(selectedCountry, { state: selectedState, countryId: selectedCountry }, mitigation, forceRefresh);
      if (!cancelled) {
        setLiveSnapshot(snapshot);
        if (forceRefresh) setIsRefreshingLiveData(false);
      }
    };

    loadSnapshot();
    const interval = window.setInterval(() => {
      loadSnapshot(true);
    }, 300000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [selectedCountry, selectedState, mitigation]);

  const handleCountrySelect = (id: string | null) => {
    if (id && id !== selectedCountry) {
      setIsSyncing(true);
      setTimeout(() => setIsSyncing(false), 1200);
      setActivePanel(null);
      setReportGenerated(false); 

      // Persistent Progress Tracking
      if (session.isLoggedIn) {
        AuthService.updateProgress({
          areaName: id,
          areaId: id,
          actionType: 'VIEW',
          timestamp: Date.now()
        });
      }
    }
    setSelectedCountry(id);
    setSelectedState(null);
    setSelectedDistrict(null);
    if (id) setView('home');
  };

  const handleStateSelect = (id: string | null) => {
    if (id && id !== selectedState) {
      setIsSyncing(true);
      setReportGenerated(false);
      setTimeout(() => setIsSyncing(false), 800);
    }
    setSelectedState(id);
    setSelectedDistrict(null);
  };

  const handleNavigate = (target: string) => {
    if (target === 'logout') {
      AuthService.logout();
      setSession({ isLoggedIn: false });
      setView('home');
      setSelectedCountry(null);
      return;
    }
    const targetView = target as ViewState;
    if (targetView === 'home') {
      setSelectedCountry(null);
      setSelectedState(null);
      setSelectedDistrict(null);
    }
    setView(targetView);
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setSession({ isLoggedIn: true, user });
    setView('dashboard');
  };

  const handleGenerateReport = () => {
    setReportGenerated(true);
    if (session.isLoggedIn) {
      AuthService.updateProgress({
        areaName: selectedState || selectedCountry || 'Global',
        areaId: selectedState || selectedCountry || 'G',
        actionType: 'REPORT',
        timestamp: Date.now()
      });
    }
    setTimeout(() => {
      document.getElementById('intelligence-engine')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleMitigationChange = (factors: MitigationFactors) => {
    setMitigation(factors);
    if (session.isLoggedIn) {
      AuthService.updateProgress({
        areaName: selectedState || selectedCountry || 'Simulation',
        areaId: selectedState || selectedCountry || 'SIM',
        actionType: 'SIMULATION',
        timestamp: Date.now()
      });
    }
  };

  const isSearchFocused = !!selectedCountry && view === 'home';

  const handleRefreshLiveData = () => {
    if (!selectedCountry) return;
    void fetchLiveDataRecord(selectedCountry, { state: selectedState, countryId: selectedCountry }, mitigation, true).then(setLiveSnapshot);
  };

  return (
    <div className="relative min-h-screen bg-[#040811] flex overflow-hidden">
      <Sidebar 
        activeView={view} 
        onNavigate={handleNavigate} 
        isLoggedIn={session.isLoggedIn} 
      />

      <main className={`flex-1 ml-20 relative transition-all duration-700 h-screen overflow-y-auto scroll-smooth`}>
        {view === 'home' && !selectedCountry && <Header onCountrySelect={handleCountrySelect} countries={mapCountries} />}

        <div className={`relative w-full transition-all duration-700 bg-[#040811] ${isSearchFocused ? 'h-[75vh]' : 'h-screen'}`}>
          {view === 'home' && (
            <div className="w-full h-full relative">
              {isSyncing && <SatelliteLoading />}
              
              <WorldMap 
                onCountrySelect={handleCountrySelect} 
                onStateSelect={handleStateSelect}
                onDistrictSelect={(id) => setSelectedDistrict(id)}
                onHover={(data, pos) => setHoveredData(data ? { data, pos: pos! } : null)}
                selectedCountryId={selectedCountry} 
                selectedStateId={selectedState}
                selectedDistrictId={selectedDistrict}
                mitigation={mitigation}
                is3DMode={false}
                mode="global"
                onCountryRegistryLoad={setMapCountries}
                liveSnapshot={liveSnapshot}
              />
              
              <div className="absolute top-8 left-8 z-20 pointer-events-none">
                <LocationIndicator 
                  selectedCountryId={selectedCountry} 
                  selectedStateId={selectedState} 
                  selectedDistrictId={selectedDistrict}
                />
              </div>

              {session.isLoggedIn && view === 'home' && (
                <div className="absolute top-8 right-8 z-50 flex gap-3">
                   <button 
                    onClick={handleRefreshLiveData}
                    className="w-12 h-12 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 flex items-center justify-center text-emerald-400 hover:text-white hover:bg-emerald-600 transition-all shadow-2xl"
                    title="Refresh live data"
                   >
                     {isRefreshingLiveData ? '⟳' : '↺'}
                   </button>
                   <button 
                    onClick={() => setShowAnalytics(!showAnalytics)}
                    className="w-12 h-12 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 flex items-center justify-center text-blue-400 hover:text-white hover:bg-blue-600 transition-all shadow-2xl"
                   >
                     <BarChart2 className="w-6 h-6" />
                   </button>
                </div>
              )}

              {selectedCountry && (
                <ControlPanel 
                  activePanel={activePanel}
                  onToggle={setActivePanel}
                  selectedCountryId={selectedCountry}
                  selectedStateId={selectedState}
                  onStateSelect={handleStateSelect}
                  mitigation={mitigation}
                  onMitigationChange={handleMitigationChange}
                />
              )}

              {selectedCountry && view === 'home' && (
                <StrategyPanel 
                  selectedCountryId={selectedCountry} 
                  selectedStateId={selectedState}
                  mitigation={mitigation} 
                  onGenerateReport={handleGenerateReport}
                  isLoggedIn={session.isLoggedIn}
                />
              )}

              {hoveredData && (
                <MapTooltip data={hoveredData.data} pos={hoveredData.pos} />
              )}
            </div>
          )}

          {view !== 'home' && (
            <div className="w-full h-full">
               {view === 'contents' && <ContentsSection onNavigate={(route) => handleNavigate(route)} />}
               {view === 'risk' && <RiskAreasSection onNavigate={handleCountrySelect} />}
               {view === 'login' && <LoginSection onLoginSuccess={handleLoginSuccess} />}
               {view === 'dashboard' && <UserDashboard session={session} onNavigate={handleNavigate} onCountrySelect={handleCountrySelect} />}
               {view === 'settings' && <SettingsSection />}
               {view === 'methodology' && <MethodologySection />}
               {view === 'visualise' && (
                 session.isLoggedIn ? (
                   <VisualiseWorkspace session={session} />
                 ) : (
                   <LoginSection onLoginSuccess={handleLoginSuccess} />
                 )
               )}
            </div>
          )}
        </div>

        {isSearchFocused && session.isLoggedIn && (
           <div className="relative z-10 bg-[#040811] pb-32">
              <div id="intelligence-engine" className="max-w-7xl mx-auto px-8 pt-32">
                {reportGenerated ? (
                  <ReportsTable countryId={selectedCountry!} stateId={selectedState} mitigation={mitigation} />
                ) : (
                  <div className="h-96 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[4rem]">
                    <div className="w-20 h-20 bg-blue-600/5 rounded-full flex items-center justify-center mb-6">
                      <Zap className="w-8 h-8 text-blue-500/40" />
                    </div>
                    <p className="text-xs font-black uppercase text-white/20 tracking-[0.4em]">Apply Mitigation Factors to Generate Intelligence Report</p>
                  </div>
                )}
              </div>
           </div>
        )}

        {view === 'home' && !selectedCountry && (
          <div className="relative z-10 px-8 py-32 space-y-48 bg-[#040811] border-t border-white/5">
            <ProblemSection />
            <ImpactSection />
            <SolutionSection />
            <ContactSection />
            <footer className="py-20 text-center border-t border-white/5">
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/20">
                © 2025 ThermaCity Intelligence · UN-GIS Compliant Mapping
              </p>
            </footer>
          </div>
        )}

        {showAnalytics && <AnalyticsPanel onClose={() => setShowAnalytics(false)} />}
      </main>
    </div>
  );
};

export default Dashboard;
