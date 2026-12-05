import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createNewEngagement } from '../src/data/defaultEngagement';
import {
  bumpDocumentVersion,
  getEffectiveScopeMatrixStatus,
  getEngagementGovernance,
} from '../src/data/defaultGovernance';
import {
  MAX_AUTH_EVIDENCE_BYTES,
  computeSha256Hex,
  validateAuthEvidenceBytes,
} from '../src/services/authorizationEvidenceService';
import {
  buildGovernanceDocumentPdf,
  buildStructuredPackageDocument,
  generateGovernanceDocxBuffer,
  generatePackageManifest,
} from '../src/services/authorizationPackageGenerator';
import {
  canRepresentRetestingAsAuthorized,
  validateApprovalTransition,
  validateEngagementGovernance,
  validateStateTransition,
} from '../src/services/governanceValidationService';
import { evaluateDocumentationQuality } from '../src/services/integrityService';
import { PACKAGE_DOCUMENT_KEYS } from '../src/types/governance';
import { AUTHORIZATION_CHECKLIST_ITEMS, type Engagement } from '../src/types/platform';
import { roeScopeToScopeAssets } from '../src/utils/scopeSync';
import {
  displayOrNotSpecified,
  escapeHtml,
  sanitizeFilename,
  sanitizeSingleLine,
  sanitizeText,
} from '../src/utils/sanitization';

function buildCompleteGovernedEngagement(referenceDate = '2026-11-10'): Engagement {
  const eng = createNewEngagement({
    projectName: 'Governance Core Audit',
    clientOrganization: 'Meridian Logistics Ltd.',
    testingOrganization: 'Apex Cyber Assurance',
    engagementType: 'Web Application Assessment',
    leadTester: 'Jordan Vance',
    clientRepresentative: 'Elena Rostova',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
    projectObjectives: 'Validate authentication and authorization controls on customer portal.',
  });

  eng.roe.projectInfo.clientOrganization = 'Meridian Logistics Ltd.';
  eng.roe.projectInfo.testingOrganization = 'Apex Cyber Assurance';
  eng.roe.authorization.authorizedTestingOrganization = 'Apex Cyber Assurance';
  eng.roe.authorization.authorizedPersonnel = 'Jordan Vance, Maya Lin';
  eng.roe.authorization.clientAuthorizationStatement =
    'Meridian Logistics Ltd. authorizes Apex Cyber Assurance for the specified assets.';
  eng.roe.authorization.hasPreparationAuthority = true;
  eng.roe.emergency.emergencyContactName = 'Marcus Chen';
  eng.roe.emergency.emergencyContactPhone = '+359-88-555-0190';
  eng.roe.emergency.emergencyStopConditions = 'Immediate stop on availability impact.';

  for (const item of AUTHORIZATION_CHECKLIST_ITEMS) {
    eng.authorizationChecklist[item.key] = true;
  }

  eng.scopeAssets = [
    {
      id: 'ast-1',
      assetCode: 'AST-001',
      assetType: 'Web Application',
      identifier: 'https://portal.meridian.example',
      description: 'Primary portal',
      authorizationStatus: 'Authorized',
      classification: 'In Scope',
      notes: '',
      ownerOrganization: 'Meridian Logistics Ltd.',
      authorizationSource: 'Client CISO Letter',
      authorizationDocRef: 'AUTH-DOC-01',
      matrixStatus: 'Authorized',
      permittedActivities: 'Authenticated web app testing',
      prohibitedActivities: 'DoS, social engineering',
      additionalApprovalReq: 'None',
      validityStart: '2026-11-01',
      validityEnd: '2026-11-30',
      thirdPartyDependency: '',
      thirdPartyApproved: false,
    },
    {
      id: 'ast-2',
      assetCode: 'AST-002',
      assetType: 'CIDR Range',
      identifier: '10.99.0.0/16',
      description: 'Payroll enclave',
      authorizationStatus: 'Pending Written Approval',
      classification: 'Out of Scope',
      notes: 'Explicitly excluded',
      ownerOrganization: 'Meridian Finance',
      authorizationSource: 'Not Authorized',
      authorizationDocRef: '',
      matrixStatus: 'Not Authorized',
      permittedActivities: '',
      prohibitedActivities: 'All testing prohibited',
      additionalApprovalReq: 'N/A',
      validityStart: '',
      validityEnd: '',
      thirdPartyDependency: '',
      thirdPartyApproved: false,
    },
  ];

  const gov = getEngagementGovernance(eng);
  gov.documents = gov.documents.map((doc) => ({
    ...doc,
    approvalStatus: doc.requirement === 'Required' ? 'Approved' : 'Pending',
    effectiveDate: '2026-11-01',
    expirationDate: '2026-11-30',
    issuingOrg: 'Meridian Logistics Ltd.',
    responsibleRep: 'Elena Rostova',
  }));

  gov.letter = {
    ...gov.letter,
    clientLegalEntity: 'Meridian Logistics Ltd.',
    authorizedRepresentative: 'Elena Rostova',
    representativePosition: 'CISO',
    testingOrganization: 'Apex Cyber Assurance',
    leadPenetrationTester: 'Jordan Vance',
    authorizedPersonnel: 'Jordan Vance, Maya Lin',
    engagementPurpose: 'Authorized web security assessment',
    authorizedActivities: 'Manual web application security verification within scope',
    explicitScopeReference: 'AST-001 (https://portal.meridian.example)',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
    testingSchedule: '09:00-17:00 Europe/Sofia',
    specialRestrictions: 'No destructive payloads or stress testing.',
    emergencyTerminationConditions: 'Halt immediately upon notice from SOC.',
    approvalDate: referenceDate,
    documentVersion: '1.0',
  };

  gov.approvals = gov.approvals.map((apr) => {
    if (apr.category === 'Third-Party Approval') {
      return apr;
    }
    return {
      ...apr,
      approverName: 'Elena Rostova',
      organization: 'Meridian Logistics Ltd.',
      role: 'CISO',
      status: 'Approved',
      approvalDate: referenceDate,
      documentReference: 'AUTH-DOC-01',
    };
  });

  eng.governance = gov;
  return eng;
}

describe('Authorization & Engagement Governance Framework', () => {
  it('1. enforces strict authorization state transitions including Suspended -> Active revalidation', () => {
    const eng = buildCompleteGovernedEngagement('2026-11-10');
    const gov = getEngagementGovernance(eng);

    // Draft -> Active directly must be blocked
    const skipToActive = validateStateTransition(eng, 'Active', undefined, 'en', '2026-11-10');
    expect(skipToActive.allowed).toBe(false);

    // Valid Draft -> Pending Approval -> Approved -> Active
    expect(validateStateTransition(eng, 'Pending Approval', undefined, 'en', '2026-11-10').allowed).toBe(true);
    gov.lifecycleState = 'Pending Approval';
    expect(validateStateTransition(eng, 'Approved', undefined, 'en', '2026-11-10').allowed).toBe(true);
    gov.lifecycleState = 'Approved';
    expect(validateStateTransition(eng, 'Active', undefined, 'en', '2026-11-10').allowed).toBe(true);
    gov.lifecycleState = 'Active';

    // Active -> Suspended requires documented reason
    expect(validateStateTransition(eng, 'Suspended', { reason: '' }, 'en', '2026-11-10').allowed).toBe(false);
    expect(
      validateStateTransition(eng, 'Suspended', { reason: 'SOC maintenance' }, 'en', '2026-11-10').allowed
    ).toBe(true);
    gov.lifecycleState = 'Suspended';

    // Suspended -> Active without restart approval & revalidation must fail
    const resumeBlocked = validateStateTransition(eng, 'Active', {}, 'en', '2026-11-10');
    expect(resumeBlocked.allowed).toBe(false);

    const resumeAllowed = validateStateTransition(
      eng,
      'Active',
      {
        reason: 'Restart signed by CISO',
        restartApprovalConfirmed: true,
        revalidatedConditions: true,
      },
      'en',
      '2026-11-10'
    );
    expect(resumeAllowed.allowed).toBe(true);
  });

  it('2. flags missing authorization documents, letter fields, approvals, and emergency contacts as blocking errors', () => {
    const blank = createNewEngagement({
      projectName: 'Missing Auth Test',
      clientOrganization: '',
      testingOrganization: '',
    });

    const summary = validateEngagementGovernance(blank, 'en', '2026-11-10');
    expect(summary.isReadyForActive).toBe(false);
    expect(summary.blockingErrors.length).toBeGreaterThanOrEqual(5);
    expect(summary.blockingErrors.some((e) => e.id === 'gov-emergency-contacts-missing')).toBe(true);
    expect(summary.blockingErrors.some((e) => e.id === 'gov-required-docs-pending')).toBe(true);
    expect(summary.blockingErrors.some((e) => e.id === 'gov-letter-fields-incomplete')).toBe(true);
  });

  it('3. detects expired authorization and blocks Active transition and Retesting', () => {
    const eng = buildCompleteGovernedEngagement('2026-11-10');
    const gov = getEngagementGovernance(eng);
    gov.lifecycleState = 'Active';
    gov.letter.endDate = '2026-11-05'; // expired relative to 2026-11-10

    const summary = validateEngagementGovernance(eng, 'en', '2026-11-10');
    expect(summary.blockingErrors.some((e) => e.id === 'gov-letter-dates-expired')).toBe(true);
    expect(summary.isReadyForActive).toBe(false);

    const retestCheck = canRepresentRetestingAsAuthorized(eng, null, 'en', '2026-11-10');
    expect(retestCheck.authorized).toBe(false);
    expect(retestCheck.reason?.toLowerCase()).toContain('ended');
  });

  it('4. enforces Revoked state across governance validation, Quality Checker, and Retesting', () => {
    const eng = buildCompleteGovernedEngagement('2026-11-10');
    const gov = getEngagementGovernance(eng);
    gov.lifecycleState = 'Revoked';
    gov.documents[0].approvalStatus = 'Revoked';
    eng.scopeAssets[0].matrixStatus = 'Revoked';

    const summary = validateEngagementGovernance(eng, 'en', '2026-11-10');
    expect(summary.blockingErrors.some((e) => e.id === 'gov-state-revoked')).toBe(true);

    const retestCheck = canRepresentRetestingAsAuthorized(eng, null, 'en', '2026-11-10');
    expect(retestCheck.authorized).toBe(false);

    const qc = evaluateDocumentationQuality(eng, 'en');
    expect(qc.blockingCount).toBeGreaterThan(0);
    expect(qc.issues.some((i) => i.id === 'qc-gov-state-revoked')).toBe(true);
  });

  it('5. catches scope matrix mismatches, Out-of-Scope Authorized contradictions, and org mismatches', () => {
    const eng = buildCompleteGovernedEngagement('2026-11-10');
    // Out-of-Scope asset falsely marked Authorized in matrix
    eng.scopeAssets[1].matrixStatus = 'Authorized';
    // In-scope asset missing authorizationDocRef
    eng.scopeAssets[0].authorizationDocRef = '';
    // Testing org mismatch between ROE and Letter
    const gov = getEngagementGovernance(eng);
    gov.letter.testingOrganization = 'Different Security Vendor LLC';

    const summary = validateEngagementGovernance(eng, 'en', '2026-11-10');
    expect(summary.blockingErrors.some((e) => e.id.startsWith('gov-oos-mismatch-'))).toBe(true);
    expect(summary.blockingErrors.some((e) => e.id.startsWith('gov-asset-nodoc-'))).toBe(true);
    expect(summary.warnings.some((w) => w.id === 'gov-mismatch-testing-org')).toBe(true);

    const qc = evaluateDocumentationQuality(eng, 'en');
    expect(qc.issues.some((i) => i.id.startsWith('qc-gov-oos-matrix-'))).toBe(true);
  });

  it('6. enforces third-party permission requirements whenever third-party assets exist', () => {
    const eng = buildCompleteGovernedEngagement('2026-11-10');
    eng.scopeAssets[0].thirdPartyDependency = 'AWS Elastic Load Balancer';
    eng.scopeAssets[0].thirdPartyApproved = false;

    const blocked = validateEngagementGovernance(eng, 'en', '2026-11-10');
    expect(blocked.blockingErrors.some((e) => e.id === 'gov-third-party-required')).toBe(true);
    expect(blocked.blockingErrors.some((e) => e.id.startsWith('gov-asset-3p-missing-'))).toBe(true);

    // Satisfy third-party requirements
    eng.scopeAssets[0].thirdPartyApproved = true;
    const gov = getEngagementGovernance(eng);
    gov.documents = gov.documents.map((d) =>
      d.docType === 'Third-Party Authorization' ? { ...d, approvalStatus: 'Approved' } : d
    );
    gov.approvals = gov.approvals.map((a) =>
      a.category === 'Third-Party Approval'
        ? {
            ...a,
            approverName: 'Cloud Trust Team',
            role: 'Security Review',
            documentReference: 'AWS-PEN-2026-99',
            approvalDate: '2026-11-01',
            status: 'Approved',
          }
        : a
    );

    const resolved = validateEngagementGovernance(eng, 'en', '2026-11-10');
    expect(resolved.blockingErrors.some((e) => e.id.startsWith('gov-asset-3p-missing-'))).toBe(false);
    expect(resolved.blockingErrors.some((e) => e.id === 'gov-third-party-required')).toBe(false);
  });

  it('7. blocks invalid approval transitions (missing fields or Rejected -> Approved without Pending)', () => {
    const eng = buildCompleteGovernedEngagement('2026-11-10');
    const baseRecord = getEngagementGovernance(eng).approvals[0];

    const missingFields = validateApprovalTransition(
      { ...baseRecord, status: 'Pending', approverName: '', role: '', documentReference: '', approvalDate: '' },
      'Approved',
      {}
    );
    expect(missingFields.allowed).toBe(false);
    expect(missingFields.reasons.length).toBeGreaterThanOrEqual(4);

    const skipPending = validateApprovalTransition(
      { ...baseRecord, status: 'Rejected' },
      'Approved',
      {
        approverName: 'Elena Rostova',
        role: 'CISO',
        documentReference: 'AUTH-DOC-01',
        approvalDate: '2026-11-10',
      }
    );
    expect(skipPending.allowed).toBe(false);

    const returnToPending = validateApprovalTransition(
      { ...baseRecord, status: 'Rejected' },
      'Pending',
      {}
    );
    expect(returnToPending.allowed).toBe(true);
  });

  it('8. handles change management versioning and never auto-authorizes newly added scope assets', () => {
    expect(bumpDocumentVersion('1.0')).toBe('1.1');
    expect(bumpDocumentVersion('1.9')).toBe('1.10');

    const eng = buildCompleteGovernedEngagement('2026-11-10');
    const synced = roeScopeToScopeAssets(
      {
        inScope: [
          {
            id: 'roe-in-new',
            assetType: 'Web Application',
            assetIdentifier: 'https://new-api.meridian.example',
            description: 'Scope expansion candidate',
            authorizationStatus: 'Authorized', // Even if ROE row says Authorized, matrix must stay Pending for new assets
            notes: '',
          },
        ],
        outOfScope: [],
      },
      eng.scopeAssets
    );

    const newlyAdded = synced.find((a) => a.identifier === 'https://new-api.meridian.example');
    expect(newlyAdded).toBeDefined();
    expect(getEffectiveScopeMatrixStatus(newlyAdded!)).toBe('Pending');
  });

  it('9. validates authorization evidence magic bytes, rejects spoofed MIME / SVG / oversized files, and computes SHA-256', async () => {
    const validPdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]); // %PDF-1.7
    const pdfRes = validateAuthEvidenceBytes(validPdf, '../Signed<Letter>.pdf', 'application/pdf', 0);
    expect(pdfRes.valid).toBe(true);
    expect(pdfRes.detectedMime).toBe('application/pdf');
    expect(pdfRes.sanitizedFilename).not.toContain('<');
    expect(pdfRes.sanitizedFilename).not.toContain('..');

    const sha = await computeSha256Hex(validPdf);
    expect(sha.status).toBe('Computed');
    expect(sha.hash).toMatch(/^[a-f0-9]{64}$/);

    // Spoofed PDF claiming PNG MIME
    const spoofed = validateAuthEvidenceBytes(validPdf, 'letter.png', 'image/png', 0);
    expect(spoofed.valid).toBe(false);

    // SVG / script payload rejected
    const svgBytes = new TextEncoder().encode('<svg onload="alert(1)"></svg>');
    expect(validateAuthEvidenceBytes(svgBytes, 'diagram.svg', 'image/svg+xml', 0).valid).toBe(false);
    expect(validateAuthEvidenceBytes(svgBytes, 'fake.txt', 'text/plain', 0).valid).toBe(false);

    // Oversized file > 5MB rejected
    const tooBig = new Uint8Array(MAX_AUTH_EVIDENCE_BYTES + 1);
    tooBig.set(validPdf, 0);
    expect(validateAuthEvidenceBytes(tooBig, 'huge.pdf', 'application/pdf', 0).valid).toBe(false);
  });

  it('10. generates all 8 governance deliverables in PDF, DOCX, and SHA-256 manifest without inventing missing fields', async () => {
    const eng = buildCompleteGovernedEngagement('2026-11-10');
    const blank = createNewEngagement({
      projectName: 'Sparse Test',
      clientOrganization: '',
      testingOrganization: '',
    });

    // Missing fields must default to "Not Specified"
    const sparseLetter = buildStructuredPackageDocument(blank, 'authorization-letter');
    expect(sparseLetter.kvRows.some(([, v]) => v === 'Not Specified')).toBe(true);

    for (const key of PACKAGE_DOCUMENT_KEYS) {
      const structured = buildStructuredPackageDocument(eng, key);
      expect(structured.title.length).toBeGreaterThan(0);
      expect(structured.kvRows.length).toBeGreaterThan(0);
    }

    const pdf = buildGovernanceDocumentPdf(eng, 'authorization-letter');
    expect(pdf.getNumberOfPages()).toBeGreaterThanOrEqual(1);

    const docxBytes = await generateGovernanceDocxBuffer(eng, 'authorization-letter');
    expect(docxBytes[0]).toBe(0x50); // 'P'
    expect(docxBytes[1]).toBe(0x4b); // 'K'

    const manifest = await generatePackageManifest(eng, new Date('2026-11-10T12:00:00Z'));
    expect(manifest.entries).toHaveLength(PACKAGE_DOCUMENT_KEYS.length);
    for (const entry of manifest.entries) {
      expect(entry.sha256Hash).toMatch(/^[a-f0-9]{64}$/);
    }
  });

  it('11. maintains zero-persistence with no localStorage, sessionStorage, indexedDB, or cookies in governance modules', () => {
    const filesToScan = [
      'src/context/OpenROEContext.tsx',
      'src/services/governanceValidationService.ts',
      'src/services/authorizationEvidenceService.ts',
      'src/services/authorizationPackageGenerator.ts',
      'src/pages/AuthorizationGovernancePage.tsx',
    ];
    for (const rel of filesToScan) {
      const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      expect(src).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie/);
    }
  });

  it('12. sanitizes XSS payloads across governance text, filenames, and HTML escaping', () => {
    const xss = '<script>alert("xss")</script><img src=x onerror=alert(1)>';
    const cleanSingle = sanitizeSingleLine(xss, 200);
    const cleanMulti = sanitizeText(xss, 500);
    const cleanFile = sanitizeFilename(xss, 'pdf', 'fallback');
    const escaped = escapeHtml(xss);

    expect(cleanSingle).not.toContain('\x00');
    expect(cleanMulti).not.toContain('\x00');
    expect(cleanFile).toMatch(/^[a-zA-Z0-9._-]+$/);
    expect(cleanFile.endsWith('.pdf')).toBe(true);
    expect(escaped).not.toContain('<script>');
    expect(escaped).toContain('&lt;script&gt;');
    expect(displayOrNotSpecified('')).toBe('Not Specified');
  });
});
