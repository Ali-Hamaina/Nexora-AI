import React, { useState } from 'react';
import { Project } from '../types';
import { X, Plus, AlertCircle, UploadCloud, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (project: Project) => void;
}

type Fiche = {
  ville: string;
  secteur: string;
  formeJuridique: string;
  chiffreAffaires: number;
  capitalSocial: number;
  nombreEmployes: number;
  anneesExperience: number;
  typeMission: string;
  categorieProjet: string;
  budgetInitial: number;
  dureePrevue: number;
  complexite: number;
  innovation: number;
  urgence: number;
  documentsComplets: string;
  risqueFinancier: number;
  risqueTechnique: number;
  risqueJuridique: number;
  risqueOperationnel: number;
  risqueRh: number;
  risqueEnvironnemental: number;
  indiceStabiliteClient: number;
  indiceFiabiliteDocuments: number;
};

const emptyFiche: Fiche = {
  ville: '',
  secteur: '',
  formeJuridique: '',
  chiffreAffaires: 0,
  capitalSocial: 0,
  nombreEmployes: 0,
  anneesExperience: 0,
  typeMission: '',
  categorieProjet: '',
  budgetInitial: 0,
  dureePrevue: 0,
  complexite: 1,
  innovation: 1,
  urgence: 1,
  documentsComplets: 'Non',
  risqueFinancier: 1,
  risqueTechnique: 1,
  risqueJuridique: 1,
  risqueOperationnel: 1,
  risqueRh: 1,
  risqueEnvironnemental: 1,
  indiceStabiliteClient: 0,
  indiceFiabiliteDocuments: 0
};

const numFields = new Set<keyof Fiche>([
  'chiffreAffaires', 'capitalSocial', 'nombreEmployes', 'anneesExperience', 'budgetInitial',
  'dureePrevue', 'complexite', 'innovation', 'urgence', 'risqueFinancier', 'risqueTechnique',
  'risqueJuridique', 'risqueOperationnel', 'risqueRh', 'risqueEnvironnemental',
  'indiceStabiliteClient', 'indiceFiabiliteDocuments'
]);

export default function NewProjectModal({ isOpen, onClose, onCreateProject }: NewProjectModalProps) {
  const [fiche, setFiche] = useState<Fiche>(emptyFiche);
  const [analysisResult, setAnalysisResult] = useState<Partial<Project> | null>(null);
  const [uploadFileName, setUploadFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  const updateFiche = (key: keyof Fiche, value: string) => {
    setFiche(prev => ({ ...prev, [key]: numFields.has(key) ? Number(value) || 0 : value }));
  };

  const handleExcelUpload = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    setUploadFileName(file.name);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/analyze-excel', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Excel analysis failed');
      const { updatedProject, fiche: importedFiche } = await response.json();
      setAnalysisResult(updatedProject);
      if (importedFiche) setFiche(prev => ({ ...prev, ...importedFiche }));
    } catch (error) {
      console.error(error);
      setUploadError('Impossible d�analyser ce fichier Excel. Utilisez une fiche projet client valide.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fiche.ville || !fiche.secteur || !fiche.typeMission || !fiche.categorieProjet || !fiche.budgetInitial) return;

    const id = `NX-${Math.floor(1000 + Math.random() * 9000)}`;
    const newProject: Project = {
      id,
      name: `${fiche.typeMission} - ${fiche.secteur}`,
      company: fiche.formeJuridique || 'Client import�',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      location: fiche.ville,
      category: fiche.categorieProjet,
      budget: fiche.budgetInitial,
      contingencyPct: analysisResult?.contingencyPct ?? 10,
      successRate: analysisResult?.successRate ?? 50,
      riskLevel: analysisResult?.riskLevel ?? 'Medium',
      decision: analysisResult?.decision ?? 'DRAFT',
      aiConfidence: analysisResult?.aiConfidence ?? 70,
      estDurationMonths: analysisResult?.estDurationMonths ?? fiche.dureePrevue,
      estCostMillions: analysisResult?.estCostMillions ?? Math.round((fiche.budgetInitial / 1_000_000) * 100) / 100,
      executiveSummary: analysisResult?.executiveSummary ?? `Fiche projet client: ${fiche.typeMission}, ${fiche.secteur}, ${fiche.ville}.`,
      targetCompletionDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      sourceDocuments: analysisResult?.sourceDocuments ?? [],
      riskFactors: analysisResult?.riskFactors ?? [
        { name: 'Risque financier', value: fiche.risqueFinancier * 20, type: 'risk' },
        { name: 'Risque technique', value: fiche.risqueTechnique * 20, type: 'risk' },
        { name: 'Stabilit� client', value: fiche.indiceStabiliteClient, type: 'mitigating' },
        { name: 'Fiabilit� documents', value: fiche.indiceFiabiliteDocuments, type: 'mitigating' }
      ]
    };

    onCreateProject(newProject);
    onClose();
    setFiche(emptyFiche);
    setAnalysisResult(null);
    setUploadFileName(null);
    setUploadError(null);
  };

  const field = (label: string, key: keyof Fiche, type: 'text' | 'number' = 'text') => (
    <div className="space-y-1">
      <label className="block text-on-surface-variant uppercase tracking-wider font-semibold">{label}</label>
      <div className="input-glow rounded-lg border border-outline-variant bg-surface-container-lowest transition-all">
        <input
          type={type}
          value={fiche[key]}
          onChange={(e) => updateFiche(key, e.target.value)}
          className="w-full bg-transparent border-none outline-none text-on-surface px-4 py-3"
        />
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-3xl max-h-[92vh] bg-[#14181c] border border-outline-variant rounded-xl overflow-hidden shadow-2xl relative">
        <div className="px-6 py-4 border-b border-outline-variant/50 flex justify-between items-center bg-surface-container-low/50">
          <h3 className="font-display text-md font-semibold text-secondary flex items-center gap-2"><Plus className="w-5 h-5 text-secondary" />Launch New Initiative</h3>
          <button onClick={onClose} className="text-on-surface-variant hover:text-error p-1 rounded-md transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 font-sans text-xs overflow-y-auto max-h-[82vh]">
          <div className="rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest p-4">
            <input id="new-project-excel-upload" type="file" accept=".xlsx,.xls" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) handleExcelUpload(file); event.currentTarget.value = ''; }} />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3"><UploadCloud className="w-5 h-5 text-secondary mt-0.5" /><div><p className="text-on-surface font-semibold uppercase tracking-wider">Import Excel Fiche Projet Client</p><p className="text-on-surface-variant mt-1">Displays only fields from the fiche. Analysis details hidden.</p>{uploadFileName && <p className="text-secondary mt-1 truncate max-w-xs">{uploadFileName}</p>}</div></div>
              <label htmlFor="new-project-excel-upload" className="px-4 py-2 rounded-lg bg-[#1F3D34] text-white border border-secondary/30 font-bold uppercase tracking-wider cursor-pointer hover:bg-primary-container flex items-center gap-2 justify-center">{isUploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}<span>{isUploading ? 'Importing' : 'Upload File'}</span></label>
            </div>
            {uploadError && <div className="mt-3 flex items-center gap-2 text-error bg-error/10 border border-error/20 rounded-lg px-3 py-2"><AlertCircle className="w-4 h-4" /><span>{uploadError}</span></div>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('Ville', 'ville')}
            {field('Secteur', 'secteur')}
            {field('Forme juridique', 'formeJuridique')}
            {field("Chiffre d'affaires", 'chiffreAffaires', 'number')}
            {field('Capital social', 'capitalSocial', 'number')}
            {field("Nombre d'employes", 'nombreEmployes', 'number')}
            {field("Annees d'experience", 'anneesExperience', 'number')}
            {field('Type de mission', 'typeMission')}
            {field('Categorie du projet', 'categorieProjet')}
            {field('Budget initial', 'budgetInitial', 'number')}
            {field('Duree prevue (mois)', 'dureePrevue', 'number')}
            {field('Complexite', 'complexite', 'number')}
            {field('Innovation', 'innovation', 'number')}
            {field('Urgence', 'urgence', 'number')}
            {field('Documents complets', 'documentsComplets')}
            {field('Risque financier', 'risqueFinancier', 'number')}
            {field('Risque technique', 'risqueTechnique', 'number')}
            {field('Risque juridique', 'risqueJuridique', 'number')}
            {field('Risque operationnel', 'risqueOperationnel', 'number')}
            {field('Risque RH', 'risqueRh', 'number')}
            {field('Risque environnemental', 'risqueEnvironnemental', 'number')}
            {field('Indice stabilite client', 'indiceStabiliteClient', 'number')}
            {field('Indice fiabilite documents', 'indiceFiabiliteDocuments', 'number')}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/50">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container transition-all cursor-pointer">Cancel</button>
            <button type="submit" className="px-6 py-2.5 rounded-lg bg-secondary text-[#101418] font-bold hover:bg-secondary/90 transition-all cursor-pointer shadow-md">Add Project</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
