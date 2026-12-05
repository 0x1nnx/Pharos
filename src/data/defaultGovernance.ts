import type {
  ApprovalRecord,
  AuthorityQuestionKey,
  AuthorityVerificationItem,
  AuthorizationDocumentRecord,
  AuthorizationDocumentRequirement,
  AuthorizationDocumentType,
  AuthorizationLetterData,
  AuthorizationLifecycleState,
  EngagementGovernanceState,
  ScopeMatrixStatus,
} from '../types/governance';
import {
  APPROVAL_CATEGORIES,
  AUTHORIZATION_DOCUMENT_TYPES,
} from '../types/governance';
import type {
  Engagement,
  EngagementAuthorizationStatus,
  LanguageCode,
  ScopeAsset,
} from '../types/platform';
import { cryptoRandomSuffix } from '../utils/sanitization';

function localGovId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : cryptoRandomSuffix(4);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export const REQUIRED_AUTHORIZATION_DOC_TYPES = new Set<AuthorizationDocumentType>([
  'Authorization Letter',
  'Scope Authorization',
  'Rules of Engagement',
  'Emergency Contact Plan',
  'Data Handling Agreement',
]);

export function getDefaultDocRequirement(
  docType: AuthorizationDocumentType
): AuthorizationDocumentRequirement {
  return REQUIRED_AUTHORIZATION_DOC_TYPES.has(docType) ? 'Required' : 'Optional';
}

export interface AuthorityQuestionMeta {
  key: AuthorityQuestionKey;
  en: string;
  bg: string;
  hintEn: string;
  hintBg: string;
}

export const AUTHORITY_VERIFICATION_QUESTIONS: AuthorityQuestionMeta[] = [
  {
    key: 'targetAssetOwner',
    en: 'Who owns or controls the target assets?',
    bg: 'Кой притежава или контролира целевите активи?',
    hintEn: 'Identify the legal entity, cloud tenant owner, or infrastructure controller.',
    hintBg: 'Посочете юридическото лице, собственика на облачния акаунт или администратора на инфраструктурата.',
  },
  {
    key: 'approvingAuthority',
    en: 'Who is authorized to approve penetration testing for these assets?',
    bg: 'Кой е упълномощен да одобри тест за проникване за тези активи?',
    hintEn: 'Document the executive, CISO, VP Engineering, or system owner with sign-off authority.',
    hintBg: 'Документирайте ръководителя, CISO или собственика на системата с право на подпис.',
  },
  {
    key: 'representativeAuthority',
    en: 'Does the client representative have documented authority to sign off?',
    bg: 'Има ли представителят на клиента документирани правомощия да подпише разрешението?',
    hintEn: 'Reference corporate delegation, officer role, or written mandate — never assume authority.',
    hintBg: 'Посочете длъжност, пълномощно или вътрешен мандат — никога не предполагайте правомощия автоматично.',
  },
  {
    key: 'thirdPartyAssetsIncluded',
    en: 'Are any third-party hosted, SaaS, or shared assets included in scope?',
    bg: 'Включени ли са активи на трети страни, SaaS или споделена инфраструктура в обхвата?',
    hintEn: 'Specify any external hosting, CDN, payment gateway, or vendor platforms affected.',
    hintBg: 'Посочете външни хостинг доставчици, CDN, платежни шлюзове или партньорски платформи.',
  },
  {
    key: 'cloudProviderPermissions',
    en: 'Are cloud provider penetration testing permissions or notifications required?',
    bg: 'Изискват ли се разрешения или уведомления към доставчика на облачни услуги?',
    hintEn: 'Document provider policy review (e.g. AWS/Azure/GCP acceptable use or shared responsibility).',
    hintBg: 'Документирайте прегледа на политиката на облачния доставчик и споделената отговорност.',
  },
  {
    key: 'subsidiariesInvolved',
    en: 'Are subsidiaries, affiliates, or external partner organizations involved?',
    bg: 'Участват ли дъщерни дружества, филиали или външни партньорски организации?',
    hintEn: 'Confirm whether parent authorization covers subsidiaries or separate written approval is required.',
    hintBg: 'Потвърдете дали общото разрешение покрива дъщерните дружества или е нужно отделно писмено одобрение.',
  },
  {
    key: 'supportingDocsAvailable',
    en: 'Are supporting authorization and ownership documents available in session records?',
    bg: 'Налични ли са подкрепящите документи за оторизация и собственост в сесийните записи?',
    hintEn: 'Cross-reference Authorization Letter, SOW, Third-Party Permission, or corporate charter excerpts.',
    hintBg: 'Свържете писмото за оторизация, договора (SOW), разрешения от трети страни или други доказателства.',
  },
];

export function createDefaultDocuments(
  clientOrg = '',
  clientRep = '',
  startDate = '',
  endDate = ''
): AuthorizationDocumentRecord[] {
  const created = new Date().toISOString().slice(0, 10);
  return AUTHORIZATION_DOCUMENT_TYPES.map((docType, index) => ({
    id: localGovId('adoc'),
    docId: `AUTH-DOC-${String(index + 1).padStart(2, '0')}`,
    docType,
    requirement: getDefaultDocRequirement(docType),
    version: '1.0',
    createdAt: created,
    effectiveDate: startDate,
    expirationDate: endDate,
    issuingOrg: clientOrg,
    responsibleRep: clientRep,
    approvalStatus: 'Pending',
    supportingEvidenceIds: [],
    notes: '',
  }));
}

export function createDefaultAuthorityItems(): AuthorityVerificationItem[] {
  return AUTHORITY_VERIFICATION_QUESTIONS.map((q) => ({
    id: localGovId('authchk'),
    questionKey: q.key,
    checked: false,
    assuranceLevel: 'Unverified information',
    ownerOrApprover: '',
    evidenceReference: '',
    reviewerNotes: '',
  }));
}

export function createDefaultApprovals(
  clientOrg = '',
  clientRep = ''
): ApprovalRecord[] {
  const now = new Date().toISOString();
  return APPROVAL_CATEGORIES.map((category, idx) => ({
    id: localGovId('appr'),
    approvalId: `APR-${String(idx + 1).padStart(2, '0')}`,
    category,
    approverName: category === 'Client Authorization' ? clientRep : '',
    organization: category === 'Client Authorization' ? clientOrg : '',
    role: '',
    status: 'Not Requested',
    approvalDate: '',
    documentReference: '',
    supportingEvidenceIds: [],
    comments: '',
    updatedAt: now,
  }));
}

export function createDefaultLetterData(partial?: {
  clientOrganization?: string;
  clientRepresentative?: string;
  testingOrganization?: string;
  leadTester?: string;
  startDate?: string;
  endDate?: string;
  projectObjectives?: string;
  explicitScopeRef?: string;
  permittedHours?: string;
  timeZone?: string;
  emergencyConditions?: string;
}): AuthorizationLetterData {
  return {
    clientLegalEntity: partial?.clientOrganization ?? '',
    authorizedRepresentative: partial?.clientRepresentative ?? '',
    representativePosition: '',
    testingOrganization: partial?.testingOrganization ?? '',
    leadPenetrationTester: partial?.leadTester ?? '',
    authorizedPersonnel: partial?.leadTester ?? '',
    engagementPurpose: partial?.projectObjectives ?? '',
    authorizedActivities: '',
    explicitScopeReference: partial?.explicitScopeRef ?? '',
    startDate: partial?.startDate ?? '',
    endDate: partial?.endDate ?? '',
    testingSchedule: partial?.permittedHours
      ? `${partial.permittedHours} (${partial.timeZone ?? 'UTC'})`
      : '',
    specialRestrictions: '',
    emergencyTerminationConditions: partial?.emergencyConditions ?? '',
    clientSignaturePlaceholder: '______________________________ (Authorized Client Signatory)',
    testerSignaturePlaceholder: '______________________________ (Lead Penetration Tester)',
    approvalDate: '',
    documentVersion: '1.0',
  };
}

export function createDefaultGovernanceState(partial?: {
  clientOrganization?: string;
  clientRepresentative?: string;
  testingOrganization?: string;
  leadTester?: string;
  startDate?: string;
  endDate?: string;
  projectObjectives?: string;
  timeZone?: string;
  permittedHours?: string;
  emergencyConditions?: string;
}): EngagementGovernanceState {
  return {
    lifecycleState: 'Draft',
    documents: createDefaultDocuments(
      partial?.clientOrganization,
      partial?.clientRepresentative,
      partial?.startDate,
      partial?.endDate
    ),
    letter: createDefaultLetterData(partial),
    authorityVerification: createDefaultAuthorityItems(),
    approvals: createDefaultApprovals(
      partial?.clientOrganization,
      partial?.clientRepresentative
    ),
    changeRequests: [],
    emergencyEvents: [],
    authEvidence: [],
    stateHistory: [],
    lastManifest: null,
  };
}

export function getEngagementGovernance(engagement: Engagement): EngagementGovernanceState {
  if (engagement.governance) {
    return engagement.governance;
  }
  return createDefaultGovernanceState({
    clientOrganization: engagement.clientOrganization,
    clientRepresentative: engagement.clientRepresentative,
    testingOrganization: engagement.testingOrganization,
    leadTester: engagement.leadTester,
    startDate: engagement.startDate || engagement.roe.schedule.startDate,
    endDate: engagement.endDate || engagement.roe.schedule.endDate,
    projectObjectives: engagement.projectObjectives || engagement.roe.methodology.projectObjectives,
    timeZone: engagement.roe.schedule.timeZone,
    permittedHours: engagement.roe.schedule.permittedHours,
    emergencyConditions: engagement.roe.emergency.emergencyStopConditions,
  });
}

export function mapLifecycleToLegacyAuthStatus(
  state: AuthorizationLifecycleState
): EngagementAuthorizationStatus {
  switch (state) {
    case 'Draft':
      return 'Not Authorized';
    case 'Pending Approval':
      return 'Authorization Pending';
    case 'Approved':
    case 'Active':
      return 'Authorized';
    case 'Suspended':
    case 'Expired':
    case 'Revoked':
      return 'Suspended';
    case 'Completed':
      return 'Completed';
  }
}

export function getEffectiveScopeMatrixStatus(asset: ScopeAsset): ScopeMatrixStatus {
  if (asset.matrixStatus) {
    return asset.matrixStatus;
  }
  if (asset.classification === 'Out of Scope') {
    return 'Not Authorized';
  }
  // Never auto-authorize an asset simply because it is listed in scope!
  return 'Pending';
}

export function bumpDocumentVersion(currentVersion: string): string {
  const clean = (currentVersion || '1.0').trim();
  const match = /^(\d+)\.(\d+)$/.exec(clean);
  if (match) {
    const major = Number(match[1]);
    const minor = Number(match[2]) + 1;
    return `${major}.${minor}`;
  }
  const intMatch = /^(\d+)$/.exec(clean);
  if (intMatch) {
    return `${Number(intMatch[1])}.1`;
  }
  return `${clean}-rev1`;
}

export function getLocalizedAuthorityQuestion(
  key: AuthorityQuestionKey,
  language: LanguageCode
): { question: string; hint: string } {
  const found = AUTHORITY_VERIFICATION_QUESTIONS.find((q) => q.key === key);
  if (!found) {
    return { question: key, hint: '' };
  }
  return {
    question: language === 'bg' ? found.bg : found.en,
    hint: language === 'bg' ? found.hintBg : found.hintEn,
  };
}
