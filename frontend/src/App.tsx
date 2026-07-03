/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Project } from './types';
import { INITIAL_PROJECTS } from './data';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ProjectList from './components/ProjectList';
import AnalyzeProject from './components/AnalyzeProject';
import EditProject from './components/EditProject';
import NewProjectModal from './components/NewProjectModal';
import { Menu, X, FolderClosed, LineChart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<'all-projects' | 'analyze-project' | 'edit-project'>('all-projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  
  // Mobile Navigation Drawer Toggle
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fetch projects from SQLite API on mount
  useEffect(() => {
    async function loadProjects() {
      setIsLoading(true);
      setDbError(null);
      try {
        const res = await fetch("/api/projects");
        if (!res.ok) throw new Error("Could not connect to SQLite database server");
        const data = await res.json() as Project[];
        setProjects(data);
        if (data.length > 0) {
          // Default to the first draft project if present, or any project
          const draft = data.find(p => p.id === 'NX-2024-8891') || data[0];
          setSelectedProject(draft);
        }
      } catch (err: any) {
        console.error("Failed to load SQLite projects:", err);
        setDbError(err.message || "Failed to load projects from SQL database");
        // Fallback to local storage if API is not yet running / building
        const cached = localStorage.getItem('nexora_projects_v1');
        if (cached) {
          try {
            const parsed = JSON.parse(cached) as Project[];
            setProjects(parsed);
            const draft = parsed.find(p => p.id === 'NX-2024-8891') || parsed[0];
            setSelectedProject(draft || null);
          } catch (e) {
            setProjects(INITIAL_PROJECTS);
            setSelectedProject(INITIAL_PROJECTS[0]);
          }
        } else {
          setProjects(INITIAL_PROJECTS);
          setSelectedProject(INITIAL_PROJECTS[0]);
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadProjects();
  }, []);

  // Save/Sync a copy locally as fallback
  const syncToLocalStorage = (latestList: Project[]) => {
    localStorage.setItem('nexora_projects_v1', JSON.stringify(latestList));
  };

  // Select project from the list and route to specified tab
  const handleSelectProject = (project: Project, tab: 'all-projects' | 'analyze-project' | 'edit-project') => {
    setSelectedProject(project);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Find project by ID
  const handleSelectProjectByID = (id: string) => {
    const found = projects.find(p => p.id === id);
    if (found) {
      setSelectedProject(found);
    }
  };

  // Update a single project in our master list and SQLite database
  const handleUpdateProject = async (updated: Project) => {
    // Optimistic UI update
    const updatedList = projects.map(p => p.id === updated.id ? updated : p);
    setProjects(updatedList);
    setSelectedProject(updated);
    syncToLocalStorage(updatedList);

    try {
      await fetch(`/api/projects/${updated.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
    } catch (err) {
      console.error("Failed to update project in SQLite:", err);
    }
  };

  // Delete a project from our master list and SQLite database
  const handleDeleteProject = async (id: string) => {
    // Optimistic UI update
    const remaining = projects.filter(p => p.id !== id);
    setProjects(remaining);
    syncToLocalStorage(remaining);
    
    // Select another active project or reset
    if (remaining.length > 0) {
      setSelectedProject(remaining[0]);
    } else {
      setSelectedProject(null);
    }
    setActiveTab('all-projects');

    try {
      await fetch(`/api/projects/${id}`, {
        method: "DELETE"
      });
    } catch (err) {
      console.error("Failed to delete project from SQLite:", err);
    }
  };

  // Create new project in master list and SQLite database
  const handleCreateProject = async (newProject: Project) => {
    // Optimistic UI update
    const newList = [newProject, ...projects];
    setProjects(newList);
    setSelectedProject(newProject);
    syncToLocalStorage(newList);
    setActiveTab('edit-project'); // go straight to configuration

    try {
      await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProject),
      });
    } catch (err) {
      console.error("Failed to create project in SQLite:", err);
    }
  };

  const handleExportReport = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify({ exportDate: new Date().toISOString(), projects }, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", "Nexora_AI_Executive_Report.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="bg-background text-on-background font-sans min-h-screen flex overflow-x-hidden relative">
      
      {/* Dynamic Ambient Background Blur Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] left-[-10%] w-[50vw] h-[50vh] rounded-full bg-[#1F3D34]/20 blur-[130px]"></div>
        <div className="absolute bottom-[-15%] right-[-10%] w-[45vw] h-[45vh] rounded-full bg-[#C28F4A]/10 blur-[130px]"></div>
      </div>

      {/* Main Sidebar (Desktop Only) */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onExportReport={handleExportReport} 
      />

      {/* Main Content Area Container */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen relative z-10">
        
        {/* Custom Header with responsive hamburger menu trigger */}
        <Header 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onNewProjectClick={() => setIsNewProjectModalOpen(true)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          dbStatus={isLoading ? 'loading' : dbError ? 'error' : 'connected'}
        />

        {/* Mobile Navigation Trigger Header bar */}
        <div className="md:hidden bg-surface-container/60 border-b border-outline-variant p-4 flex justify-between items-center z-40 backdrop-blur-md">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-on-surface hover:text-secondary p-1 flex items-center gap-2 cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            <span className="font-sans text-[10px] uppercase tracking-wider font-semibold">Nexora Workspace</span>
          </button>
          
          <span className="font-display font-bold text-xs text-secondary uppercase tracking-widest">
            {activeTab.replace('-', ' ')}
          </span>
        </div>

        {/* Mobile Sidebar Overlay Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-64 bg-[#101418] border-r border-outline-variant z-50 p-6 flex flex-col justify-between md:hidden shadow-2xl"
            >
              <div className="space-y-8">
                {/* Brand */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded bg-[#1F3D34] flex items-center justify-center">
                      <span className="font-display font-bold text-secondary text-xs">N▲</span>
                    </div>
                    <span className="font-display text-sm font-bold text-secondary">Nexora AI</span>
                  </div>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="text-on-surface-variant hover:text-error p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Nav buttons */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => { setActiveTab('all-projects'); setIsMobileMenuOpen(false); }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left ${
                      activeTab === 'all-projects' ? 'bg-[#1F3D34] text-secondary font-bold' : 'text-on-surface-variant'
                    }`}
                  >
                    <FolderClosed className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">All Projects</span>
                  </button>

                  <button
                    onClick={() => { setActiveTab('analyze-project'); setIsMobileMenuOpen(false); }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left ${
                      activeTab === 'analyze-project' ? 'bg-[#1F3D34] text-secondary font-bold' : 'text-on-surface-variant'
                    }`}
                  >
                    <LineChart className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Analyze Project</span>
                  </button>

                </div>
              </div>

              {/* Bottom export CTA in mobile */}
              <button 
                onClick={() => { handleExportReport(); setIsMobileMenuOpen(false); }}
                className="w-full bg-[#1F3D34] text-white py-3 rounded-lg text-xs font-bold uppercase tracking-wider"
              >
                Export Report
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Area Router */}
        <main className="flex-1 p-6 md:p-10">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              {activeTab === 'all-projects' && (
                <motion.div 
                  key="all-projects"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <ProjectList 
                    projects={projects}
                    onSelectProject={handleSelectProject}
                    onNewProjectClick={() => setIsNewProjectModalOpen(true)}
                    searchQuery={searchQuery}
                  />
                </motion.div>
              )}

              {activeTab === 'analyze-project' && selectedProject && (
                <motion.div 
                  key="analyze-project"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <AnalyzeProject 
                    projects={projects}
                    selectedProject={selectedProject}
                    onUpdateProject={handleUpdateProject}
                    onSelectProjectByID={handleSelectProjectByID}
                    onNewProjectClick={() => setIsNewProjectModalOpen(true)}
                  />
                </motion.div>
              )}

              {activeTab === 'edit-project' && selectedProject && (
                <motion.div 
                  key="edit-project"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <EditProject 
                    projects={projects}
                    selectedProject={selectedProject}
                    onUpdateProject={handleUpdateProject}
                    onDeleteProject={handleDeleteProject}
                    onSaveAll={() => syncToLocalStorage(projects)}
                    setActiveTab={setActiveTab}
                  />
                </motion.div>
              )}

              {activeTab !== 'all-projects' && !selectedProject && (
                <div className="text-center py-20 text-on-surface-variant font-sans">
                  <p className="mb-4">No active initiative selected.</p>
                  <button 
                    onClick={() => setActiveTab('all-projects')}
                    className="px-6 py-2 bg-secondary text-[#101418] font-bold text-xs uppercase tracking-wider rounded-lg cursor-pointer"
                  >
                    Select an Initiative
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Interactive Creation Modal Component */}
      <NewProjectModal 
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
        onCreateProject={handleCreateProject}
      />
    </div>
  );
}
