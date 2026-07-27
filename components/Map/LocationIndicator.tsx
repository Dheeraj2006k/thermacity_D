
import React from 'react';
import { MapPin, ChevronRight } from 'lucide-react';
import { mockCountries, getStatesForCountry, getDistrictDataForState, getCountryDisplayName, normalizeCountryId } from '../../services/data';

interface LocationIndicatorProps {
  selectedCountryId: string | null;
  selectedStateId: string | null;
  selectedDistrictId: string | null;
}

const LocationIndicator: React.FC<LocationIndicatorProps> = ({ selectedCountryId, selectedStateId, selectedDistrictId }) => {
  const canonicalCountryId = selectedCountryId ? normalizeCountryId(selectedCountryId) : null;
  const country = mockCountries.find(c => c.id === canonicalCountryId);
  const states = canonicalCountryId ? getStatesForCountry(canonicalCountryId) : [];
  const state = states.find(s => s.id === selectedStateId || s.name === selectedStateId);
  
  const districts = selectedStateId ? getDistrictDataForState(selectedStateId) : [];
  
  if (!selectedCountryId) return null;

  return (
    <div className="flex items-center gap-4 px-8 py-4 glass-card-orange rounded-full border border-orange-500/40 shadow-[0_0_30px_rgba(255,120,0,0.2)] animate-in fade-in slide-in-from-left-6 duration-700 pointer-events-auto cursor-default group backdrop-blur-3xl">
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-orange-600/30 text-orange-500 group-hover:shadow-[0_0_20px_rgba(234,88,12,0.6)] transition-all border border-orange-500/20">
        <MapPin className="w-5 h-5" />
      </div>
      <div className="flex flex-col">
        <span className="text-[10px] uppercase font-black text-orange-400 tracking-[0.4em] leading-none mb-1.5 opacity-60">Precision Geotrack</span>
        <div className="flex items-center gap-3">
          <span className="text-sm md:text-base font-black text-white font-montserrat tracking-tight leading-none uppercase">
            {country?.name || getCountryDisplayName(selectedCountryId)}
          </span>
          {selectedStateId && (
            <>
              <ChevronRight className="w-4 h-4 text-orange-500" />
              <span className="text-sm md:text-base font-bold text-orange-100 font-montserrat tracking-tight leading-none uppercase">
                {selectedStateId}
              </span>
            </>
          )}
          {selectedDistrictId && (
            <>
              <ChevronRight className="w-4 h-4 text-red-500 animate-pulse" />
              <span className="text-sm md:text-base font-medium text-red-100 font-montserrat tracking-tight leading-none uppercase">
                {selectedDistrictId}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationIndicator;
