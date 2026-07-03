



import { Project } from './types';

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'NX-2024-8891',
    name: 'Alpha Centauri Infrastructure Upgrade',
    company: 'Global Logistics Corp',
    date: 'Jul 03, 2026',
    location: 'Casablanca, MA',
    category: 'Infrastructure & Civil',
    budget: 45000000,
    contingencyPct: 12.5,
    successRate: 78,
    riskLevel: 'Medium',
    decision: 'DRAFT',
    aiConfidence: 78,
    estDurationMonths: 14.5,
    estCostMillions: 2.4,
    executiveSummary: 'Comprehensive overhaul of the primary logistics hub to integrate autonomous sorting systems and expand capacity by 45% over the next 18 months.',
    targetCompletionDate: '2025-11-30',
    manualRiskOverride: 'Medium',
    sourceDocuments: [
      {
        id: 'doc-1',
        name: 'Q3_Financial_Projections.xlsx',
        size: '2.4 MB',
        uploadedAt: 'Uploaded Yesterday'
      },
      {
        id: 'doc-2',
        name: 'Site_Survey_Report_v2.pdf',
        size: '8.1 MB',
        uploadedAt: 'Uploaded 3 days ago'
      }
    ],
    riskFactors: [
      { name: 'Vendor Delay History', value: 65, type: 'risk' },
      { name: 'Resource Allocation', value: 45, type: 'risk' },
      { name: 'Past Similar Projects', value: 25, type: 'mitigating' }
    ]
  },
  {
    id: 'NX-0942',
    name: 'Nationwide Mobile Tower Expansion',
    company: 'Maroc Telecom',
    date: 'Oct 24, 2023',
    location: 'Casablanca, MA',
    category: 'Infrastructure',
    budget: 142500000,
    contingencyPct: 10.0,
    successRate: 82,
    riskLevel: 'Low',
    decision: 'GO',
    aiConfidence: 85,
    estDurationMonths: 11.2,
    estCostMillions: 14.2,
    executiveSummary: 'Deploying over 150 regional cell towers in Casablanca and Rabat to double the high-speed 5G connectivity range.',
    targetCompletionDate: '2024-12-15',
    manualRiskOverride: 'Low',
    sourceDocuments: [
      { id: 'mt-1', name: 'RF_Spectrum_License.pdf', size: '1.8 MB', uploadedAt: 'Uploaded Oct 22, 2023' }
    ],
    riskFactors: [
      { name: 'Regulatory Clearance', value: 20, type: 'risk' },
      { name: 'Past Integration Speed', value: 60, type: 'mitigating' }
    ]
  },
  {
    id: 'NX-0941',
    name: 'Solar Grid Micro-Farm Integration',
    company: 'Attijariwafa Bank',
    date: 'Oct 21, 2023',
    location: 'Rabat, MA',
    category: 'Renewables',
    budget: 85000000,
    contingencyPct: 15.0,
    successRate: 64,
    riskLevel: 'Medium',
    decision: 'NO-GO',
    aiConfidence: 68,
    estDurationMonths: 18.0,
    estCostMillions: 8.5,
    executiveSummary: 'Micro-solar array financing program to establish autonomous green power sources for small regional branch offices.',
    targetCompletionDate: '2025-06-30',
    manualRiskOverride: 'Medium',
    sourceDocuments: [
      { id: 'awb-1', name: 'Socio_Economic_Audit.pdf', size: '4.2 MB', uploadedAt: 'Uploaded Oct 19, 2023' }
    ],
    riskFactors: [
      { name: 'Intermittent Power Risk', value: 70, type: 'risk' },
      { name: 'Subsidy Support', value: 40, type: 'mitigating' }
    ]
  },
  {
    id: 'NX-0940',
    name: 'Strategic Fleet Maintenance Hub',
    company: 'Royal Air Maroc',
    date: 'Oct 18, 2023',
    location: 'Tangier, MA',
    category: 'Supply Chain',
    budget: 210300000,
    contingencyPct: 8.0,
    successRate: 91,
    riskLevel: 'Low',
    decision: 'GO',
    aiConfidence: 92,
    estDurationMonths: 8.4,
    estCostMillions: 21.0,
    executiveSummary: 'Establish a state-of-the-art aircraft maintenance and cargo sorting warehouse at Tangier Ibn Battouta Airport.',
    targetCompletionDate: '2024-09-01',
    manualRiskOverride: 'Low',
    sourceDocuments: [
      { id: 'ram-1', name: 'Aviation_Safety_Compliance.pdf', size: '12.4 MB', uploadedAt: 'Uploaded Oct 15, 2023' }
    ],
    riskFactors: [
      { name: 'Hangar Pre-Approvals', value: 15, type: 'risk' },
      { name: 'Skilled Tech Staff Supply', value: 80, type: 'mitigating' }
    ]
  },
  {
    id: 'NX-0939',
    name: 'Phosphate Mine Slurry Pipeline',
    company: 'OCP Group',
    date: 'Oct 15, 2023',
    location: 'Marrakesh, MA',
    category: 'Extraction',
    budget: 450000000,
    contingencyPct: 20.0,
    successRate: 32,
    riskLevel: 'High',
    decision: 'NO-GO',
    aiConfidence: 89,
    estDurationMonths: 24.0,
    estCostMillions: 45.0,
    executiveSummary: 'Feasibility analysis and development of a trans-regional slurry piping system to deliver raw phosphates to coastal refineries.',
    targetCompletionDate: '2026-12-01',
    manualRiskOverride: 'High',
    sourceDocuments: [
      { id: 'ocp-1', name: 'Environmental_Impact_v4.pdf', size: '18.6 MB', uploadedAt: 'Uploaded Oct 12, 2023' }
    ],
    riskFactors: [
      { name: 'Water Sourcing Limits', value: 85, type: 'risk' },
      { name: 'Community Relocation Delay', value: 75, type: 'risk' },
      { name: 'Refining Process Margins', value: 10, type: 'mitigating' }
    ]
  }
];
