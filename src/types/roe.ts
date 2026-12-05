export const DOCUMENT_CLASSIFICATIONS = [
  'Confidential',
  'Restricted',
  'Internal Use Only',
  'Client Confidential',
  'TLP:RED',
  'TLP:AMBER',
  'TLP:GREEN',
] as const;

export type DocumentClassification = (typeof DOCUMENT_CLASSIFICATIONS)[number];

export const ASSET_TYPES = [
  'IP Address',
  'IP Range',
  'CIDR Network',
  'Domain',
  'Subdomain',
  'URL',
  'Web Application',
  'Internal Network',
  'External Network',
  'Cloud Asset',
  'Other Authorized Asset',
] as const;

export type AssetType = (typeof ASSET_TYPES)[number];

export const AUTHORIZATION_STATUSES = [
  'Authorized',
  'Conditional',
  'Pending Written Approval',
] as const;

export type AuthorizationStatus = (typeof AUTHORIZATION_STATUSES)[number];

export const RULE_STATUSES = [
  'Allowed',
  'Prohibited',
  'Requires Prior Written Approval',
] as const;

export type RuleStatus = (typeof RULE_STATUSES)[number];

export const METHODOLOGIES = [
  'Black Box Testing',
  'Grey Box Testing',
  'White Box Testing',
  'Vulnerability Assessment',
  'External Penetration Testing',
  'Internal Penetration Testing',
  'Web Application Penetration Testing',
  'Network Penetration Testing',
  'Cloud Security Assessment',
  'Mobile Application Security Testing',
  'Wireless Security Assessment',
] as const;

export type MethodologyOption = (typeof METHODOLOGIES)[number];

export const TESTING_ACTIVITIES = [
  'Port Scanning',
  'Vulnerability Scanning',
  'Exploitation',
  'Privilege Escalation',
  'Password Testing',
  'Social Engineering',
  'Phishing Simulations',
  'Denial of Service Testing',
  'Data Access',
  'Data Exfiltration',
  'Persistence Testing',
  'Lateral Movement',
  'Physical Security Testing',
  'Wireless Testing',
] as const;

export type TestingActivityName = (typeof TESTING_ACTIVITIES)[number];

export const HIGH_IMPACT_ACTIVITIES: ReadonlySet<TestingActivityName> = new Set([
  'Exploitation',
  'Privilege Escalation',
  'Password Testing',
  'Social Engineering',
  'Phishing Simulations',
  'Denial of Service Testing',
  'Data Access',
  'Data Exfiltration',
  'Persistence Testing',
  'Lateral Movement',
  'Physical Security Testing',
  'Wireless Testing',
]);

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export interface ProjectInfo {
  projectName: string;
  clientOrganization: string;
  testingOrganization: string;
  leadTester: string;
  clientRepresentative: string;
  projectDescription: string;
  executiveSummary: string;
  projectStartDate: string;
  projectEndDate: string;
  documentVersion: string;
  documentClassification: DocumentClassification;
}

export interface ScopeEntry {
  id: string;
  assetType: AssetType;
  assetIdentifier: string;
  description: string;
  authorizationStatus: AuthorizationStatus;
  notes: string;
}

export interface OutOfScopeEntry {
  id: string;
  assetType: AssetType;
  assetIdentifier: string;
  reason: string;
  notes: string;
}

export interface ScopeData {
  inScope: ScopeEntry[];
  outOfScope: OutOfScopeEntry[];
}

export interface MethodologyData {
  selectedMethodologies: MethodologyOption[];
  projectObjectives: string;
  customMethodologyDetails: string;
}

export interface ActivityRule {
  activity: TestingActivityName;
  status: RuleStatus;
  description: string;
  restrictions: string;
}

export interface RulesData {
  activities: ActivityRule[];
  generalRestrictions: string;
}

export interface ScheduleWindow {
  id: string;
  label: string;
  days: DayOfWeek[];
  startTime: string;
  endTime: string;
  notes: string;
}

export interface BlackoutPeriod {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface ScheduleData {
  startDate: string;
  endDate: string;
  permittedDays: DayOfWeek[];
  permittedHours: string;
  timeZone: string;
  testingWindows: ScheduleWindow[];
  maintenanceWindows: string;
  blackoutPeriods: BlackoutPeriod[];
  scheduledInterruptions: string;
}

export interface EmergencyData {
  emergencyContactName: string;
  emergencyContactEmail: string;
  emergencyContactPhone: string;
  secondaryEmergencyContact: string;
  incidentEscalationProcedure: string;
  emergencyStopConditions: string;
  testTerminationProcedure: string;
  communicationRequirements: string;
  reportingProcess: string;
}

export interface AuthorizedRepresentative {
  id: string;
  name: string;
  role: string;
  organization: string;
  email: string;
  phone: string;
}

export interface CommunicationData {
  primaryChannel: string;
  secondaryChannel: string;
  reportingFrequency: string;
  incidentReportingRequirements: string;
  severityEscalationRequirements: string;
  representatives: AuthorizedRepresentative[];
}

export interface DataHandlingData {
  dataMinimizationEnabled: boolean;
  sensitiveDataHandlingRules: string;
  dataRetentionPeriod: string;
  evidenceStorageRequirements: string;
  encryptionRequirements: string;
  dataDestructionProcedure: string;
  confidentialityRequirements: string;
  transferRestrictions: string;
}

export interface AuthorizationData {
  clientAuthorizationStatement: string;
  authorizedTestingOrganization: string;
  authorizedPersonnel: string;
  authorizedAssetsSummary: string;
  approvalDate: string;
  clientRepresentativeName: string;
  clientRepresentativeTitle: string;
  clientSignaturePlaceholder: string;
  penetrationTesterName: string;
  penetrationTesterTitle: string;
  penetrationTesterSignaturePlaceholder: string;
  hasPreparationAuthority: boolean;
}

export interface ROEDocumentData {
  projectInfo: ProjectInfo;
  scope: ScopeData;
  methodology: MethodologyData;
  rules: RulesData;
  schedule: ScheduleData;
  emergency: EmergencyData;
  communication: CommunicationData;
  dataHandling: DataHandlingData;
  authorization: AuthorizationData;
}

export type ValidationSeverity = 'error' | 'warning';

export type WizardStepId =
  | 'project-info'
  | 'scope'
  | 'methodology'
  | 'rules'
  | 'schedule'
  | 'emergency'
  | 'communication'
  | 'data-handling'
  | 'authorization'
  | 'review';

export interface ValidationFinding {
  id: string;
  stepId: WizardStepId;
  severity: ValidationSeverity;
  title: string;
  message: string;
}

export interface ReadinessReport {
  errors: ValidationFinding[];
  warnings: ValidationFinding[];
  stepStatus: Record<WizardStepId, { complete: boolean; errorCount: number; warningCount: number }>;
  isExportReady: boolean;
}
