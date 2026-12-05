import { describe, expect, it } from 'vitest';
import {
  buildCVSS4Vector,
  calculateCVSS4FromMetrics,
  calculateCVSS4FromVector,
  DEFAULT_CVSS4_METRICS,
  parseCVSS4VectorToMetrics,
} from '../src/services/cvss4';
import { validateEvidenceBytes } from '../src/services/evidenceValidator';

describe('Official CVSS 4.0 Calculator Integration', () => {
  it('calculates maximum 10.0 Critical score for full impact network vector', () => {
    const res = calculateCVSS4FromVector(
      'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:H/SI:H/SA:H'
    );
    expect(res.valid).toBe(true);
    expect(res.score).toBe(10.0);
    expect(res.severity).toBe('Critical');
  });

  it('calculates expected 9.3 Critical score when subsequent impact is None', () => {
    const res = calculateCVSS4FromVector(
      'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N'
    );
    expect(res.valid).toBe(true);
    expect(res.score).toBe(9.3);
    expect(res.severity).toBe('Critical');
  });

  it('returns 0.0 Informational for zero-impact vector', () => {
    const res = calculateCVSS4FromMetrics({
      ...DEFAULT_CVSS4_METRICS,
      VC: 'N',
      VI: 'N',
      VA: 'N',
      SC: 'N',
      SI: 'N',
      SA: 'N',
    });
    expect(res.valid).toBe(true);
    expect(res.score).toBe(0.0);
    expect(res.severity).toBe('Informational');
  });

  it('rejects malformed or incomplete CVSS 4.0 vectors', () => {
    const badPrefix = calculateCVSS4FromVector('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H');
    expect(badPrefix.valid).toBe(false);
    expect(badPrefix.score).toBeNull();

    const incomplete = calculateCVSS4FromVector('CVSS:4.0/AV:N/AC:L');
    expect(incomplete.valid).toBe(false);
    expect(incomplete.score).toBeNull();
  });

  it('round-trips CVSS4Metrics through buildCVSS4Vector and parseCVSS4VectorToMetrics', () => {
    const vector = buildCVSS4Vector({
      AV: 'A',
      AC: 'H',
      AT: 'P',
      PR: 'L',
      UI: 'P',
      VC: 'H',
      VI: 'L',
      VA: 'N',
      SC: 'L',
      SI: 'N',
      SA: 'H',
      E: 'P',
    });
    const parsed = parseCVSS4VectorToMetrics(vector);
    expect(parsed).not.toBeNull();
    expect(parsed?.AV).toBe('A');
    expect(parsed?.E).toBe('P');
    const scored = calculateCVSS4FromVector(vector);
    expect(scored.valid).toBe(true);
    expect(scored.score).not.toBeNull();
  });
});

describe('Evidence Magic-Byte & Security Validation', () => {
  it('accepts valid PNG, JPEG, WebP, and plain text signatures with sanitized filenames', () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const pngRes = validateEvidenceBytes(pngBytes, '../../proof screenshot!.png', 'image/png');
    expect(pngRes.valid).toBe(true);
    expect(pngRes.detectedType).toBe('image/png');
    expect(pngRes.sanitizedFilename).not.toContain('..');
    expect(pngRes.sanitizedFilename?.endsWith('.png')).toBe(true);

    const jpgBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const jpgRes = validateEvidenceBytes(jpgBytes, 'capture.jpeg', 'image/jpeg');
    expect(jpgRes.valid).toBe(true);
    expect(jpgRes.detectedType).toBe('image/jpeg');

    const webpBytes = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const webpRes = validateEvidenceBytes(webpBytes, 'ui.webp', 'image/webp');
    expect(webpRes.valid).toBe(true);
    expect(webpRes.detectedType).toBe('image/webp');

    const txtBytes = new TextEncoder().encode('HTTP/1.1 200 OK\nX-Debug: redacted');
    const txtRes = validateEvidenceBytes(txtBytes, 'http-trace.log', 'text/plain');
    expect(txtRes.valid).toBe(true);
    expect(txtRes.detectedType).toBe('text/plain');
  });

  it('rejects SVG, HTML, script payloads, mismatched extensions, and oversized payloads', () => {
    const svgBytes = new TextEncoder().encode('<svg onload="alert(1)"></svg>');
    expect(validateEvidenceBytes(svgBytes, 'xss.svg', 'image/svg+xml').valid).toBe(false);
    expect(validateEvidenceBytes(svgBytes, 'disguised.txt', 'text/plain').valid).toBe(false);

    const htmlBytes = new TextEncoder().encode('<!DOCTYPE html><script>alert(1)</script>');
    expect(validateEvidenceBytes(htmlBytes, 'payload.html', 'text/html').valid).toBe(false);
    expect(validateEvidenceBytes(htmlBytes, 'note.txt', 'text/plain').valid).toBe(false);

    const fakePng = new TextEncoder().encode('MZ executable header');
    expect(validateEvidenceBytes(fakePng, 'malware.png', 'image/png').valid).toBe(false);

    const empty = new Uint8Array(0);
    expect(validateEvidenceBytes(empty, 'empty.txt', 'text/plain').valid).toBe(false);

    const oversized = new Uint8Array(5 * 1024 * 1024 + 10);
    oversized.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(validateEvidenceBytes(oversized, 'huge.png', 'image/png').valid).toBe(false);

    const tinyPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(
      validateEvidenceBytes(tinyPng, 'overbudget.png', 'image/png', 25 * 1024 * 1024).valid
    ).toBe(false);
  });
});
