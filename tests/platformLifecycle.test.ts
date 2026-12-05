import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createNewEngagement, makeLocalId } from '../src/data/defaultEngagement';
import { FINDING_TEMPLATES } from '../src/data/findingTemplates';
import { MANDATORY_SECURITY_SECTIONS, REPORT_TEMPLATES_META } from '../src/data/reportTemplates';
import { calculateCVSS4FromVector } from '../src/services/cvss4';
import { evaluateEngagementIntegrity } from '../src/services/integrityService';
import { generatePentestReportDocxBuffer } from '../src/services/pentestReportDocxGenerator';
import {
  buildPentestReportPdf,
  getVariantSectionSet,
} from '../src/services/pentestReportPdfGenerator';
import {
  PLATFORM_ASSET_TYPES,
  REPORT_TEMPLATES,
  type Engagement,
  type ReportVariant,
  type ScopeAsset,
  type VulnerabilityFinding,
} from '../src/types/platform';
import { validateAssetIdentifier } from '../src/utils/networkValidators';
import { roeScopeToScopeAssets, scopeAssetsToRoeScope } from '../src/utils/scopeSync';

function buildSampleFinding(engagementId: string, idx: number, affectedAsset: string): VulnerabilityFinding {
  const cvss = calculateCVSS4FromVector(
    'CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N'
  );
  const now = new Date().toISOString();
  return {
    id: makeLocalId('fnd'),
    findingId: `FND-${String(idx).padStart(3, '0')}`,
    engagementId,
    title: `Broken Access Control #${idx} <script>alert(${idx})</script>`,
    description: 'Authenticated user can access administrative records via predictable ID.',
    affectedAsset,
    affectedEndpoint: `/api/v1/admin/users/${idx}`,
    category: 'Authorization',
    severity: cvss.severity,
    severitySource: 'Calculated (CVSS 4.0)',
    cvssVersion: '4.0',
    cvssScore: cvss.score,
    cvssVector: cvss.vector,
    likelihood: 'High',
    impactRating: 'Major',
    cweId: 'CWE-639',
    cveId: idx === 1 ? 'CVE-2025-12345' : '',
    cveVerified: idx !== 1,
    proofOfConcept: 'GET /api/v1/admin/users/42 returned HTTP 200 for standard role.',
    technicalDetails: 'Missing object-level role check in controller handler.',
    evidenceIds: [],
    evidenceReferences: 'redacted-response.png',
    businessImpact: 'Unauthorized exposure of sensitive customer account records.',
    exploitationPrerequisites: 'Standard authenticated session token.',
    remediationRecommendations: 'Enforce server-side ownership and role verification before fetching objects.',
    references: 'OWASP API1:2023 Broken Object Level Authorization',
    status: 'Open',
    createdAt: now,
    updatedAt: now,
  };
}

describe('Scope Synchronization, Templates & Engagement Integrity', () => {
  it('validates all 13 platform asset types offline and syncs Scope <-> ROE bi-directionally', () => {
    const sampleValues: Record<(typeof PLATFORM_ASSET_TYPES)[number], string> = {
      'IPv4 Address': '192.0.2.10',
      'IPv6 Address': '2001:db8::1',
      'CIDR Range': '10.20.0.0/16',
      Domain: 'app.example.com',
      Subdomain: 'api.app.example.com',
      URL: 'https://api.app.example.com/v1',
      'Web Application': 'https://portal.example.com',
      API: 'https://api.example.com/graphql',
      'Internal Network': '10.40.0.0/24',
      'External Asset': '203.0.113.5',
      'Cloud Resource': 'arn:aws:s3:::prod-audit-bucket',
      'Mobile Application': 'com.example.mobile',
      'Other Explicitly Authorized Asset': 'Staging Bastion Jumpbox #2',
    };

    const assets: ScopeAsset[] = PLATFORM_ASSET_TYPES.map((type, idx) => {
      const check = validateAssetIdentifier(type, sampleValues[type]);
      expect(check.valid, `Expected ${type} (${sampleValues[type]}) to be valid`).toBe(true);
      return {
        id: `ast-${idx}`,
        assetCode: `AST-${String(idx + 1).padStart(3, '0')}`,
        assetType: type,
        identifier: sampleValues[type],
        description: `${type} target`,
        authorizationStatus: idx === 0 ? 'Pending Written Approval' : 'Authorized',
        classification: idx === 1 ? 'Out of Scope' : idx === 0 ? 'Pending Authorization' : 'In Scope',
        notes: '',
      };
    });

    const roeScope = scopeAssetsToRoeScope(assets);
    expect(roeScope.outOfScope).toHaveLength(1);
    expect(roeScope.inScope).toHaveLength(assets.length - 1);

    const roundTripped = roeScopeToScopeAssets(roeScope, assets);
    expect(roundTripped).toHaveLength(assets.length);
    expect(roundTripped.find((a) => a.id === 'ast-1')?.classification).toBe('Out of Scope');
  });

  it('detects scope conflicts, out-of-scope findings, unverified CVE, and unverified Remediated status', () => {
    const engagement = createNewEngagement({
      projectName: 'Integrity Audit',
      clientOrganization: 'Acme Health',
      testingOrganization: 'BluePeak Security',
    });

    engagement.scopeAssets = [
      {
        id: 'in-1',
        assetCode: 'AST-001',
        assetType: 'CIDR Range',
        identifier: '10.10.0.0/16',
        description: 'Corp internal segment',
        authorizationStatus: 'Authorized',
        classification: 'In Scope',
        notes: '',
      },
      {
        id: 'out-1',
        assetCode: 'AST-002',
        assetType: 'IPv4 Address',
        identifier: '10.10.5.5',
        description: 'Excluded payroll host',
        authorizationStatus: 'Pending Written Approval',
        classification: 'Out of Scope',
        notes: '',
      },
    ];

    const finding = buildSampleFinding(engagement.id, 1, '10.10.5.5');
    finding.status = 'Remediated'; // Marked remediated without any retest record!
    engagement.findings.push(finding);

    const integrity = evaluateEngagementIntegrity(engagement);
    expect(integrity.scopeConflicts).toHaveLength(1);
    expect(integrity.outOfScopeFindings).toHaveLength(1);
    expect(integrity.unverifiedRemediatedFindings).toHaveLength(1);
    expect(integrity.issues.some((i) => i.title.includes('Unverified CVE'))).toBe(true);
  });

  it('provides 14 customizable example templates and all 8 report templates with mandatory guardrails', () => {
    expect(FINDING_TEMPLATES.length).toBeGreaterThanOrEqual(14);
    for (const tpl of REPORT_TEMPLATES) {
      expect(REPORT_TEMPLATES_META[tpl]).toBeDefined();
      expect(REPORT_TEMPLATES_META[tpl].mandatorySections).toEqual(MANDATORY_SECURITY_SECTIONS);
    }
  });
});

describe('Pentest Report PDF & DOCX Generation', () => {
  it('generates valid PDF and DOCX across all 5 variants and handles 25+ findings cleanly', async () => {
    const engagement: Engagement = createNewEngagement({
      projectName: 'Northstar Banking Assessment',
      clientOrganization: 'Northstar Financial',
      testingOrganization: 'Apex Cyber Assurance',
      engagementType: 'Web Application Assessment',
      leadTester: 'Jordan Vance',
      clientRepresentative: 'Morgan Lee',
      startDate: '2026-11-01',
      endDate: '2026-11-15',
      description: 'Authorized grey-box web application & API security assessment.',
      projectObjectives: 'Validate authentication, authorization, and data protection controls.',
    });

    engagement.scopeAssets = [
      {
        id: 'sc-1',
        assetCode: 'AST-001',
        assetType: 'Web Application',
        identifier: 'https://portal.northstar.example',
        description: 'Customer web portal',
        authorizationStatus: 'Authorized',
        classification: 'In Scope',
        notes: '',
      },
      {
        id: 'sc-2',
        assetCode: 'AST-002',
        assetType: 'CIDR Range',
        identifier: '172.16.0.0/16',
        description: 'Legacy mainframe subnet',
        authorizationStatus: 'Pending Written Approval',
        classification: 'Out of Scope',
        notes: '',
      },
    ];

    for (let i = 1; i <= 26; i++) {
      const f = buildSampleFinding(engagement.id, i, 'https://portal.northstar.example');
      engagement.findings.push(f);
      engagement.reportConfig.selectedFindingIds.push(f.id);
    }

    engagement.retests.push({
      id: 'ret-1',
      engagementId: engagement.id,
      findingId: engagement.findings[0].id,
      retestDate: '2026-11-18',
      previousStatus: 'Open',
      newStatus: 'Remediated',
      outcome: 'Successfully Remediated',
      retestNotes: 'Confirmed HTTP 403 returned for unauthorized role after patch.',
      evidenceIds: [],
      testerNotes: '',
      recordedAt: new Date().toISOString(),
    });
    engagement.findings[0].status = 'Remediated';

    const variants: ReportVariant[] = [
      'full-pentest',
      'executive-summary',
      'technical-findings',
      'retesting-report',
      'remediation-summary',
    ];

    for (const variant of variants) {
      const sectionSet = getVariantSectionSet(engagement, variant);
      expect(sectionSet.coverPage).toBe(true);
      expect(sectionSet.scopeOfAssessment).toBe(true);

      const pdf = buildPentestReportPdf(engagement, variant);
      const pdfBytes = new Uint8Array(pdf.output('arraybuffer'));
      expect(new TextDecoder().decode(pdfBytes.slice(0, 5))).toBe('%PDF-');
      expect(pdfBytes.byteLength).toBeGreaterThan(3000);

      const docxBytes = await generatePentestReportDocxBuffer(engagement, variant);
      expect(docxBytes[0]).toBe(0x50);
      expect(docxBytes[1]).toBe(0x4b);
      expect(docxBytes.byteLength).toBeGreaterThan(4000);
    }
  });
});

describe('Security Invariants Across Entire OpenROE Codebase', () => {
  it('contains zero network/telemetry/storage/unsafe execution calls in src/', () => {
    const srcRoot = path.resolve(__dirname, '../src');
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
      }
    };
    walk(srcRoot);

    const forbidden = [
      /\b(?:window\.)?localStorage\s*(?:\.|\[)/,
      /\b(?:window\.)?sessionStorage\s*(?:\.|\[)/,
      /\b(?:window\.)?indexedDB\s*(?:\.|\[)/,
      /document\.cookie/,
      /dangerouslySetInnerHTML/,
      /\beval\s*\(/,
      /\bnew Function\s*\(/,
      /\bfetch\s*\(/,
      /\bnew XMLHttpRequest\s*\(/,
      /\bnew WebSocket\s*\(/,
    ];

    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const rx of forbidden) {
        expect(text, `${file} matched forbidden pattern ${rx}`).not.toMatch(rx);
      }
    }
  });
});
