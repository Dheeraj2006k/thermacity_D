
import React, { useState } from 'react';
import { Home, BookOpen, AlertCircle, Settings, Globe, Layout, Construction, Eye, LogOut, UserPlus, Database } from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onNavigate: (target: string) => void;
  isLoggedIn: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onNavigate, isLoggedIn }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const publicItems = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'contents', label: 'Contents', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'risk', label: 'Risk Areas', icon: <AlertCircle className="w-5 h-5" /> },
    { id: 'methodology', label: 'Methodology', icon: <Database className="w-5 h-5" /> },
  ];

  const authItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Layout className="w-5 h-5" /> },
    { id: 'build', label: 'Build Mode', icon: <Construction className="w-5 h-5" /> },
    { id: 'visualise', label: 'Visualise', icon: <Eye className="w-5 h-5" /> },
  ];

  const bottomItems = isLoggedIn 
    ? [
        { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
        { id: 'logout', label: 'Log Out', icon: <LogOut className="w-5 h-5 text-red-400" /> }
      ]
    : [
        { id: 'login', label: 'Login / Sign Up', icon: <UserPlus className="w-5 h-5" /> },
        { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> }
      ];

  const renderItem = (item: any) => (
    <button 
      key={item.id}
      onClick={() => onNavigate(item.id)}
      className={`w-full flex items-center p-4 rounded-xl transition-all group relative ${isExpanded ? 'justify-start gap-4 px-6' : 'justify-center'} ${activeView === item.id ? 'bg-white/5' : ''}`}
    >
      <div className={`transition-colors ${activeView === item.id ? 'text-white' : 'text-white/40 group-hover:text-white'}`}>
        {item.icon}
      </div>
      {isExpanded && (
        <span className={`text-sm font-medium transition-all ${activeView === item.id ? 'text-white' : 'text-white/40 group-hover:text-white'}`}>
          {item.label}
        </span>
      )}
      {!isExpanded && (
        <div className="absolute left-full ml-4 px-2 py-1 bg-black text-[10px] text-white rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-[100]">
          {item.label}
        </div>
      )}
      <div className={`absolute left-0 w-1 transition-all rounded-r-full ${activeView === item.id ? 'h-8 bg-blue-500 top-1/2 -translate-y-1/2' : 'h-0 group-hover:h-6 bg-white/20 top-1/2 -translate-y-1/2'}`} />
    </button>
  );

  return (
    <aside 
      className={`fixed left-0 top-0 h-screen z-50 sidebar-matte border-r border-white/5 transition-all duration-300 ease-in-out flex flex-col items-center py-8 ${isExpanded ? 'w-64' : 'w-20'}`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="mb-10 flex items-center justify-center">
        <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center border border-blue-500/20">
          <Globe className="w-5 h-5 text-blue-400" />
        </div>
        {isExpanded && <span className="ml-4 text-lg font-black font-montserrat tracking-tighter text-white">ThermaCity</span>}
      </div>

      <nav className="flex flex-col gap-1 w-full px-2">
        {publicItems.map(renderItem)}
        {isLoggedIn && <div className="h-px bg-white/5 my-4 mx-4" />}
        {isLoggedIn && authItems.map(renderItem)}
      </nav>

      <nav className="mt-auto flex flex-col gap-1 w-full px-2">
        {bottomItems.map(renderItem)}
      </nav>
    </aside>
  );
};

export default Sidebar;
