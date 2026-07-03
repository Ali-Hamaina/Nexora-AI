import React from 'react';
import { 
  Search, 
  Grid, 
  Bell, 
  Plus,
  Database,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onNewProjectClick: () => void;
  activeTab: string;
  setActiveTab: (tab: 'all-projects' | 'analyze-project' | 'edit-project') => void;
  dbStatus?: 'loading' | 'connected' | 'error';
}

export default function Header({ 
  searchQuery, 
  setSearchQuery, 
  onNewProjectClick,
  activeTab,
  setActiveTab,
  dbStatus = 'connected'
}: HeaderProps) {
  return (
    <header className="sticky top-0 right-0 z-40 flex justify-between items-center px-6 md:px-10 w-full h-16 bg-surface/80 backdrop-blur-xl border-b border-outline-variant">
      {/* Search Input on left */}
      <div className="flex items-center gap-4 flex-1">
        <span className="font-display text-md font-bold text-on-surface md:hidden cursor-pointer" onClick={() => setActiveTab('all-projects')}>
          Nexora AI
        </span>
        <div className="hidden md:flex items-center bg-surface-container-low border border-outline-variant rounded-full px-4 py-2 w-72 input-glow transition-all duration-300">
          <Search className="text-on-surface-variant w-4 h-4 mr-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-xs text-on-surface w-full placeholder-on-surface-variant/70 font-sans"
            placeholder="Search projects, companies, locations..."
          />
        </div>

        {/* Database Status Indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant/50">
          <Database className={`w-3.5 h-3.5 ${
            dbStatus === 'connected' ? 'text-secondary' :
            dbStatus === 'loading' ? 'text-yellow-500 animate-pulse' : 'text-error'
          }`} />
          <span className="text-[10px] font-mono font-medium tracking-wide text-on-surface-variant uppercase">
            {dbStatus === 'connected' ? 'SQLite Connected' :
             dbStatus === 'loading' ? 'SQLite Syncing...' : 'SQLite Error / Offline'}
          </span>
          {dbStatus === 'connected' && (
            <CheckCircle className="w-3 h-3 text-secondary" />
          )}
          {dbStatus === 'error' && (
            <AlertCircle className="w-3 h-3 text-error" />
          )}
        </div>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-4">
        {/* Apps Button */}
        <button className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-all duration-200 cursor-pointer">
          <Grid className="w-5 h-5" />
        </button>

        {/* Notifications Button */}
        <button className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-all duration-200 relative cursor-pointer">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-error rounded-full ring-2 ring-background"></span>
        </button>

        {/* New Project CTA */}
        <button
          onClick={onNewProjectClick}
          className="bg-secondary text-[#101418] font-sans text-xs uppercase tracking-wider font-bold px-5 py-2.5 rounded-lg hover:bg-secondary/90 transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[3px]" />
          <span>New Project</span>
        </button>

        {/* User Profile Info */}
        <div className="w-8 h-8 rounded-full bg-surface-container-high border border-secondary/30 overflow-hidden ml-2 cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-secondary/50">
          <img
            className="w-full h-full object-cover"
            alt="Corporate Executive Profile"
            referrerPolicy="no-referrer"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxFGbuObnqeHQZMA7OgZtqoPN7hy7Ua9i_WRKQUceuXe6NYtptGcEs94zuuAGvutzKb8_K7Gkl0lQrJmlb_6vZV_w_nIkjj8sTxO0j3dpuUE5Njdd1KszchP_iQtEnjeahXSUI88GYyaa0_3HE32ioe8ayH0nSP18V0vRm5Ts4V1x8TYSA-Aw-bA3pH-Z_WEbeFbPokgp23rhsrak2aIoYaCmqKUhmWSlDDCnorBwLd2LfFFZeajF9rcC1zxuqng3LE5BZCtfzMmuQ"
          />
        </div>
      </div>
    </header>
  );
}
