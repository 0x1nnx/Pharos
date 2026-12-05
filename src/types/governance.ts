export const AUTHORIZATION_DOCUMENT_TYPES = [
  'Authorization Letter',
  'Scope Authorization',
  'Rules of Engagement',
  'Statement of Work',
  'Third-Party Authorization',
  'NDA References',
  'Emergency Contact Plan',
  'Data Handling Agreement',
  'Change Authorization',
  'Test Completion Certificate',
] as const;

export type AuthorizationDocumentType = (typeof AUTHORIZATION_DOCUMENT_TYPES)[number];

export type AuthorizationDocumentRequirement = 'Required' | 'Optional';

export const AUTHORIZATION_DOC_STATUSES = [
  'Pending',
  'Completed',
  'Approved',
  'Rejected',
  'Expired',
  'Revoked',
] as const;

export type AuthorizationDocStatus = (typeof AUTHORIZATION_DOC_STATUSES)[number];

export interface AuthorizationDocumentRecord {
  id: string;
  docId: string;
  docType: AuthorizationDocumentType;
  requirement: AuthorizationDocumentRequirement;
  version: string;
  createdAt: string;
  effectiveDate: string;
  expirationDate: string;
  issuingOrg: string;
  responsibleRep: string;
  approvalStatus: AuthorizationDocStatus;
  supportingEvidenceIds: string[];
  notes: string;
}

export interface AuthorizationLetterData {
  clientLegalEntity: string;
  authorizedRepresentative: string;
  representativePosition: string;
  testingOrganization: string;
  leadPenetrationTester: string;
  authorizedPersonnel: string;
  engagementPurpose: string;
  authorizedActivities: string;
  explicitScopeReference: string;
  startDate: string;
  endDate: string;
  testingSchedule: string;
  specialRestrictions: string;
  emergencyTerminationConditions: string;
  clientSignaturePlaceholder: string;
  testerSignaturePlaceholder: string;
  approvalDate: string;
  documentVersion: string;
}

export const AUTHORITY_ASSURANCE_LEVELS = [
  'Unverified information',
  'Self-declared information',
  'Documented information',
  'Independently verified information',
] as const;

export type AuthorityAssuranceLevel = (typeof AUTHORITY_ASSURANCE_LEVELS)[number];

export type AuthorityQuestionKey =
  | 'targetAssetOwner'
  | 'approvingAuthority'
  | 'representativeAuthority'
  | 'thirdPartyAssetsIncluded'
  | 'cloudProviderPermissions'
  | 'subsidiariesInvolved'
  | 'supportingDocsAvailable';

export interface AuthorityVerificationItem {
  id: string;
  questionKey: AuthorityQuestionKey;
  checked: boolean;
  assuranceLevel: AuthorityAssuranceLevel;
  ownerOrApprover: string;
  evidenceReference: string;
  reviewerNotes: string;
}

export const SCOPE_MATRIX_STATUSES = [
  'Pending',
  'Authorized',
  'Restricted',
  'Not Authorized',
  'Expired',
  'Revoked',
] as const;

export type ScopeMatrixStatus = (typeof SCOPE_MATRIX_STATUSES)[number];

export const APPROVAL_CATEGORIES = [
  'Client Authorization',
  'Technical Approval',
  'Security Approval',
  'Legal Approval',
  'Third-Party Approval',
  'Final Engagement Approval',
] as const;

export type ApprovalCategory = (typeof APPROVAL_CATEGORIES)[number];

export const APPROVAL_WORKFLOW_STATUSES = [
  'Not Requested',
  'Pending',
  'Approved',
  'Rejected',
  'Withdrawn',
] as const;

export type ApprovalWorkflowStatus = (typeof APPROVAL_WORKFLOW_STATUSES)[number];

export interface ApprovalRecord {
  id: string;
  approvalId: string;
  category: ApprovalCategory;
  approverName: string;
  organization: string;
  role: string;
  status: ApprovalWorkflowStatus;
  approvalDate: string;
  documentReference: string;
  supportingEvidenceIds: string[];
  comments: string;
  updatedAt: string;
}

export const AUTHORIZATION_LIFECYCLE_STATES = [
  'Draft',
  'Pending Approval',
  'Approved',
  'Active',
  'Suspended',
  'Completed',
  'Expired',
  'Revoked',
] as const;

export type AuthorizationLifecycleState = (typeof AUTHORIZATION_LIFECYCLE_STATES)[number];

export interface StateTransitionRecord {
  id: string;
  fromState: AuthorizationLifecycleState;
  toState: AuthorizationLifecycleState;
  timestamp: string;
  actor: string;
  reason: string;
  isEmergencyAction: boolean;
}

export const CHANGE_REQUEST_TYPES = [
  'Adding Assets',
  'Removing Assets',
  'Changing Testing Dates',
  'Adding Testing Techniques',
  'Changing Testing Restrictions',
  'Adding Penetration Testers',
  'Changing Third-Party Dependencies',
] as const;

export type ChangeRequestType = (typeof CHANGE_REQUEST_TYPES)[number];

export const CHANGE_REQUEST_STATUSES = [
  'Pending Approval',
  'Approved',
  'Rejected',
  'Withdrawn',
] as const;

export type ChangeRequestStatus = (typeof CHANGE_REQUEST_STATUSES)[number];

export interface AuthorizationChangeRequest {
  id: string;
  changeId: string;
  changeType: ChangeRequestType;
  reason: string;
  affectedDocuments: AuthorizationDocumentType[];
  previousValue: string;
  proposedValue: string;
  status: ChangeRequestStatus;
  requiredApprovalCategory: ApprovalCategory;
  approvedBy: string;
  approvedAt: string;
  resultingVersion: string;
  createdAt: string;
}

export const EMERGENCY_EVENT_TYPES = [
  'Emergency Stop',
  'Suspension Request',
  'Authorization Revocation',
  'Incident Escalation',
  'Restart Approval',
] as const;

export type EmergencyEventType = (typeof EMERGENCY_EVENT_TYPES)[number];

export interface EmergencyGovernanceEvent {
  id: string;
  eventId: string;
  eventType: EmergencyEventType;
  timestamp: string;
  actor: string;
  reason: string;
  affectedDocIds: string[];
  acknowledgedOngoingWarning: boolean;
  notes: string;
  generatedRecordSummary: string;
}

export const AUTHORIZATION_EVIDENCE_CATEGORIES = [
  'Signed Authorization Document',
  'Scope Approval',
  'Third-Party Permission',
  'Correspondence Reference',
  'Approval Record',
] as const;

export type AuthorizationEvidenceCategory = (typeof AUTHORIZATION_EVIDENCE_CATEGORIES)[number];

export interface AuthorizationEvidenceItem {
  id: string;
  evidenceId: string;
  category: AuthorizationEvidenceCategory;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  description: string;
  dataUrl: string;
  fileHashSha256: string;
  hashStatus: 'Computed' | 'Unavailable';
  signatureCheckPassed: boolean;
  relatedDocId: string;
}

export const PACKAGE_DOCUMENT_KEYS = [
  'authorization-letter',
  'scope-authorization-annex',
  'rules-of-engagement',
  'approval-summary',
  'third-party-permission-summary',
  'emergency-contact-plan',
  'change-authorization-record',
  'engagement-authorization-checklist',
] as const;

export type PackageDocumentKey = (typeof PACKAGE_DOCUMENT_KEYS)[number];

export interface DocumentManifestEntry {
  documentKey: PackageDocumentKey;
  documentName: string;
  version: string;
  generatedAt: string;
  sha256Hash: string;
}

export interface DocumentPackageManifest {
  manifestId: string;
  engagementCode: string;
  generatedAt: string;
  entries: DocumentManifestEntry[];
}

export interface EngagementGovernanceState {
  lifecycleState: AuthorizationLifecycleState;
  documents: AuthorizationDocumentRecord[];
  letter: AuthorizationLetterData;
  authorityVerification: AuthorityVerificationItem[];
  approvals: ApprovalRecord[];
  changeRequests: AuthorizationChangeRequest[];
  emergencyEvents: EmergencyGovernanceEvent[];
  authEvidence: AuthorizationEvidenceItem[];
  stateHistory: StateTransitionRecord[];
  lastManifest: DocumentPackageManifest | null;
}

export type GovernanceValidationSeverity = 'Blocking Error' | 'Warning' | 'Informational';

export type GovernanceTabId =
  | 'overview'
  | 'documents'
  | 'letter'
  | 'authority'
  | 'scope-matrix'
  | 'approvals-changes'
  | 'emergency'
  | 'evidence-package';

export interface GovernanceValidationIssue {
  id: string;
  severity: GovernanceValidationSeverity;
  category: string;
  title: string;
  message: string;
  remediation: string;
  targetTab: GovernanceTabId;
}
