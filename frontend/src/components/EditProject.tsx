import React, { useState, useEffect } from 'react';
import { Project, SourceDocument } from '../types';
import { 
  Building2, 
  Coins, 
  Brain, 
  Paperclip, 
  Trash2, 
  Download, 
  History, 
  RefreshCw, 
  Save,
  Plus,
  FileText,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EditProjectProps {
  projects: Project[];
  selectedProject: Project;
  onUpdateProject: (updated: Project) => void;
  onDeleteProject: (id: string) => void;
  onSaveAll: () => void;
  setActiveTab: (tab: 'all-projects' | 'analyze-project' | 'edit-project') => void;
}

export default function EditProject({ 
  projects, 
  selectedProject, 
  onUpdateProject, 
  onDeleteProject,
  onSaveAll,
  setActiveTab
}: EditProjectProps) {
  // Local editable state for form parameters
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [category, setCategory] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [summary, setSummary] = useState('');
  const [budget, setBudget] = useState<number>(0);
  const [contingency, setContingency] = useState<number>(0);
  const [manualRisk, setManualRisk] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [showToast, setShowToast] = useState(false);
  const [showAuditLogs, setShowAuditLogs] = useState(false);

  // Sync state with selected project
  useEffect(() => {
    if (selectedProject) {
      setName(selectedProject.name);
      setCompany(selectedProject.company);
      setCategory(selectedProject.category);
      setTargetDate(selectedProject.targetCompletionDate);
      setSummary(selectedProject.executiveSummary);
      setBudget(selectedProject.budget);
      setContingency(selectedProject.contingencyPct);
      setManualRisk(selectedProject.manualRiskOverride || 'Medium');
    }
  }, [selectedProject]);

  const handleSave = () => {
    onUpdateProject({
      ...selectedProject,
      name,
      company,
      category,
      targetCompletionDate: targetDate,
      executiveSummary: summary,
      budget,
      contingencyPct: contingency,
      manualRiskOverride: manualRisk,
      riskLevel: manualRisk
    });
    
    // Call top level save to update state
    onSaveAll();

    // Trigger sweet success feedback toast
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleDocumentDelete = (docId: string) => {
    const remainingDocs = selectedProject.sourceDocuments.filter(d => d.id !== docId);
    onUpdateProject({
      ...selectedProject,
      sourceDocuments: remainingDocs
    });
  };

  const handleAddDocument = () => {
    const docNames = ['Engineering_Feasibility_v5.pdf', 'Risk_Contingency_Matrix.xlsx', 'Procurement_Bids_Approved.docx'];
    const randomName = docNames[Math.floor(Math.random() * docNames.length)];
    const sizes = ['3.8 MB', '1.2 MB', '5.4 MB'];
    const randomSize = sizes[Math.floor(Math.random() * sizes.length)];
    
    const newDoc: SourceDocument = {
      id: `doc-${Date.now()}`,
      name: randomName,
      size: randomSize,
      uploadedAt: 'Uploaded Just Now'
    };

    onUpdateProject({
      ...selectedProject,
      sourceDocuments: [...selectedProject.sourceDocuments, newDoc]
    });
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className="fixed top-6 right-6 z-50 bg-secondary text-[#101418] px-6 py-4 rounded-xl font-sans text-xs uppercase tracking-wider font-bold shadow-2xl border border-secondary flex items-center gap-3"
          >
            <Brain className="w-5 h-5 animate-pulse text-[#101418]" />
            <span>Parameters Saved Successfully</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 text-on-surface-variant mb-2">
            <span className="font-sans text-xs font-semibold uppercase tracking-wider">Project ID: {selectedProject.id}</span>
            <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
            <span className="font-sans text-xs font-semibold text-secondary uppercase tracking-wider">
              {selectedProject.decision === 'DRAFT' ? 'Draft State' : 'Active Registry'}
            </span>
          </div>
          <h2 className="font-display text-3xl font-semibold text-on-surface">Edit Project Parameters</h2>
          <p className="font-sans text-sm text-on-surface-variant mt-1.5 max-w-2xl">
            Modify structural, financial, and risk data for the ongoing assessment. Changes will automatically trigger a partial re-evaluation of the risk matrix.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowAuditLogs(!showAuditLogs)}
            className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant font-sans text-xs uppercase tracking-wider font-semibold hover:bg-surface-container-high hover:text-on-surface transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <History className="w-4 h-4 text-secondary" />
            <span>Audit Trail</span>
          </button>
        </div>
      </div>

      {/* Audit Logs Sidebar Panel */}
      <AnimatePresence>
        {showAuditLogs && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card gradient-stroke rounded-xl p-5 border border-secondary/20 bg-surface-container-low/60 overflow-hidden text-xs text-on-surface-variant font-sans"
          >
            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-secondary uppercase tracking-wider text-xxs">System Security Audit Logs</span>
              <button onClick={() => setShowAuditLogs(false)} className="text-on-surface-variant hover:text-error p-1">Close</button>
            </div>
            <div className="space-y-2 font-mono text-[10px]">
              <div className="flex justify-between border-b border-outline-variant/30 pb-1.5">
                <span>[2026-07-03 10:13:31] - SYSTEM_BOOT_INTELLIGENCE_OK</span>
                <span className="text-primary">SECURE_HASH</span>
              </div>
              <div className="flex justify-between border-b border-outline-variant/30 pb-1.5">
                <span>[2026-07-03 09:41:00] - USER_HAMAIN30_LOADED_DRAFT_NX_2024</span>
                <span className="text-secondary">ACTIVE_EDIT</span>
              </div>
              <div className="flex justify-between">
                <span>[2026-07-02 18:22:15] - RISK_EVAL_RE_TRIGGERED_SUCCESS_78</span>
                <span className="text-primary">PASS</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (Span 8) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Section 1/3: Client & Basic Info */}
          <div className="glass-card rounded-xl p-6 relative">
            <div className="absolute inset-0 rounded-xl gradient-stroke"></div>
            
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-sm font-semibold text-on-surface flex items-center gap-2">
                <Building2 className="text-secondary w-5 h-5" />
                Client & Project Definition
              </h3>
              <span className="px-3 py-1 bg-surface-container-highest rounded-full text-2xs font-bold text-on-surface-variant border border-outline-variant">
                Section 1/3
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Project Name */}
              <div className="flex flex-col gap-2">
                <label className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant">Project Name</label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-lowest transition-all">
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-4 py-3" 
                  />
                </div>
              </div>

              {/* Client/Sponsor */}
              <div className="flex flex-col gap-2">
                <label className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant">Client/Sponsor</label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-lowest transition-all flex items-center pr-3">
                  <input 
                    type="text" 
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-4 py-3" 
                  />
                </div>
              </div>

              {/* Industry Sector */}
              <div className="flex flex-col gap-2">
                <label className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant">Industry Sector</label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-lowest transition-all pr-2">
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-4 py-3 cursor-pointer"
                  >
                    <option className="bg-surface text-on-surface" value="Infrastructure & Civil">Infrastructure & Civil</option>
                    <option className="bg-surface text-on-surface" value="Technology">Technology</option>
                    <option className="bg-surface text-on-surface" value="Energy Sector">Energy Sector</option>
                    <option className="bg-surface text-on-surface" value="Renewables">Renewables</option>
                    <option className="bg-surface text-on-surface" value="Supply Chain">Supply Chain</option>
                    <option className="bg-surface text-on-surface" value="Extraction">Extraction</option>
                  </select>
                </div>
              </div>

              {/* Target Completion Date */}
              <div className="flex flex-col gap-2">
                <label className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant">Target Completion Date</label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-lowest transition-all flex items-center pr-3">
                  <input 
                    type="date" 
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-4 py-3 [color-scheme:dark]" 
                  />
                </div>
              </div>

              {/* Executive Summary */}
              <div className="col-span-1 md:col-span-2 flex flex-col gap-2">
                <label className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant">Executive Summary</label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-lowest transition-all">
                  <textarea 
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-4 py-3 resize-none font-sans leading-relaxed"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2/3: Financial Parameters */}
          <div className="glass-card rounded-xl p-6 relative">
            <div className="absolute inset-0 rounded-xl gradient-stroke"></div>
            
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-sm font-semibold text-on-surface flex items-center gap-2">
                <Coins className="text-secondary w-5 h-5" />
                Financial Parameters
              </h3>
              <span className="px-3 py-1 bg-surface-container-highest rounded-full text-2xs font-bold text-on-surface-variant border border-outline-variant">
                Section 2/3
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Initial Budget DH */}
              <div className="flex flex-col gap-2">
                <label className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant">Initial Budget Est. (DH)</label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-lowest transition-all flex items-center pl-4">
                  <span className="text-on-surface-variant font-mono text-xs">DH</span>
                  <input 
                    type="number" 
                    value={budget}
                    onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-2 py-3 font-mono" 
                  />
                </div>
              </div>

              {/* Contingency % */}
              <div className="flex flex-col gap-2">
                <label className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant">Contingency Allocation (%)</label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-lowest transition-all flex items-center pr-4">
                  <input 
                    type="number" 
                    step="0.1"
                    value={contingency}
                    onChange={(e) => setContingency(parseFloat(e.target.value) || 0)}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-4 py-3 text-right font-mono" 
                  />
                  <span className="text-on-surface-variant font-mono text-xs ml-2">%</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column (Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Risk Assessment Override Panel */}
          <div className="glass-card rounded-xl p-6 relative">
            <div className="absolute inset-0 rounded-xl gradient-stroke"></div>
            
            <h3 className="font-display text-sm font-semibold text-on-surface mb-4 flex items-center gap-2">
              <Brain className="text-secondary w-5 h-5" />
              Risk Assessment
            </h3>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4 mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-sans text-xs text-on-surface-variant">Current AI Confidence</span>
                <span className="font-mono text-xs text-primary font-bold">{selectedProject.aiConfidence}%</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-1.5 mb-1">
                <div 
                  className="bg-primary h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: `${selectedProject.aiConfidence}%` }}
                ></div>
              </div>
              <p className="text-[10px] font-mono text-on-surface-variant mt-2 text-right">
                Last run: 2 hours ago
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant">
                  Manual Risk Override
                </label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setManualRisk('Low')}
                    className={`flex-1 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all duration-200 text-center cursor-pointer ${
                      manualRisk === 'Low'
                        ? 'border-primary bg-primary/10 text-primary font-bold'
                        : 'border-outline-variant text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    Low
                  </button>
                  <button 
                    onClick={() => setManualRisk('Medium')}
                    className={`flex-1 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all duration-200 text-center cursor-pointer ${
                      manualRisk === 'Medium'
                        ? 'border-secondary bg-secondary/10 text-secondary font-bold'
                        : 'border-outline-variant text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    Medium
                  </button>
                  <button 
                    onClick={() => setManualRisk('High')}
                    className={`flex-1 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all duration-200 text-center cursor-pointer ${
                      manualRisk === 'High'
                        ? 'border-error bg-error/10 text-error font-bold'
                        : 'border-outline-variant text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    High
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Document Management Panel */}
          <div className="glass-card rounded-xl p-6 relative flex-1 flex flex-col justify-between">
            <div className="absolute inset-0 rounded-xl gradient-stroke"></div>
            
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-sm font-semibold text-on-surface flex items-center gap-2">
                  <Paperclip className="text-on-surface-variant w-5 h-5" />
                  Source Documents
                </h3>
                <button 
                  onClick={handleAddDocument}
                  className="text-secondary hover:text-secondary/80 hover:bg-surface-container-high p-1 rounded-md transition-colors cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              {/* Documents List */}
              <div className="flex flex-col gap-3">
                {selectedProject.sourceDocuments.length === 0 ? (
                  <p className="text-xs text-on-surface-variant italic py-4 text-center">
                    No documents attached yet.
                  </p>
                ) : (
                  selectedProject.sourceDocuments.map((doc) => (
                    <div 
                      key={doc.id} 
                      className="flex items-center justify-between p-3 rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container-high transition-colors group"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-8 h-8 rounded bg-surface-container-highest flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-secondary" />
                        </div>
                        <div className="truncate text-left">
                          <p className="font-sans text-xs font-medium text-on-surface truncate max-w-[130px] sm:max-w-[200px]">
                            {doc.name}
                          </p>
                          <p className="text-[10px] font-mono text-on-surface-variant">
                            {doc.size} • {doc.uploadedAt}
                          </p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleDocumentDelete(doc.id)}
                        className="text-on-surface-variant hover:text-error transition-all duration-200 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Drag & Drop attachment spot */}
            <div 
              onClick={handleAddDocument}
              className="mt-4 border-2 border-dashed border-outline-variant hover:border-secondary rounded-lg p-6 flex flex-col items-center justify-center text-center bg-surface-container-lowest/50 hover:bg-surface-container-lowest transition-colors cursor-pointer group"
            >
              <Paperclip className="w-6 h-6 text-outline-variant group-hover:text-secondary mb-2 transition-colors" />
              <p className="font-sans text-xs font-medium text-on-surface-variant group-hover:text-on-surface transition-colors">
                Drag &amp; drop files to replace or add
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Fixed Action Bar at Bottom */}
      <div className="fixed bottom-0 right-0 md:left-64 left-0 bg-surface-container/90 backdrop-blur-xl border-t border-outline-variant p-4 z-40 flex justify-between items-center px-6 md:px-10">
        <button 
          onClick={() => onDeleteProject(selectedProject.id)}
          className="text-error hover:text-[#ff897d] transition-colors font-sans text-xs uppercase tracking-wider font-bold flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-error/10 cursor-pointer"
        >
          <Trash2 className="w-4 h-4 stroke-[2]" />
          <span>Delete Project</span>
        </button>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setActiveTab('analyze-project')}
            className="px-5 py-2.5 rounded-lg border border-[#1F3D34] bg-transparent text-primary font-sans text-xs uppercase tracking-wider font-semibold hover:bg-[#1F3D34]/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-secondary" />
            <span>Re-run AI Analysis</span>
          </button>
          
          <button 
            onClick={handleSave}
            className="px-8 py-2.5 rounded-lg bg-secondary text-[#101418] font-bold font-sans text-xs uppercase tracking-wider hover:bg-[#d4a059] hover:shadow-[0_0_15px_rgba(194,143,74,0.4)] transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Save className="w-4 h-4 stroke-[2]" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
