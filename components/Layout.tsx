import React, { ReactNode, useState, useEffect } from 'react';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onEmergencyClick: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, onEmergencyClick }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  return (
    /* h-[100dvh] ensures the container exactly fills the visible height, ignoring background scrolls */
    <div className="h-[100dvh] w-screen flex flex-col bg-slate-950 overflow-hidden md:pl-20 relative">
      
      {/* Sidebar Navigation (Desktop Only) - Strictly Pinned Left */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 z-[1000] bg-slate-900 border-r border-slate-800 flex-col items-center py-8 gap-8 shadow-2xl">
        <SidebarButton icon="🏠" label="Home" active={activeTab === 'home'} onClick={() => onTabChange('home')} />
        <SidebarButton icon="📋" label="Scenarios" active={activeTab === 'scenarios'} onClick={() => onTabChange('scenarios')} />
        <SidebarButton icon="📍" label="Reports" active={activeTab === 'reports'} onClick={() => onTabChange('reports')} />
        <SidebarButton icon="📹" label="Record" active={activeTab === 'record'} onClick={() => onTabChange('record')} />
        <SidebarButton icon="⚖️" label="Legal" active={activeTab === 'legal'} onClick={() => onTabChange('legal')} />
        <SidebarButton icon="📢" label="Whistle" active={activeTab === 'whistle'} onClick={() => onTabChange('whistle')} />
      </nav>

      {/* Reverted Header - High-Contrast Red Design */}
      <header className="flex-none z-[1000] bg-red-900 text-white p-4 pt-[calc(1rem+env(safe-area-inset-top))] shadow-2xl flex items-center justify-between border-b border-red-800 backdrop-blur-sm transform-gpu">
        <div className="flex items-center gap-3">
          <h1 className="font-black text-xl flex items-center gap-2 tracking-tight">
            <span className="text-2xl drop-shadow-md">⚖️</span>
            <span>SafeNeighbor</span>
          </h1>
          {!isOnline && (
            <span className="bg-white/20 text-white text-[10px] font-black px-2 py-0.5 rounded border border-white/30 uppercase tracking-widest">
              OFFLINE
            </span>
          )}
        </div>
        
        {/* Original High-Visibility Emergency Button */}
        <button 
          onClick={onEmergencyClick}
          className="bg-white text-red-900 px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all shadow-lg animate-pulse active:scale-95"
        >
          🚨 EMERGENCY
        </button>
      </header>

      {/* Scrollable Interior - The ONLY scrolling part of the application */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative z-10 touch-pan-y">
        <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Permanently Pinned Bottom Navigation (Mobile Only) */}
      <nav className="flex-none md:hidden z-[1000] bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 shadow-[0_-15px_40px_rgba(0,0,0,0.8)] px-2 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex justify-around transform-gpu">
        <NavButton icon="🏠" label="Home" active={activeTab === 'home'} onClick={() => onTabChange('home')} />
        <NavButton icon="📋" label="Scenarios" active={activeTab === 'scenarios'} onClick={() => onTabChange('scenarios')} />
        <NavButton icon="📍" label="Reports" active={activeTab === 'reports'} onClick={() => onTabChange('reports')} />
        <NavButton icon="📹" label="Record" active={activeTab === 'record'} onClick={() => onTabChange('record')} />
        <NavButton icon="⚖️" label="Legal" active={activeTab === 'legal'} onClick={() => onTabChange('legal')} />
        <NavButton icon="📢" label="Whistle" active={activeTab === 'whistle'} onClick={() => onTabChange('whistle')} />
      </nav>
    </div>
  );
};

const NavButton = ({ icon, label, active, onClick }: { icon: string, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all active:scale-90 relative ${active ? 'text-red-400' : 'text-slate-500'}`}
  >
    {active && (
      <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-red-500 rounded-full blur-[2px] opacity-50"></span>
    )}
    <span className={`text-2xl transition-transform ${active ? 'scale-110 drop-shadow-[0_0_8px_rgba(248,113,113,0.5)]' : ''}`}>{icon}</span>
    <span className={`text-[9px] font-black uppercase tracking-tight transition-colors ${active ? 'text-red-400' : 'text-slate-500'}`}>{label}</span>
  </button>
);

const SidebarButton = ({ icon, label, active, onClick }: { icon: string, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-2 group transition-all p-2 rounded-xl ${active ? 'bg-red-600 text-white shadow-lg shadow-red-900/40' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
  >
    <span className="text-2xl">{icon}</span>
    <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-wider">{label}</span>
  </button>
);

export default Layout;