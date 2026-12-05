import { createDefaultIncludedSections, REPORT_TEMPLATES_META } from './reportTemplates';
import { createInitialROEData } from './defaultROE';
import { createDefaultGovernanceState } from './defaultGovernance';
import { cryptoRandomSuffix } from '../utils/sanitization';
import type {
  Engagement,
  EngagementType,
  PlatformSettings,
  ReportConfiguration,
  ReportTemplateType,
} from '../types/platform';

export function makeLocalId(prefix = 'id'): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : cryptoRandomSuffix(4);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export function mapEngagementTypeToReportTemplate(engagementType: EngagementType): ReportTemplateType {
  switch (engagementType) {
    case 'Web Application Assessment':
      return 'Web Application Penetration Test';
    case 'External Penetration Test':
      return 'External Network Penetration Test';
    case 'Internal Penetration Test':
      return 'Internal Network Penetration Test';
    case 'API Security Assessment':
      return 'API Security Assessment';
    case 'Active Directory Assessment':
      return 'Active Directory Assessment';
    case 'Cloud Security Assessment':
      return 'Cloud Security Assessment';
    case 'Mobile Application Assessment':
      return 'Mobile Application Security Assessment';
    default:
      return 'General Vulnerability Assessment';
  }
}

export function createDefaultReportConfig(
  engagementType: EngagementType,
  settings?: PlatformSettings
): ReportConfiguration {
  const template = mapEngagementTypeToReportTemplate(engagementType);
  const meta = REPORT_TEMPLATES_META[template];
  return {
    template,
    documentVersion: '1.0',
    classification: settings?.defaultClassification ?? 'Confidential',
    includedSections: createDefaultIncludedSections(),
    selectedFindingIds: [],
    selectedEvidenceIds: [],
    testingLimitations: meta.defaultLimitations,
    conclusion: meta.defaultConclusion,
    referencesText:
      'OWASP Web Security Testing Guide (WSTG)\nFIRST Common Vulnerability Scoring System (CVSS) v4.0 Specification\nNIST SP 800-115 Technical Guide to Information Security Testing and Assessment',
  };
}

export function createNewEngagement(
  partial: Partial<
    Pick<
      Engagement,
      | 'projectName'
      | 'clientOrganization'
      | 'testingOrganization'
      | 'engagementType'
      | 'leadTester'
      | 'clientRepresentative'
      | 'startDate'
      | 'endDate'
      | 'status'
      | 'description'
      | 'projectObjectives'
    >
  >,
  sequenceNumber = 1,
  settings?: PlatformSettings
): Engagement {
  const now = new Date().toISOString();
  const engagementType: EngagementType = partial.engagementType ?? 'Web Application Assessment';
  const roe = createInitialROEData();
  const testingOrg = partial.testingOrganization ?? settings?.defaultTestingOrganization ?? '';

  roe.projectInfo.projectName = partial.projectName ?? '';
  roe.projectInfo.clientOrganization = partial.clientOrganization ?? '';
  roe.projectInfo.testingOrganization = testingOrg;
  roe.projectInfo.leadTester = partial.leadTester ?? '';
  roe.projectInfo.clientRepresentative = partial.clientRepresentative ?? '';
  roe.projectInfo.projectStartDate = partial.startDate ?? '';
  roe.projectInfo.projectEndDate = partial.endDate ?? '';
  roe.projectInfo.projectDescription = partial.description ?? '';
  roe.projectInfo.documentClassification = settings?.defaultClassification ?? 'Confidential';
  roe.methodology.projectObjectives = partial.projectObjectives ?? '';
  roe.schedule.startDate = partial.startDate ?? '';
  roe.schedule.endDate = partial.endDate ?? '';
  roe.schedule.timeZone = settings?.defaultTimeZone ?? 'UTC';
  roe.dataHandling.dataMinimizationEnabled = settings?.enforceDataMinimizationByDefault ?? true;
  roe.authorization.authorizedTestingOrganization = testingOrg;
  roe.authorization.clientRepresentativeName = partial.clientRepresentative ?? '';
  roe.authorization.penetrationTesterName = partial.leadTester ?? '';

  const year = new Date().getFullYear();
  const engagementCode = `ENG-${year}-${String(sequenceNumber).padStart(3, '0')}`;

  return {
    id: makeLocalId('eng'),
    engagementCode,
    projectName: partial.projectName ?? 'Untitled Security Engagement',
    clientOrganization: partial.clientOrganization ?? '',
    testingOrganization: testingOrg,
    engagementType,
    leadTester: partial.leadTester ?? '',
    clientRepresentative: partial.clientRepresentative ?? '',
    startDate: partial.startDate ?? '',
    endDate: partial.endDate ?? '',
    status: partial.status ?? 'Draft',
    authorizationStatus: 'Not Authorized',
    authorizationChecklist: {
      writtenAuthorizationSigned: false,
      authorizedRepConfirmed: false,
      scopeBoundariesVerified: false,
      outOfScopeConfirmed: false,
      testingWindowsApproved: false,
      emergencyContactsVerified: false,
      dataHandlingAgreed: false,
    },
    workflowProgress: {},
    reportingChecklistProgress: {},
    description: partial.description ?? '',
    projectObjectives: partial.projectObjectives ?? '',
    roe,
    scopeAssets: [],
    findings: [],
    evidence: [],
    retests: [],
    statusHistory: [],
    reportConfig: createDefaultReportConfig(engagementType, settings),
    governance: createDefaultGovernanceState({
      clientOrganization: partial.clientOrganization ?? '',
      clientRepresentative: partial.clientRepresentative ?? '',
      testingOrganization: testingOrg,
      leadTester: partial.leadTester ?? '',
      startDate: partial.startDate ?? '',
      endDate: partial.endDate ?? '',
      projectObjectives: partial.projectObjectives ?? '',
      timeZone: settings?.defaultTimeZone ?? 'UTC',
      permittedHours: roe.schedule.permittedHours,
      emergencyConditions: roe.emergency.emergencyStopConditions,
    }),
    createdAt: now,
    updatedAt: now,
  };
}

export function createDefaultSettings(): PlatformSettings {
  return {
    experienceMode: 'beginner',
    themeMode: 'dark',
    language: 'en',
    defaultClassification: 'Confidential',
    defaultTimeZone: 'UTC',
    defaultTestingOrganization: '',
    enforceDataMinimizationByDefault: true,
    requireScopeMatchWarning: true,
  };
}
