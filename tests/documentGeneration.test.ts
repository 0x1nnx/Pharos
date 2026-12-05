import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createInitialROEData } from '../src/data/defaultROE';
import { generateROEDocxBuffer } from '../src/services/docxGenerator';
import { buildROEPdf } from '../src/services/pdfGenerator';
import { evaluateROEReadiness } from '../src/services/validationService';

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe('PDF and DOCX Document Generation', () => {
  it('generates a valid PDF even when optional and primary fields are empty', () => {
    const emptyData = createInitialROEData();
    const readiness = evaluateROEReadiness(emptyData);
    const pdf = buildROEPdf(emptyData, readiness);
    const bytes = new Uint8Array(pdf.output('arraybuffer'));
    const header = new TextDecoder().decode(bytes.slice(0, 5));

    expect(header).toBe('%PDF-');
    expect(bytes.byteLength).toBeGreaterThan(2000);
    expect(pdf.getNumberOfPages()).toBeGreaterThanOrEqual(3);
  });

  it('generates a valid PDF with populated data, XSS payloads, and long text inputs', () => {
    const data = createInitialROEData();
    data.projectInfo.projectName = 'Enterprise Perimeter & Cloud Assessment <script>alert(1)</script>';
    data.projectInfo.clientOrganization = 'Global Finance Group';
    data.projectInfo.testingOrganization = 'CipherGuard Security';
    data.projectInfo.leadTester = 'Elena Mercer';
    data.projectInfo.projectStartDate = '2026-11-20';
    data.projectInfo.projectEndDate = '2026-12-04';
    data.projectInfo.executiveSummary = 'Long narrative '.repeat(180);
    data.scope.inScope.push({
      id: '1',
      assetType: 'URL',
      assetIdentifier: 'https://portal.globalfinance.example',
      description: 'Customer portal web app',
      authorizationStatus: 'Authorized',
      notes: 'Auth tokens provided separately via encrypted channel',
    });
    data.scope.outOfScope.push({
      id: '2',
      assetType: 'CIDR Network',
      assetIdentifier: '10.99.0.0/16',
      reason: 'Core settlement environment',
      notes: '',
    });
    data.methodology.selectedMethodologies = ['Grey Box Testing', 'Web Application Penetration Testing'];
    data.authorization.hasPreparationAuthority = true;

    const readiness = evaluateROEReadiness(data);
    const pdf = buildROEPdf(data, readiness);
    const bytes = new Uint8Array(pdf.output('arraybuffer'));
    const header = new TextDecoder().decode(bytes.slice(0, 5));

    expect(header).toBe('%PDF-');
    expect(bytes.byteLength).toBeGreaterThan(4000);
  });

  it('generates a valid DOCX archive with empty fields and with populated long inputs', async () => {
    const emptyData = createInitialROEData();
    const emptyBuf = await generateROEDocxBuffer(emptyData, evaluateROEReadiness(emptyData));
    // DOCX is a ZIP container starting with PK (0x50 0x4B)
    expect(emptyBuf[0]).toBe(0x50);
    expect(emptyBuf[1]).toBe(0x4b);
    expect(emptyBuf.byteLength).toBeGreaterThan(3000);

    const populated = createInitialROEData();
    populated.projectInfo.projectName = 'Long & XSS Test <img src=x onerror=alert(1)>';
    populated.projectInfo.clientOrganization = 'Org A';
    populated.projectInfo.testingOrganization = 'Org B';
    populated.projectInfo.projectDescription = 'Detailed engagement text '.repeat(120);
    populated.scope.inScope.push({
      id: 's1',
      assetType: 'Domain',
      assetIdentifier: 'example.com',
      description: 'Primary web domain',
      authorizationStatus: 'Authorized',
      notes: '',
    });
    populated.authorization.hasPreparationAuthority = true;

    const populatedBuf = await generateROEDocxBuffer(populated, evaluateROEReadiness(populated));
    expect(populatedBuf[0]).toBe(0x50);
    expect(populatedBuf[1]).toBe(0x4b);
    expect(populatedBuf.byteLength).toBeGreaterThan(emptyBuf.byteLength);
  });
});

describe('Security Invariants: Zero Persistence & Zero Unsafe HTML', () => {
  it('never uses localStorage, sessionStorage, indexedDB, cookies, eval, or dangerouslySetInnerHTML in src/', () => {
    const srcFiles = collectSourceFiles(path.resolve(__dirname, '../src'));
    expect(srcFiles.length).toBeGreaterThan(10);

    const forbiddenPatterns = [
      /\b(?:window\.)?localStorage\s*(?:\.|\[)/,
      /\b(?:window\.)?sessionStorage\s*(?:\.|\[)/,
      /\b(?:window\.)?indexedDB\s*(?:\.|\[)/,
      /document\.cookie/,
      /dangerouslySetInnerHTML/,
      /\beval\s*\(/,
      /\bnew Function\s*\(/,
    ];

    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf8');
      for (const pattern of forbiddenPatterns) {
        expect(content, `${file} matched forbidden pattern ${pattern}`).not.toMatch(pattern);
      }
    }
  });
});
