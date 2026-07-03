export interface SourceDocument {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
}

export interface RiskFactor {
  name: string;
  value: number; // percentage (0 - 100)
  type: 'risk' | 'mitigating';
}

export interface Project {
  id: string; // e.g. NX-0942
  name: string; // e.g. Alpha Centauri Infrastructure Upgrade
  company: string; // e.g. Maroc Telecom / Global Logistics Corp
  date: string; // e.g. Oct 24, 2023
  location: string; // e.g. Casablanca, MA
  category: string; // e.g. Infrastructure, Renewables, Supply Chain, Extraction, Technology, Energy Sector
  budget: number; // in millions of DH or actual DH value (e.g. 142500000)
  contingencyPct: number; // contingency percentage, e.g. 12.5
  successRate: number; // e.g. 82%
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  decision: 'GO' | 'NO-GO' | 'DRAFT';
  aiConfidence: number; // e.g. 78%
  estDurationMonths: number; // e.g. 14.5
  estCostMillions: number; // e.g. 2.4
  executiveSummary: string;
  targetCompletionDate: string; // e.g. 2025-11-30
  manualRiskOverride?: 'Low' | 'Medium' | 'High';
  sourceDocuments: SourceDocument[];
  riskFactors: RiskFactor[];
}
