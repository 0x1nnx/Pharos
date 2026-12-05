import type {
  AuthorizationStatus,
  DocumentClassification,
  ROEDocumentData,
} from './roe';
import type {
  EngagementGovernanceState,
  ScopeMatrixStatus,
} from './governance';

export type AppNavSection =
  | 'dashboard'
  | 'guided-workflow'
  | 'legal-guidance'
  | 'authorization-governance'
  | 'engagements'
  | 'roe-generator'
  | 'scope-management'
  | 'vulnerabilities'
  | 'risk-assessment'
  | 'reporting-assistant'
  | 'pentest-reports'
  | 'retesting'
  | 'quality-checker'
  | 'document-center'
  | 'settings';

export type ExperienceMode = 'beginner' | 'professional';
export type ThemeMode = 'dark' | 'light';
export type LanguageCode = 'en' | 'bg';

export const ENGAGEMENT_AUTHORIZATION_STATUSES = [
  'Not Authorized',
  'Authorization Pending',
  'Authorized',
  'Suspended',
  'Completed',
] as const;

export type EngagementAuthorizationStatus =
  (typeof ENGAGEMENT_AUTHORIZATION_STATUSES)[number];

export const AUTHORIZATION_CHECKLIST_ITEMS = [
  {
    key: 'writtenAuthorizationSigned',
    label: 'Signed written authorization (SOW / MSA / Authorization Letter) obtained from asset owner',
  },
  {
    key: 'authorizedRepConfirmed',
    label: 'Authorized client representative identity and sign-off authority verified',
  },
  {
    key: 'scopeBoundariesVerified',
    label: 'Authorized in-scope IP ranges, domains, and applications explicitly confirmed',
  },
  {
    key: 'outOfScopeConfirmed',
    label: 'Out-of-scope and third-party infrastructure exclusions verified and documented',
  },
  {
    key: 'testingWindowsApproved',
    label: 'Approved testing dates, permitted hours, and blackout periods confirmed',
  },
  {
    key: 'emergencyContactsVerified',
    label: 'Direct emergency contact and escalation stop procedures verified',
  },
  {
    key: 'dataHandlingAgreed',
    label: 'Confidentiality, evidence minimization, retention, and destruction rules agreed',
  },
] as const;

export type AuthorizationChecklistKey = (typeof AUTHORIZATION_CHECKLIST_ITEMS)[number]['key'];

export interface StageProgressState {
  checkedItems: string[];
  completed: boolean;
  notes: string;
}

export const ENGAGEMENT_TYPES = [
  'External Penetration Test',
  'Internal Penetration Test',
  'Web Application Assessment',
  'API Security Assessment',
  'Active Directory Assessment',
  'Cloud Security Assessment',
  'Mobile Application Assessment',
  'Wireless Security Assessment',
  'Vulnerability Assessment',
  'Custom Assessment',
] as const;

export type EngagementType = (typeof ENGAGEMENT_TYPES)[number];

export const ENGAGEMENT_STATUSES = [
  'Draft',
  'Preparation',
  'Authorized',
  'In Progress',
  'Reporting',
  'Completed',
  'Archived (session-only)',
] as const;

export type EngagementStatus = (typeof ENGAGEMENT_STATUSES)[number];

export const PLATFORM_ASSET_TYPES = [
  'IPv4 Address',
  'IPv6 Address',
  'CIDR Range',
  'Domain',
  'Subdomain',
  'URL',
  'Web Application',
  'API',
  'Internal Network',
  'External Asset',
  'Cloud Resource',
  'Mobile Application',
  'Other Explicitly Authorized Asset',
] as const;

export type PlatformAssetType = (typeof PLATFORM_ASSET_TYPES)[number];

export const SCOPE_CLASSIFICATIONS = [
  'In Scope',
  'Out of Scope',
  'Pending Authorization',
] as const;

export type ScopeClassification = (typeof SCOPE_CLASSIFICATIONS)[number];

export interface ScopeAsset {
  id: string;
  assetCode: string;
  assetType: PlatformAssetType;
  identifier: string;
  description: string;
  authorizationStatus: AuthorizationStatus;
  classification: ScopeClassification;
  notes: string;
  ownerOrganization?: string;
  authorizationSource?: string;
  authorizationDocRef?: string;
  matrixStatus?: ScopeMatrixStatus;
  permittedActivities?: string;
  prohibitedActivities?: string;
  additionalApprovalReq?: string;
  validityStart?: string;
  validityEnd?: string;
  thirdPartyDependency?: string;
  thirdPartyApproved?: boolean;
}

export const FINDING_SEVERITIES = [
  'Critical',
  'High',
  'Medium',
  'Low',
  'Informational',
] as const;

export type FindingSeverity = (typeof FINDING_SEVERITIES)[number];

export const FINDING_STATUSES = [
  'Open',
  'Confirmed',
  'Remediated',
  'Accepted Risk',
  'False Positive',
  'Needs Retesting',
] as const;

export type FindingStatus = (typeof FINDING_STATUSES)[number];

export const LIKELIHOOD_LEVELS = [
  'Very Low',
  'Low',
  'Medium',
  'High',
  'Very High',
] as const;

export type LikelihoodLevel = (typeof LIKELIHOOD_LEVELS)[number];

export const IMPACT_LEVELS = [
  'Negligible',
  'Minor',
  'Moderate',
  'Major',
  'Severe',
] as const;

export type ImpactLevel = (typeof IMPACT_LEVELS)[number];

export interface CVSS4Metrics {
  AV: 'N' | 'A' | 'L' | 'P';
  AC: 'L' | 'H';
  AT: 'N' | 'P';
  PR: 'N' | 'L' | 'H';
  UI: 'N' | 'P' | 'A';
  VC: 'H' | 'L' | 'N';
  VI: 'H' | 'L' | 'N';
  VA: 'H' | 'L' | 'N';
  SC: 'H' | 'L' | 'N';
  SI: 'H' | 'L' | 'N';
  SA: 'H' | 'L' | 'N';
  E?: 'X' | 'A' | 'P' | 'U';
}

export interface VulnerabilityFinding {
  id: string;
  findingId: string;
  engagementId: string;
  title: string;
  description: string;
  affectedAsset: string;
  affectedEndpoint: string;
  category: string;
  severity: FindingSeverity;
  severitySource: 'Calculated (CVSS 4.0)' | 'Manual Override';
  cvssVersion: '4.0' | 'Manual';
  cvssScore: number | null;
  cvssVector: string;
  cvssMetrics?: CVSS4Metrics;
  likelihood: LikelihoodLevel;
  impactRating: ImpactLevel;
  cweId: string;
  cveId: string;
  cveVerified: boolean;
  proofOfConcept: string;
  technicalDetails: string;
  rootCause?: string;
  evidenceIds: string[];
  evidenceReferences: string;
  businessImpact: string;
  exploitationPrerequisites: string;
  remediationRecommendations: string;
  references: string;
  status: FindingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceItem {
  id: string;
  engagementId: string;
  findingId: string | null;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  description: string;
  dataUrl: string;
  includeInReport: boolean;
  uploadedAt: string;
}

export const RETEST_OUTCOMES = [
  'Successfully Remediated',
  'Partially Remediated',
  'Not Remediated',
  'Unable to Verify',
  'Risk Accepted',
] as const;

export type RetestOutcome = (typeof RETEST_OUTCOMES)[number];

export interface RetestRecord {
  id: string;
  engagementId: string;
  findingId: string;
  retestDate: string;
  previousStatus: FindingStatus;
  newStatus: FindingStatus;
  outcome: RetestOutcome;
  retestNotes: string;
  evidenceIds: string[];
  testerNotes: string;
  recordedAt: string;
}

export interface StatusHistoryEntry {
  id: string;
  findingId: string;
  changedAt: string;
  fromStatus: FindingStatus;
  toStatus: FindingStatus;
  source: 'Finding Editor' | 'Retesting Module';
  note: string;
}

export const REPORT_TEMPLATES = [
  'Web Application Penetration Test',
  'External Network Penetration Test',
  'Internal Network Penetration Test',
  'API Security Assessment',
  'Active Directory Assessment',
  'Cloud Security Assessment',
  'Mobile Application Security Assessment',
  'General Vulnerability Assessment',
] as const;

export type ReportTemplateType = (typeof REPORT_TEMPLATES)[number];

export const REPORT_SECTION_KEYS = [
  'coverPage',
  'documentInfo',
  'executiveSummary',
  'engagementOverview',
  'objectives',
  'scopeOfAssessment',
  'outOfScopeAssets',
  'testingMethodology',
  'testingLimitations',
  'summaryOfFindings',
  'riskAssessment',
  'detailedTechnicalFindings',
  'evidenceAndScreenshots',
  'businessImpact',
  'remediationRecommendations',
  'retestingStatus',
  'conclusion',
  'appendices',
  'references',
] as const;

export type ReportSectionKey = (typeof REPORT_SECTION_KEYS)[number];

export type ReportVariant =
  | 'full-pentest'
  | 'executive-summary'
  | 'technical-findings'
  | 'retesting-report'
  | 'remediation-summary';

export interface ReportConfiguration {
  template: ReportTemplateType;
  documentVersion: string;
  classification: DocumentClassification;
  includedSections: Record<ReportSectionKey, boolean>;
  selectedFindingIds: string[];
  selectedEvidenceIds: string[];
  testingLimitations: string;
  conclusion: string;
  referencesText: string;
}

export interface Engagement {
  id: string;
  engagementCode: string;
  projectName: string;
  clientOrganization: string;
  testingOrganization: string;
  engagementType: EngagementType;
  leadTester: string;
  clientRepresentative: string;
  startDate: string;
  endDate: string;
  status: EngagementStatus;
  authorizationStatus: EngagementAuthorizationStatus;
  authorizationChecklist: Record<AuthorizationChecklistKey, boolean>;
  workflowProgress: Record<string, StageProgressState>;
  reportingChecklistProgress: Record<string, string[]>;
  description: string;
  projectObjectives: string;
  roe: ROEDocumentData;
  scopeAssets: ScopeAsset[];
  findings: VulnerabilityFinding[];
  evidence: EvidenceItem[];
  retests: RetestRecord[];
  statusHistory: StatusHistoryEntry[];
  reportConfig: ReportConfiguration;
  governance?: EngagementGovernanceState;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedDocumentRecord {
  id: string;
  engagementId: string;
  engagementName: string;
  documentType: string;
  format: 'PDF' | 'DOCX';
  filename: string;
  generatedAt: string;
}

export interface PlatformSettings {
  experienceMode: ExperienceMode;
  themeMode: ThemeMode;
  language: LanguageCode;
  defaultClassification: DocumentClassification;
  defaultTimeZone: string;
  defaultTestingOrganization: string;
  enforceDataMinimizationByDefault: boolean;
  requireScopeMatchWarning: boolean;
}
