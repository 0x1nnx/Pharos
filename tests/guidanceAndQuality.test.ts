import { describe, expect, it } from 'vitest';
import {
  GUIDED_WORKFLOW_STAGES,
  LEGAL_GUIDANCE_TOPICS,
  PERSISTENT_LEGAL_NOTICE,
} from '../src/data/beginnerCurriculum';
import { createNewEngagement, makeLocalId } from '../src/data/defaultEngagement';
import { FINDING_FIELD_GUIDES, REPORT_WRITING_GUIDES } from '../src/data/reportingGuide';
import {
  canSetAuthorizationStatus,
  evaluateAuthorizationReadiness,
} from '../src/services/authorizationService';
import { calculateCVSS4FromVector } from '../src/services/cvss4';
import { evaluateDocumentationQuality } from '../src/services/integrityService';
import { AUTHORIZATION_CHECKLIST_ITEMS, type Engagement, type VulnerabilityFinding } from '../src/types/platform';

function buildFullyAuthorizedEngagement(): Engagement {
  const engagement = createNewEngagement({
    projectName: 'Redline Core Web Assessment',
    clientOrganization: 'Meridian Logistics Ltd.',
    testingOrganization: 'Apex Cyber Assurance',
    engagementType: 'Web Application Assessment',
    leadTester: 'Jordan Vance, OSCP',
    clientRepresentative: 'Elena Rostova, CISO',
    startDate: '2026-11-01',
    endDate: '2026-11-15',
    description: 'Authorized grey-box web application assessment.',
  });

  engagement.scopeAssets = [
    {
      id: 'ast-in-1',
      assetCode: 'AST-001',
      assetType: 'Web Application',
      identifier: 'https://portal.meridian.example',
      description: 'Customer portal',
      authorizationStatus: 'Authorized',
      classification: 'In Scope',
      notes: '',
    },
    {
      id: 'ast-out-1',
      assetCode: 'AST-002',
      assetType: 'CIDR Range',
      identifier: '10.99.0.0/16',
      description: 'Payroll enclave',
      authorizationStatus: 'Pending Written Approval',
      classification: 'Out of Scope',
      notes: 'Explicitly excluded',
    },
  ];

  engagement.roe.authorization.clientAuthorizationStatement =
    'Meridian Logistics authorizes Apex Cyber Assurance to test listed in-scope assets during approved windows.';
  engagement.roe.authorization.hasPreparationAuthority = true;
  engagement.roe.emergency.emergencyContactName = 'Marcus Chen';
  engagement.roe.emergency.emergencyContactPhone = '+1-555-019-8400';

  for (const item of AUTHORIZATION_CHECKLIST_ITEMS) {
    engagement.authorizationChecklist[item.key] = true;
  }

  return engagement;
}

function buildValidFinding(engagementId: string, idx = 1): VulnerabilityFinding {
  const vector = 'CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N';
  const cvss = calculateCVSS4FromVector(vector);
  const now = new Date().toISOString();
  return {
    id: makeLocalId('fnd'),
    findingId: `FND-${String(idx).padStart(3, '0')}`,
    engagementId,
    title: 'Broken Object Level Authorization on User Export API',
    description: 'Authenticated standard users can retrieve arbitrary customer export records by incrementing userId.',
    affectedAsset: 'https://portal.meridian.example',
    affectedEndpoint: '/api/v1/users/104/export',
    category: 'Authorization',
    severity: cvss.severity,
    severitySource: 'Calculated (CVSS 4.0)',
    cvssVersion: '4.0',
    cvssScore: cvss.score,
    cvssVector: cvss.vector,
    likelihood: 'High',
    impactRating: 'Major',
    cweId: 'CWE-639',
    cveId: '',
    cveVerified: true,
    proofOfConcept: 'Sent authenticated GET /api/v1/users/104/export with low-privilege token; HTTP 200 returned.',
    technicalDetails: 'Controller endpoint queries database by path parameter without comparing session subject ID.',
    rootCause: 'Missing centralized object ownership check in the user-export service layer.',
    evidenceIds: [],
    evidenceReferences: 'redacted-export-response.png',
    businessImpact: 'Unauthorized access to sensitive customer profile records.',
    exploitationPrerequisites: 'Valid low-privilege customer session.',
    remediationRecommendations: 'Enforce server-side ownership validation against the authenticated session principal.',
    references: 'OWASP API1:2023',
    status: 'Open',
    createdAt: now,
    updatedAt: now,
  };
}

describe('Authorization Guard & Legal Readiness', () => {
  it('blocks Authorized status on blank engagement and never treats empty fields as permission', () => {
    const blank = createNewEngagement({
      projectName: 'Blank Test',
      clientOrganization: '',
      testingOrganization: '',
    });

    expect(blank.authorizationStatus).toBe('Not Authorized');
    const readiness = evaluateAuthorizationReadiness(blank);
    expect(readiness.isReadyToAuthorize).toBe(false);
    expect(readiness.missingRequirements.length).toBeGreaterThanOrEqual(6);

    const check = canSetAuthorizationStatus(blank, 'Authorized');
    expect(check.allowed).toBe(false);
    expect(check.missingRequirements.length).toBeGreaterThan(0);

    // Non-Authorized statuses remain permitted
    expect(canSetAuthorizationStatus(blank, 'Authorization Pending').allowed).toBe(true);
    expect(canSetAuthorizationStatus(blank, 'Suspended').allowed).toBe(true);
  });

  it('requires all mandatory fields AND all 7 checklist items before allowing Authorized', () => {
    const engagement = buildFullyAuthorizedEngagement();
    expect(canSetAuthorizationStatus(engagement, 'Authorized').allowed).toBe(true);

    // Unchecking a single checklist item blocks authorization
    engagement.authorizationChecklist.emergencyContactsVerified = false;
    const blocked = canSetAuthorizationStatus(engagement, 'Authorized');
    expect(blocked.allowed).toBe(false);
    expect(blocked.missingRequirements.some((m) => m.toLowerCase().includes('emergency contact'))).toBe(true);
  });
});

describe('Documentation Quality Checker (12 Rules)', () => {
  it('passes cleanly on a complete, consistent engagement without mutating input state', () => {
    const engagement = buildFullyAuthorizedEngagement();
    engagement.authorizationStatus = 'Authorized';
    engagement.status = 'In Progress';
    engagement.findings.push(buildValidFinding(engagement.id, 1));

    const snapshot = JSON.stringify(engagement);
    const report = evaluateDocumentationQuality(engagement);

    expect(JSON.stringify(engagement)).toBe(snapshot);
    expect(report.blockingCount).toBe(0);
    expect(report.warningCount).toBe(0);
    expect(report.isCleanForSignOff).toBe(true);
  });

  it('detects all core quality issues: scope conflicts, out-of-scope findings, missing rootCause, CVSS mismatch, duplicate IDs, missing remediation, evidence issues, retest violations, inverted dates/statuses, and unsupported claims', () => {
    const engagement = buildFullyAuthorizedEngagement();
    engagement.authorizationStatus = 'Not Authorized';
    engagement.status = 'In Progress';
    engagement.startDate = '2026-11-20';
    engagement.endDate = '2026-11-10'; // Inverted dates

    // Scope overlap
    engagement.scopeAssets.push({
      id: 'ast-overlap',
      assetCode: 'AST-003',
      assetType: 'IPv4 Address',
      identifier: '10.99.1.5',
      description: 'Overlaps 10.99.0.0/16 out-of-scope',
      authorizationStatus: 'Authorized',
      classification: 'In Scope',
      notes: '',
    });

    // Broken evidence item missing description
    engagement.evidence.push({
      id: 'ev-1',
      engagementId: engagement.id,
      findingId: null,
      filename: 'capture.png',
      mimeType: 'image/png',
      sizeBytes: 1024,
      dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      description: '',
      includeInReport: true,
      uploadedAt: new Date().toISOString(),
    });

    const f1 = buildValidFinding(engagement.id, 1);
    f1.affectedAsset = '10.99.0.50'; // Out-of-scope target
    f1.technicalDetails = ''; // Missing technical details
    f1.rootCause = ''; // Missing root cause
    f1.cvssScore = 1.0; // Mismatched CVSS score
    f1.remediationRecommendations = ''; // Missing remediation
    f1.evidenceIds = ['ev-missing']; // Broken evidence reference
    f1.status = 'Remediated'; // Remediated without retest record

    const f2 = buildValidFinding(engagement.id, 1); // Duplicate FND-001
    f2.cvssVector = 'CVSS:4.0/INVALID'; // Invalid CVSS 4.0 vector

    const f3 = buildValidFinding(engagement.id, 3);
    f3.findingId = 'BUG-3'; // Non-standard ID format

    engagement.findings.push(f1, f2, f3);

    engagement.retests.push({
      id: 'ret-orphan',
      engagementId: engagement.id,
      findingId: 'nonexistent-id',
      retestDate: '2026-11-01', // Earlier than engagement startDate 2026-11-20
      previousStatus: 'Open',
      newStatus: 'Needs Retesting',
      outcome: 'Not Remediated',
      retestNotes: '',
      evidenceIds: [],
      testerNotes: '',
      recordedAt: new Date().toISOString(),
    });

    engagement.roe.projectInfo.executiveSummary =
      'The environment is 100% secure and no vulnerabilities were found.';
    engagement.reportConfig.conclusion = 'All findings have been remediated.';

    const report = evaluateDocumentationQuality(engagement);
    const titles = report.issues.map((i) => i.title);

    expect(report.isCleanForSignOff).toBe(false);
    expect(report.blockingCount).toBeGreaterThanOrEqual(10);
    expect(titles.some((t) => t.includes('Conflicting Scope Classification'))).toBe(true);
    expect(titles.some((t) => t.includes('References Out-of-Scope Asset'))).toBe(true);
    expect(titles.some((t) => t.includes('Missing Technical Description'))).toBe(true);
    expect(titles.some((t) => t.includes('Missing Root Cause Analysis'))).toBe(true);
    expect(titles.some((t) => t.includes('CVSS Score Mismatch'))).toBe(true);
    expect(titles.some((t) => t.includes('Invalid CVSS 4.0 Vector'))).toBe(true);
    expect(titles.some((t) => t.includes('Duplicate Finding ID'))).toBe(true);
    expect(titles.some((t) => t.includes('Non-Standard Finding ID'))).toBe(true);
    expect(titles.some((t) => t.includes('Missing Remediation Recommendations'))).toBe(true);
    expect(titles.some((t) => t.includes('References Missing Evidence Item'))).toBe(true);
    expect(titles.some((t) => t.includes('Missing Description'))).toBe(true);
    expect(titles.some((t) => t.includes('Marked Remediated Without Verified Retest'))).toBe(true);
    expect(titles.some((t) => t.includes('Orphaned Retest Record'))).toBe(true);
    expect(titles.some((t) => t.includes('End Date Precedes Start Date'))).toBe(true);
    expect(titles.some((t) => t.includes('Contradicts "Not Authorized"'))).toBe(true);
    expect(titles.some((t) => t.includes('Absolute Security Guarantee'))).toBe(true);
    expect(titles.some((t) => t.includes('Contradictory "No Vulnerabilities" Claim'))).toBe(true);
    expect(titles.some((t) => t.includes('Unsupported "All Findings Remediated" Claim'))).toBe(true);
  });
});

describe('Beginner Workflow, Legal Curriculum & Reporting Assistant Completeness', () => {
  it('includes all 13 guided workflow stages with illustrative examples and actionable checklists', () => {
    expect(GUIDED_WORKFLOW_STAGES).toHaveLength(13);
    for (let i = 0; i < GUIDED_WORKFLOW_STAGES.length; i++) {
      const stage = GUIDED_WORKFLOW_STAGES[i];
      expect(stage.number).toBe(i + 1);
      expect(stage.explanation.length).toBeGreaterThan(20);
      expect(stage.whyItMatters.length).toBeGreaterThan(20);
      expect(stage.requiredInformation.length).toBeGreaterThanOrEqual(2);
      expect(stage.checklist.length).toBeGreaterThanOrEqual(2);
      expect(stage.commonMistakes.length).toBeGreaterThanOrEqual(2);
      expect(stage.recommendations.length).toBeGreaterThanOrEqual(1);
      expect(stage.exampleDocumentation).toContain('[ILLUSTRATIVE EXAMPLE');
      expect(stage.completionCriteria.length).toBeGreaterThan(10);
      expect(stage.targetSection).toBeTruthy();
    }
  });

  it('includes all 12 legal guidance topics and exact persistent notice', () => {
    expect(LEGAL_GUIDANCE_TOPICS).toHaveLength(12);
    expect(PERSISTENT_LEGAL_NOTICE).toBe(
      'Only perform security testing on systems for which you have explicit authorization. Pharos provides documentation assistance and does not itself grant legal authorization.'
    );
  });

  it('includes all 11 report writing sections and 14 finding field guides (including Root Cause)', () => {
    expect(REPORT_WRITING_GUIDES).toHaveLength(11);
    for (const guide of REPORT_WRITING_GUIDES) {
      expect(guide.exampleStructure).toContain('[ILLUSTRATIVE EXAMPLE');
      expect(guide.qualityChecklist.length).toBeGreaterThanOrEqual(1);
    }

    expect(FINDING_FIELD_GUIDES).toHaveLength(14);
    expect(FINDING_FIELD_GUIDES.some((f) => f.field === 'Root Cause')).toBe(true);
  });
});
