import {
  HIGH_IMPACT_ACTIVITIES,
  TESTING_ACTIVITIES,
  type ActivityRule,
  type ROEDocumentData,
  type TestingActivityName,
} from '../types/roe';

const ACTIVITY_DESCRIPTIONS: Record<TestingActivityName, string> = {
  'Port Scanning': 'TCP/UDP port discovery and service banner enumeration on authorized targets.',
  'Vulnerability Scanning': 'Automated vulnerability identification using non-destructive checks.',
  Exploitation: 'Active exploitation of identified vulnerabilities to validate risk and impact.',
  'Privilege Escalation': 'Attempting to elevate privileges from unprivileged or standard user access.',
  'Password Testing': 'Credential strength assessment, password spraying, or offline hash auditing.',
  'Social Engineering': 'Pretexting, vishing, or human-factor elicitation targeting authorized staff.',
  'Phishing Simulations': 'Simulated phishing email campaigns against approved recipient groups.',
  'Denial of Service Testing': 'Stress, volumetric, or resource-exhaustion testing impacting availability.',
  'Data Access': 'Reading or inspecting sensitive data solely to prove exposure depth.',
  'Data Exfiltration': 'Copying or transferring data outside target systems or networks.',
  'Persistence Testing': 'Establishing persistent access mechanisms, scheduled tasks, or backdoors.',
  'Lateral Movement': 'Pivoting from an initial compromised host to other in-scope systems.',
  'Physical Security Testing': 'Physical facility entry, badge cloning, or hardware tampering tests.',
  'Wireless Testing': 'Assessment of corporate Wi-Fi, guest wireless, or RF infrastructure.',
};

export function createDefaultRules(): ActivityRule[] {
  return TESTING_ACTIVITIES.map((activity) => ({
    activity,
    // Safe-by-default: never automatically authorize any testing activity, especially high-impact ones.
    status: HIGH_IMPACT_ACTIVITIES.has(activity) ? 'Prohibited' : 'Requires Prior Written Approval',
    description: ACTIVITY_DESCRIPTIONS[activity],
    restrictions: HIGH_IMPACT_ACTIVITIES.has(activity)
      ? 'Strictly prohibited unless explicitly authorized in writing with defined safeguards.'
      : 'Rate-limited and restricted strictly to explicitly authorized scope.',
  }));
}

export function createInitialROEData(): ROEDocumentData {
  return {
    projectInfo: {
      projectName: '',
      clientOrganization: '',
      testingOrganization: '',
      leadTester: '',
      clientRepresentative: '',
      projectDescription: '',
      executiveSummary: '',
      projectStartDate: '',
      projectEndDate: '',
      documentVersion: '1.0',
      documentClassification: 'Confidential',
    },
    scope: {
      inScope: [],
      outOfScope: [],
    },
    methodology: {
      selectedMethodologies: [],
      projectObjectives: '',
      customMethodologyDetails: '',
    },
    rules: {
      activities: createDefaultRules(),
      generalRestrictions: '',
    },
    schedule: {
      startDate: '',
      endDate: '',
      permittedDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      permittedHours: '',
      timeZone: 'UTC',
      testingWindows: [],
      maintenanceWindows: '',
      blackoutPeriods: [],
      scheduledInterruptions: '',
    },
    emergency: {
      emergencyContactName: '',
      emergencyContactEmail: '',
      emergencyContactPhone: '',
      secondaryEmergencyContact: '',
      incidentEscalationProcedure: '',
      emergencyStopConditions: '',
      testTerminationProcedure: '',
      communicationRequirements: '',
      reportingProcess: '',
    },
    communication: {
      primaryChannel: '',
      secondaryChannel: '',
      reportingFrequency: '',
      incidentReportingRequirements: '',
      severityEscalationRequirements: '',
      representatives: [],
    },
    dataHandling: {
      dataMinimizationEnabled: true,
      sensitiveDataHandlingRules:
        'Apply strict data minimization. Do not store raw production PII, payment card data, actual credentials, or secret keys. Record only minimal redacted proof-of-concept evidence.',
      dataRetentionPeriod: '30 days after final report acceptance',
      evidenceStorageRequirements:
        'Store assessment artifacts only on encrypted, access-controlled assessment workstations.',
      encryptionRequirements:
        'AES-256 at rest and TLS 1.3 / PGP encryption for all report and artifact transfers.',
      dataDestructionProcedure:
        'Cryptographic erasure and verified deletion of all temporary logs, artifacts, and copies upon retention expiration.',
      confidentialityRequirements:
        'All findings, target architectures, and client materials remain strictly confidential and limited to named personnel.',
      transferRestrictions:
        'Do not copy or transfer client data to personal devices, unapproved cloud services, or third-party platforms.',
    },
    authorization: {
      clientAuthorizationStatement:
        'The Client Representative confirms organizational authority over the explicitly listed in-scope systems and authorizes the Testing Organization to perform the approved assessment activities strictly within the boundaries, schedule, and restrictions defined in this Rules of Engagement document.',
      authorizedTestingOrganization: '',
      authorizedPersonnel: '',
      authorizedAssetsSummary: '',
      approvalDate: '',
      clientRepresentativeName: '',
      clientRepresentativeTitle: '',
      clientSignaturePlaceholder: 'Client Representative Signature & Date',
      penetrationTesterName: '',
      penetrationTesterTitle: '',
      penetrationTesterSignaturePlaceholder: 'Lead Penetration Tester Signature & Date',
      hasPreparationAuthority: false,
    },
  };
}
