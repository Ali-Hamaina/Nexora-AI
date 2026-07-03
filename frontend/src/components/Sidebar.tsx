import React from 'react';
import { 
  FolderClosed, 
  LineChart, 
  HelpCircle, 
  User, 
  Download 
} from 'lucide-react';

interface SidebarProps {
  activeTab: 'all-projects' | 'analyze-project' | 'edit-project';
  setActiveTab: (tab: 'all-projects' | 'analyze-project' | 'edit-project') => void;
  onExportReport: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, onExportReport }: SidebarProps) {
  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 border-r border-outline-variant bg-surface-container-lowest flex-col z-50">
      <div className="p-6 flex flex-col gap-8 h-full">
        {/* Brand Header */}
        <div className="flex items-center gap-3">
        
        
          <div>
            <h1 className="font-display text-lg font-bold text-secondary">
              Nexora AI
            </h1>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-1 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab('all-projects')}
            className={`flex items-center gap-3 px-4 py-3 transition-all duration-200 rounded-lg group text-left cursor-pointer ${
              activeTab === 'all-projects'
                ? 'bg-secondary-container/20 border border-secondary/20 text-secondary font-bold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <FolderClosed className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-sans text-xs uppercase tracking-wider font-semibold">All Projects</span>
          </button>

          <button
            onClick={() => setActiveTab('analyze-project')}
            className={`flex items-center gap-3 px-4 py-3 transition-all duration-200 rounded-lg group text-left cursor-pointer ${
              activeTab === 'analyze-project'
                ? 'bg-secondary-container/20 border border-secondary/20 text-secondary font-bold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <LineChart className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-sans text-xs uppercase tracking-wider font-semibold">Analyze Project</span>
          </button>
        </nav>

        {/* Bottom utility section & CTA */}
        <div className="mt-auto flex flex-col gap-4">
          <div className="flex flex-col gap-2 border-t border-outline-variant pt-4">
            <a
              href="#help"
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-on-surface transition-all duration-200 rounded-lg group"
            >
              <HelpCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-sans text-xs uppercase tracking-wider font-semibold">Help Center</span>
            </a>
            <a
              href="#account"
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-on-surface transition-all duration-200 rounded-lg group"
            >
              <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-sans text-xs uppercase tracking-wider font-semibold">Account</span>
            </a>
          </div>

          <button
            onClick={onExportReport}
            className="w-full bg-[#1F3D34] border border-[#C28F4A]/30 text-white font-sans text-xs uppercase tracking-wider font-semibold py-3 rounded-lg hover:bg-primary-container hover:border-secondary/50 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4 text-secondary" />
            Export Report
          </button>
        </div>
      </div>
    </aside>
  );
}
