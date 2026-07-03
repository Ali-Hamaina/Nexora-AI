import React, { useState, useEffect } from 'react';
import { Project, RiskFactor } from '../types';
import { 
  Info, 
  UploadCloud, 
  Cpu, 
  TrendingUp, 
  AlertTriangle, 
  Ban, 
  Check, 
  Sparkles,
  BarChart3,
  RefreshCw,
  FileText,
  X,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Select from 'react-select';

interface AnalyzeProjectProps {
  projects: Project[];
  selectedProject: Project;
  onUpdateProject: (updated: Project) => void;
  onSelectProjectByID: (id: string) => void;
  onNewProjectClick: () => void;
}

export default function AnalyzeProject({ 
  projects, 
  selectedProject, 
  onUpdateProject,
  onSelectProjectByID,
  onNewProjectClick
}: AnalyzeProjectProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [analysedFactors, setAnalysedFactors] = useState<RiskFactor[]>([]);
  const [localSuccessRate, setLocalSuccessRate] = useState<number>(78);
  const projectOptions = projects.map(project => ({
    value: project.id,
    label: `${project.company} — ${project.id} (${project.name})`,
    project
  }));
  const selectedProjectOption = projectOptions.find(option => option.value === selectedProject.id) || null;

  // Sync state whenever the selected project changes
  useEffect(() => {
    if (selectedProject) {
      setAnalysedFactors(selectedProject.riskFactors || []);
      setLocalSuccessRate(selectedProject.successRate || 75);
    }
  }, [selectedProject]);

  // Handle factor updates dynamically
  const handleFactorChange = (index: number, newValue: number) => {
    const updated = [...analysedFactors];
    updated[index] = { ...updated[index], value: newValue };
    setAnalysedFactors(updated);

    // Dynamic Success Rate Calculation:
    // Risks reduce success rate, mitigators increase it!
    let totalRiskModifier = 0;
    updated.forEach(factor => {
      if (factor.type === 'risk') {
        totalRiskModifier += (factor.value * 0.4); // higher risk decreases success
      } else {
        totalRiskModifier -= (factor.value * 0.3); // mitigators offset risks
      }
    });

    // Baseline calculation
    let calculatedRate = Math.round(95 - totalRiskModifier);
    calculatedRate = Math.max(10, Math.min(99, calculatedRate)); // bound between 10% and 99%
    setLocalSuccessRate(calculatedRate);

    // Save state back to the active project
    onUpdateProject({
      ...selectedProject,
      successRate: calculatedRate,
      riskFactors: updated,
      // Adjust decision recommendations automatically if not DRAFT or manually overrode
      decision: calculatedRate >= 70 ? 'GO' : 'NO-GO',
      riskLevel: calculatedRate >= 80 ? 'Low' : calculatedRate >= 55 ? 'Medium' : calculatedRate >= 35 ? 'High' : 'Critical'
    });
  };

  const calculateAnalysis = (factors: RiskFactor[]) => {
    const risks = factors.filter(factor => factor.type === 'risk');
    const mitigations = factors.filter(factor => factor.type === 'mitigating');
    const avgRisk = risks.length ? risks.reduce((sum, factor) => sum + factor.value, 0) / risks.length : 45;
    const avgMitigation = mitigations.length ? mitigations.reduce((sum, factor) => sum + factor.value, 0) / mitigations.length : 60;
    const budgetPressure = selectedProject.budget > 10_000_000 ? 8 : selectedProject.budget > 5_000_000 ? 4 : 0;
    const schedulePressure = selectedProject.estDurationMonths > 18 ? 7 : selectedProject.estDurationMonths > 12 ? 3 : 0;
    const documentPenalty = factors.some(factor => factor.name.toLowerCase().includes('document') && factor.value < 55) ? 8 : 0;
    const successRate = Math.round(Math.max(15, Math.min(98, 88 - avgRisk * 0.42 + avgMitigation * 0.28 - budgetPressure - schedulePressure - documentPenalty)));
    const aiConfidence = Math.round(Math.max(65, Math.min(96, 70 + factors.length * 3 + Math.abs(avgMitigation - avgRisk) * 0.12)));
    const decision: 'GO' | 'NO-GO' = successRate >= 70 ? 'GO' : 'NO-GO';
    const riskLevel: Project['riskLevel'] = successRate >= 80 ? 'Low' : successRate >= 55 ? 'Medium' : successRate >= 35 ? 'High' : 'Critical';
    return { successRate, aiConfidence, decision, riskLevel };
  };

  // Run deterministic AI analysis
  const runAIAnalysis = () => {
    setIsAnalyzing(true);
    let step = 0;
    const interval = setInterval(() => {
      step += 10;
      if (step >= 100) {
        clearInterval(interval);
        setIsAnalyzing(false);
        const analysis = calculateAnalysis(analysedFactors);
        setLocalSuccessRate(analysis.successRate);

        onUpdateProject({
          ...selectedProject,
          ...analysis,
          riskFactors: analysedFactors,
          executiveSummary: `${selectedProject.executiveSummary} Analysis refreshed with weighted risk, mitigation, budget, schedule, and document-quality signals.`
        });
      }
    }, 150);
  };
  const analyzeExcelFile = async (file: File) => {
    setUploadedFileName(file.name);
    setUploadError(null);
    setUploadProgress(15);
    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      setUploadProgress(45);
      const response = await fetch('/api/analyze-excel', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Excel analysis failed');
      const { updatedProject } = await response.json();
      setUploadProgress(85);

      const nextProject: Project = {
        ...selectedProject,
        ...updatedProject,
        id: selectedProject.id,
        date: selectedProject.date,
        targetCompletionDate: selectedProject.targetCompletionDate,
        sourceDocuments: [...(selectedProject.sourceDocuments || []), ...(updatedProject.sourceDocuments || [])]
      };

      setAnalysedFactors(nextProject.riskFactors || []);
      setLocalSuccessRate(nextProject.successRate);
      onUpdateProject(nextProject);
      setUploadProgress(100);
      setTimeout(() => setUploadProgress(null), 700);
    } catch (error) {
      console.error(error);
      setUploadError('Impossible d’analyser ce fichier Excel. Vérifiez le format fiche projet client.');
      setUploadProgress(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Drag and Drop Excel uploads
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      analyzeExcelFile(files[0]);
    }
  };

  // Custom AI summary text depending on success rate
  const aiRecommendationText = selectedProject.decision === 'GO' 
    ? "System detects excellent alignment and healthy contingency buffers. Key project components show low risk thresholds. Recommended to proceed with planned allocation."
    : "System detects critical schedule and cost overrun risks. Sub-phases have deep structural dependencies that exceed tolerance limits. Proceeding is highly discouraged without parameter re-negotiations.";

  return (
    <div className="space-y-6">
      {/* View Title */}
      <div className="mb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-on-surface mb-2">Analyze Project</h2>
          <p className="font-sans text-sm text-on-surface-variant">
            Upload project data to generate AI-driven risk assessments and predictive analytics.
          </p>
        </div>
        <button
          onClick={onNewProjectClick}
          className="bg-secondary text-[#101418] px-4 py-2 rounded-lg font-sans text-xs uppercase tracking-wider font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Main Grid: Left inputs vs Right dynamic metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Project details card */}
          <div className="glass-card gradient-stroke rounded-xl p-6">
            <h3 className="font-display text-sm font-semibold text-on-surface mb-6 flex items-center gap-2">
              <Info className="text-secondary w-5 h-5" />
              Project Selection & Details
            </h3>

            <div className="space-y-4">
              {/* Select Project Dropdown */}
              <div>
                <label className="block font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant mb-2">
                  Select Project to Load
                </label>
                <Select
                  value={selectedProjectOption}
                  onChange={(option) => option && onSelectProjectByID(option.value)}
                  options={projectOptions}
                  placeholder="Search all projects..."
                  isSearchable
                  className="text-xs"
                  classNamePrefix="nexora-select"
                  styles={{
                    control: (base, state) => ({
                      ...base,
                      minHeight: 46,
                      backgroundColor: 'rgba(20, 24, 28, 0.75)',
                      borderColor: state.isFocused ? '#C28F4A' : 'rgba(194, 143, 74, 0.25)',
                      boxShadow: state.isFocused ? '0 0 0 1px rgba(194, 143, 74, 0.35)' : 'none',
                      borderRadius: 8,
                      cursor: 'pointer'
                    }),
                    menu: (base) => ({ ...base, backgroundColor: '#14181c', border: '1px solid rgba(194,143,74,0.25)', zIndex: 50 }),
                    option: (base, state) => ({
                      ...base,
                      backgroundColor: state.isFocused ? 'rgba(194,143,74,0.18)' : '#14181c',
                      color: state.isSelected ? '#C28F4A' : '#E6E1E5',
                      cursor: 'pointer'
                    }),
                    singleValue: (base) => ({ ...base, color: '#E6E1E5' }),
                    input: (base) => ({ ...base, color: '#E6E1E5' }),
                    placeholder: (base) => ({ ...base, color: '#9CA3AF' })
                  }}
                />
              </div>

              {/* Client Name Input */}
              <div>
                <label className="block font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant mb-2">
                  Client / Sponsor
                </label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-low transition-all">
                  <input
                    type="text"
                    disabled
                    value={selectedProject.company}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-4 py-3 opacity-80"
                  />
                </div>
              </div>

              {/* Project Code */}
              <div>
                <label className="block font-sans text-xs uppercase tracking-wider font-semibold text-on-surface-variant mb-2">
                  Project Code / Name
                </label>
                <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-low transition-all">
                  <input
                    type="text"
                    disabled
                    value={`${selectedProject.id} - ${selectedProject.name}`}
                    className="w-full bg-transparent border-none outline-none text-xs text-on-surface px-4 py-3 opacity-80"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Drag & Drop File Upload Card */}
       

          {/* Run Analysis CTA */}
          <button
            onClick={runAIAnalysis}
            disabled={isAnalyzing}
            className="w-full bg-secondary hover:bg-secondary/90 text-[#101418] py-4 rounded-xl font-display text-xs uppercase tracking-wider font-bold transition-all duration-300 shadow-[0_0_15px_rgba(194,143,74,0.3)] hover:shadow-[0_0_20px_rgba(194,143,74,0.5)] flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Cpu className="w-5 h-5 stroke-[2.5]" />
            )}
            <span>{isAnalyzing ? 'Processing Predictive Logic...' : 'Run AI Analysis'}</span>
          </button>
        </div>

        {/* Right Column (Span 7) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Top Row: Success gauge & Overall Risk level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Probability of Success */}
            <div className="glass-card gradient-stroke rounded-xl p-6 relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-32 h-32 bg-secondary/10 rounded-full blur-2xl"></div>
              
              <h3 className="font-sans text-2xs uppercase tracking-widest font-bold text-on-surface-variant mb-4">
                Probability of Success
              </h3>
              
              <div className="flex items-end gap-4">
                <span className="font-display text-5xl font-bold text-secondary">
                  {localSuccessRate}%
                </span>
                <div className="flex items-center text-primary font-sans text-xs mb-2 bg-primary/10 px-2.5 py-1 rounded border border-primary/20">
                  <TrendingUp className="w-3.5 h-3.5 mr-1" />
                  +12% vs avg
                </div>
              </div>

              {/* Minimalist Sparkline Representation */}
              <div className="mt-6 h-12 w-full flex items-end gap-1 opacity-60">
                <div className="w-1/6 bg-surface-container-highest h-2 rounded-t-sm"></div>
                <div className="w-1/6 bg-surface-container-highest h-3 rounded-t-sm"></div>
                <div className="w-1/6 bg-surface-container-highest h-5 rounded-t-sm"></div>
                <div className="w-1/6 bg-surface-container-highest h-4 rounded-t-sm"></div>
                <div className="w-1/6 bg-secondary/50 h-8 rounded-t-sm"></div>
                <div className="w-1/6 bg-secondary h-11 rounded-t-sm shadow-[0_0_8px_rgba(245,188,114,0.5)]"></div>
              </div>
            </div>

            {/* Risk Level card */}
            <div className="glass-card gradient-stroke rounded-xl p-6 relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-32 h-32 bg-error/10 rounded-full blur-2xl"></div>
              
              <h3 className="font-sans text-2xs uppercase tracking-widest font-bold text-on-surface-variant mb-4">
                Overall Risk Level
              </h3>

              <div className="flex items-center justify-between mb-4">
                <span className={`font-display text-3xl font-bold ${
                  selectedProject.riskLevel === 'Low' ? 'text-primary' : selectedProject.riskLevel === 'Medium' ? 'text-secondary' : 'text-error'
                }`}>
                  {selectedProject.riskLevel}
                </span>
                <AlertTriangle className={`w-10 h-10 ${
                  selectedProject.riskLevel === 'Low' ? 'text-primary' : selectedProject.riskLevel === 'Medium' ? 'text-secondary' : 'text-error'
                }`} />
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <span className="px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface-variant font-sans text-2xs font-semibold">
                  Budget: {selectedProject.budget > 100000000 ? 'High' : 'Moderate'}
                </span>
                <span className={`px-2.5 py-1 rounded-full font-sans text-2xs font-semibold border ${
                  selectedProject.successRate < 70 
                    ? 'bg-error/20 text-error border-error/30' 
                    : 'bg-primary/20 text-primary border-primary/30'
                }`}>
                  Schedule: {selectedProject.successRate < 70 ? 'Critical' : 'Stable'}
                </span>
              </div>
            </div>
          </div>

          {/* Middle Row: AI Recommendation block & Estimates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* AI recommendation block */}
            <div className={`glass-card gradient-stroke rounded-xl p-5 md:col-span-2 flex flex-col justify-center border ${
              selectedProject.decision === 'GO' 
                ? 'bg-primary/5 border-primary/20' 
                : 'bg-error/5 border-error/20'
            }`}>
              <h3 className="font-sans text-2xs uppercase tracking-widest font-bold text-on-surface-variant mb-2">
                AI Recommendation
              </h3>
              <div className="flex items-center gap-3 mb-2">
                <span className={`font-display text-2xl font-black tracking-wide ${
                  selectedProject.decision === 'GO' ? 'text-primary' : 'text-error'
                }`}>
                  {selectedProject.decision === 'GO' ? 'GO (APPROVE)' : 'NO-GO (REJECT)'}
                </span>
                {selectedProject.decision === 'GO' ? (
                  <Check className="text-primary w-6 h-6 stroke-[3]" />
                ) : (
                  <Ban className="text-error w-6 h-6 stroke-[3]" />
                )}
              </div>
              <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                {aiRecommendationText}
              </p>
            </div>

            {/* Estimates Cards Column */}
            <div className="glass-card gradient-stroke rounded-xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-sans text-2xs uppercase tracking-widest font-bold text-on-surface-variant mb-1">
                  Est. Duration
                </h3>
                <p className="font-display text-lg font-semibold text-on-surface">
                  {selectedProject.estDurationMonths} Months
                </p>
              </div>

              <div className="h-px w-full bg-outline-variant/30 my-2"></div>

              <div>
                <h3 className="font-sans text-2xs uppercase tracking-widest font-bold text-on-surface-variant mb-1">
                  Est. Cost
                </h3>
                <p className="font-display text-lg font-semibold text-on-surface">
                  {selectedProject.estCostMillions}M DH
                </p>
              </div>
            </div>
          </div>

          {/* Interactive SHAP Explanation Card */}
          <div className="glass-card gradient-stroke rounded-xl p-6 flex-1">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-md font-semibold text-on-surface">
                Interactive Risk Impact Factors
              </h3>
              <div className="flex items-center gap-1 text-on-surface-variant font-sans text-xxs bg-surface-container px-2 py-1 rounded">
                <Sparkles className="w-3.5 h-3.5 text-secondary" />
                <span>Adjust slider to model predictive outcomes</span>
              </div>
            </div>

            <div className="space-y-6">
              {analysedFactors.map((factor, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-sans">
                    <span className="text-on-surface font-medium">{factor.name}</span>
                    <span className={`font-mono font-bold ${
                      factor.type === 'risk' ? 'text-error' : 'text-primary'
                    }`}>
                      {factor.type === 'risk' ? `+${factor.value}% Risk` : `-${factor.value}% Offset (Mitigating)`}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Slider Input */}
                    <input 
                      type="range"
                      min="10"
                      max="95"
                      value={factor.value}
                      onChange={(e) => handleFactorChange(index, parseInt(e.target.value))}
                      className="w-full accent-secondary h-1 cursor-pointer bg-surface-container-highest rounded"
                    />
                    
                    {/* Visual Bar representation */}
                    <div className="w-32 bg-surface-container-highest rounded-full h-2 overflow-hidden hidden sm:block">
                      <div 
                        className={`h-full rounded-full transition-all duration-200 ${
                          factor.type === 'risk' ? 'bg-error' : 'bg-primary'
                        }`} 
                        style={{ width: `${factor.value}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

