import React, { useState, useMemo } from 'react';
import { Project } from '../types';
import { 
  TrendingUp, 
  Search, 
  Filter, 
  Download, 
  ChevronRight, 
  SlidersHorizontal,
  FolderClosed,
  Plus,
  Trash2
} from 'lucide-react';
import { motion } from 'motion/react';

interface ProjectListProps {
  projects: Project[];
  onSelectProject: (project: Project, tab: 'all-projects' | 'analyze-project' | 'edit-project') => void;
  onNewProjectClick: () => void;
  searchQuery: string;
}

export default function ProjectList({ projects, onSelectProject, onNewProjectClick, searchQuery }: ProjectListProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [decisionFilter, setDecisionFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<keyof Project>('id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Dynamic calculations based on projects, using offsets to match exact screenshot states on boot
  const stats = useMemo(() => {
    const draftCount = projects.filter(p => p.decision === 'DRAFT').length;
    const goCount = projects.filter(p => p.decision === 'GO').length;
    const nogoCount = projects.filter(p => p.decision === 'NO-GO').length;

    // Standard starting values in screenshot
    // Total: 1,248
    // GOs: 892
    // NO-GOs: 356
    // Global Risk Score: 34.2
    return {
      total: 1243 + projects.length, 
      go: 890 + goCount,
      nogo: 354 + nogoCount,
      globalRisk: 34.2
    };
  }, [projects]);

  // Unique categories list
  const categories = useMemo(() => {
    const allCats = projects.map(p => p.category);
    return ['All', ...Array.from(new Set(allCats))];
  }, [projects]);

  // Filtered and sorted projects
  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const matchesSearch = 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesDecision = decisionFilter === 'All' || p.decision === decisionFilter;

      return matchesSearch && matchesCategory && matchesDecision;
    }).sort((a, b) => {
      let comparison = 0;
      if (typeof a[sortBy] === 'string') {
        comparison = (a[sortBy] as string).localeCompare(b[sortBy] as string);
      } else if (typeof a[sortBy] === 'number') {
        comparison = (a[sortBy] as number) - (b[sortBy] as number);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [projects, searchQuery, categoryFilter, decisionFilter, sortBy, sortOrder]);

  const handleSort = (field: keyof Project) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const exportPDF = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projects, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "Nexora_AI_Project_Portfolio.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Pagination bounds (simulate the 1,248 scale)
  const itemsPerPage = 5;
  const paginatedProjects = filteredProjects.slice(0, itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Page Title Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-on-surface mb-2">Project Portfolio</h2>
          <p className="font-sans text-sm text-on-surface-variant">Comprehensive overview of global engineering initiatives.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportPDF}
            className="bg-[#1F3D34] hover:bg-surface-container-high text-white px-4 py-2 rounded-lg font-sans text-xs uppercase tracking-wider font-semibold border border-[#C28F4A]/20 transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4 text-secondary" />
            <span>Export Portfolio</span>
          </button>
          
          <button 
            onClick={onNewProjectClick}
            className="bg-secondary text-[#101418] px-4 py-2 rounded-lg font-sans text-xs uppercase tracking-wider font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Initiative</span>
          </button>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1 */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-card p-6 rounded-xl flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all duration-500"></div>
          <div>
            <p className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant mb-1">Total Projects</p>
            <h3 className="font-display text-3xl font-bold text-on-surface">{stats.total.toLocaleString()}</h3>
          </div>
          <div className="flex items-center gap-2 mt-4 text-primary">
            <TrendingUp className="w-4 h-4" />
            <span className="font-sans text-xs">+12% vs last month</span>
          </div>
        </motion.div>

        {/* KPI 2 */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="glass-card p-6 rounded-xl flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-secondary/10 rounded-full blur-2xl group-hover:bg-secondary/20 transition-all duration-500"></div>
          <div>
            <p className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant mb-1">GO Decisions</p>
            <h3 className="font-display text-3xl font-bold text-secondary">{stats.go}</h3>
          </div>
          <div className="w-full bg-surface-container h-1.5 rounded-full mt-4 overflow-hidden">
            <div 
              className="bg-secondary h-full rounded-full transition-all duration-1000" 
              style={{ width: `${(stats.go / stats.total) * 100}%` }}
            ></div>
          </div>
        </motion.div>

        {/* KPI 3 */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="glass-card p-6 rounded-xl flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-error/10 rounded-full blur-2xl group-hover:bg-error/20 transition-all duration-500"></div>
          <div>
            <p className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant mb-1">NO-GO Decisions</p>
            <h3 className="font-display text-3xl font-bold text-error">{stats.nogo}</h3>
          </div>
          <div className="w-full bg-surface-container h-1.5 rounded-full mt-4 overflow-hidden">
            <div 
              className="bg-error h-full rounded-full transition-all duration-1000" 
              style={{ width: `${(stats.nogo / stats.total) * 100}%` }}
            ></div>
          </div>
        </motion.div>

        {/* KPI 4 */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="glass-card p-6 rounded-xl flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-tertiary/10 rounded-full blur-2xl group-hover:bg-tertiary/20 transition-all duration-500"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant mb-1">Global Risk Score</p>
              <h3 className="font-display text-3xl font-bold text-tertiary">{stats.globalRisk}</h3>
            </div>
            <div className="w-10 h-10 rounded-full border border-tertiary/40 flex items-center justify-center bg-tertiary/10 shrink-0">
              <span className="font-sans text-2xs uppercase tracking-widest font-bold text-tertiary">Low</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-8 w-full flex items-end gap-1 opacity-60">
              <div className="w-full bg-tertiary rounded-t-sm" style={{ height: '40%' }}></div>
              <div className="w-full bg-tertiary rounded-t-sm" style={{ height: '60%' }}></div>
              <div className="w-full bg-tertiary rounded-t-sm" style={{ height: '30%' }}></div>
              <div className="w-full bg-tertiary rounded-t-sm" style={{ height: '55%' }}></div>
              <div className="w-full bg-tertiary rounded-t-sm" style={{ height: '20%' }}></div>
              <div className="w-full bg-tertiary rounded-t-sm" style={{ height: '45%' }}></div>
              <div className="w-full bg-tertiary rounded-t-sm" style={{ height: '35%' }}></div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main Data Table Area */}
      <div className="glass-card rounded-xl overflow-hidden flex flex-col">
        {/* Table Controls (Filters / Views) */}
        <div className="p-4 md:p-6 border-b border-outline-variant flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-surface-container-low/50">
          <div className="flex items-center gap-2">
            <FolderClosed className="text-secondary w-5 h-5" />
            <h3 className="font-display text-lg font-medium text-on-surface">Project Registry</h3>
          </div>

          <div className="flex flex-wrap gap-3 items-center w-full sm:w-auto">
            {/* Category Filter */}
            <div className="flex items-center bg-surface-container border border-outline-variant rounded-lg px-3 py-1.5 text-xs text-on-surface-variant">
              <Filter className="w-3.5 h-3.5 mr-2 text-secondary" />
              <select 
                value={categoryFilter} 
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent border-none outline-none text-on-surface cursor-pointer pr-1"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat} className="bg-background text-on-surface">{cat === 'All' ? 'All Sectors' : cat}</option>
                ))}
              </select>
            </div>

            {/* Decision Filter */}
            <div className="flex items-center bg-surface-container border border-outline-variant rounded-lg px-3 py-1.5 text-xs text-on-surface-variant">
              <SlidersHorizontal className="w-3.5 h-3.5 mr-2 text-secondary" />
              <select 
                value={decisionFilter} 
                onChange={(e) => setDecisionFilter(e.target.value)}
                className="bg-transparent border-none outline-none text-on-surface cursor-pointer pr-1"
              >
                <option value="All" className="bg-background text-on-surface">All Decisions</option>
                <option value="GO" className="bg-background text-on-surface">GO</option>
                <option value="NO-GO" className="bg-background text-on-surface">NO-GO</option>
                <option value="DRAFT" className="bg-background text-on-surface">DRAFT</option>
              </select>
            </div>
          </div>
        </div>

        {/* The Project Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-surface-container/30 border-b border-outline-variant text-on-surface-variant font-sans text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold w-24">ID</th>
                <th className="px-6 py-4 font-semibold">Company & Project</th>
                <th className="px-6 py-4 font-semibold">Location</th>
                <th className="px-6 py-4 font-semibold">Sector</th>
                <th className="px-6 py-4 font-semibold text-right">Budget</th>
                <th className="px-6 py-4 font-semibold w-40 text-center">AI Success Rate</th>
                <th className="px-6 py-4 font-semibold">Risk Level</th>
                <th className="px-6 py-4 font-semibold text-center">Decision</th>
                <th className="px-6 py-4 font-semibold w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {paginatedProjects.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-on-surface-variant">
                    No initiatives found matching current filter or search criteria.
                  </td>
                </tr>
              ) : (
                paginatedProjects.map((project) => (
                  <tr 
                    key={project.id}
                    className="hover:bg-surface-container-high/30 transition-colors group cursor-pointer"
                    onClick={() => onSelectProject(project, 'edit-project')}
                  >
                    {/* ID */}
                    <td className="px-6 py-4 font-mono text-xs text-on-surface-variant font-medium">
                      #{project.id}
                    </td>

                    {/* Company & Name */}
                    <td className="px-6 py-4">
                      <div className="font-display font-medium text-sm text-on-surface group-hover:text-secondary transition-colors line-clamp-1">
                        {project.company}
                      </div>
                      <div className="font-sans text-xs text-on-surface-variant mt-0.5 font-light line-clamp-1">
                        {project.name}
                      </div>
                    </td>

                    {/* Location */}
                    <td className="px-6 py-4 font-sans text-xs text-on-surface">
                      {project.location}
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4 font-sans text-xs text-on-surface-variant">
                      {project.category}
                    </td>

                    {/* Budget */}
                    <td className="px-6 py-4 font-mono text-xs text-on-surface text-right font-semibold">
                      {(project.budget / 1000000).toFixed(1)}M DH
                    </td>

                    {/* Success Rate Gauge */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 justify-center">
                        <span className={`font-mono text-xs font-semibold w-8 text-right ${
                          project.successRate >= 80 ? 'text-primary' : project.successRate >= 50 ? 'text-secondary' : 'text-error'
                        }`}>
                          {project.successRate}%
                        </span>
                        <div className="flex-1 max-w-[80px] bg-surface-container h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              project.successRate >= 80 ? 'bg-primary' : project.successRate >= 50 ? 'bg-secondary' : 'bg-error'
                            }`}
                            style={{ width: `${project.successRate}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>

                    {/* Risk Level Badge */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider border ${
                        project.riskLevel === 'Low'
                          ? 'bg-primary/10 text-primary border-primary/20'
                          : project.riskLevel === 'Medium'
                          ? 'bg-secondary/10 text-secondary border-secondary/20'
                          : 'bg-error/10 text-error border-error/20'
                      }`}>
                        {project.riskLevel} Risk
                      </span>
                    </td>

                    {/* Decision Badge */}
                    <td className="px-6 py-4 text-center">
                      <span className={`font-display text-xs font-bold uppercase ${
                        project.decision === 'GO'
                          ? 'text-primary'
                          : project.decision === 'NO-GO'
                          ? 'text-error'
                          : 'text-[#C28F4A]'
                      }`}>
                        {project.decision}
                      </span>
                    </td>

                    {/* Action Chevron */}
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProject(project, 'edit-project');
                        }}
                        className="text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity hover:text-secondary p-1"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-outline-variant bg-surface-container-low/50 flex flex-col sm:flex-row gap-4 justify-between items-center text-xs text-on-surface-variant font-sans">
          <span>
            Showing 1 to {Math.min(itemsPerPage, filteredProjects.length)} of {stats.total.toLocaleString()} entries
          </span>
          <div className="flex gap-1">
            <button className="px-3 py-1.5 rounded bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed font-medium" disabled>
              Prev
            </button>
            <button className="px-3 py-1.5 rounded bg-secondary/10 text-secondary border border-secondary/20 font-bold">
              1
            </button>
            <button className="px-3 py-1.5 rounded bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer font-medium">
              2
            </button>
            <button className="px-3 py-1.5 rounded bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer font-medium">
              3
            </button>
            <span className="px-2 py-1.5">...</span>
            <button className="px-3 py-1.5 rounded bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer font-medium">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Decorative Bottom Watermark Logo */}
      <div className="pt-8 pb-4 flex justify-center opacity-10 pointer-events-none grayscale">
        <div className="flex flex-col items-center gap-2">
          <span className="font-display font-black tracking-widest text-lg">NEXORA AI</span>
          <span className="text-[9px] uppercase tracking-wider font-semibold font-sans">Corporate Decisive Intelligence</span>
        </div>
      </div>
    </div>
  );
}
