
import React, { useState } from 'react';
import { Search, Globe, Map as MapIcon } from 'lucide-react';
import { GlobalSearchIndex } from '../../services/geography';
import { SearchResult } from '../../types';

interface HeaderProps {
  onCountrySelect: (id: string | null) => void;
  countries?: SearchResult[];
}

const Header: React.FC<HeaderProps> = ({ onCountrySelect, countries = [] }) => {
  const [search, setSearch] = useState('');
  const [showResults, setShowResults] = useState(false);

  const localFiltered = GlobalSearchIndex.search(search);
  const mapFiltered = search.trim().length > 1
    ? countries.filter(country =>
        country.name.toLowerCase().includes(search.toLowerCase()) ||
        country.id.toLowerCase().includes(search.toLowerCase())
      )
    : [];
  const filtered = [...localFiltered, ...mapFiltered]
    .filter((result, index, list) => list.findIndex(item => item.id === result.id && item.type === result.type) === index)
    .slice(0, 20);

  const handleResultClick = (res: SearchResult) => {
    if (res.type === 'Continent') {
      // In a real d3 map, we would call fitBounds with res.bounds
      // For now, we simulate by focusing the search state
      onCountrySelect(null); 
    } else {
      onCountrySelect(res.id);
    }
    setSearch('');
    setShowResults(false);
  };

  return (
    <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[60] w-full max-w-xl px-4 pointer-events-auto">
      <div className="relative group">
        <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-white/40 group-focus-within:text-blue-400 transition-colors" />
        </div>
        <input 
          type="text"
          className="w-full bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm font-medium text-white placeholder-white/30 shadow-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          placeholder="Search Continent, Country, or Region..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
        />
        
        {showResults && search && (
          <div className="absolute top-full left-0 right-0 mt-3 bg-slate-950/95 border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-96 overflow-y-auto">
            {filtered.length > 0 ? filtered.map(c => (
              <button
                key={c.id}
                onClick={() => handleResultClick(c)}
                className="w-full px-6 py-4 text-left text-sm font-medium text-white/70 hover:text-white hover:bg-blue-600/20 transition-all border-b border-white/5 last:border-0 flex items-center justify-between group"
              >
                <div className="flex flex-col">
                  <span>{c.name}</span>
                  <span className="text-[9px] text-white/20 uppercase tracking-widest font-black">{c.type} {c.tags?.length ? `• ${c.tags[0]}` : ''}</span>
                </div>
                {c.type === 'Continent' ? <MapIcon className="w-4 h-4 text-blue-500/40" /> : <Globe className="w-4 h-4 text-white/10 group-hover:text-blue-400 transition-colors" />}
              </button>
            )) : (
              <div className="p-6 text-center text-xs text-white/20 italic">No global nodes found for "{search}"</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;
