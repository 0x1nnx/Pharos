import { describe, expect, it } from 'vitest';
import {
  doScopeIdentifiersConflict,
  isValidCIDR,
  isValidDomain,
  isValidIP,
  isValidIPRange,
  isValidIPv4,
  isValidIPv6,
  isValidSubdomain,
  isValidURL,
  validateAssetIdentifier,
} from '../src/utils/networkValidators';
import {
  escapeHtml,
  preventFormulaInjection,
  sanitizeFilename,
  sanitizeSingleLine,
  sanitizeText,
} from '../src/utils/sanitization';

describe('Network & Asset Validators', () => {
  it('validates IPv4 and IPv6 addresses accurately', () => {
    expect(isValidIPv4('192.168.1.1')).toBe(true);
    expect(isValidIPv4('203.0.113.255')).toBe(true);
    expect(isValidIPv4('256.1.1.1')).toBe(false);
    expect(isValidIPv4('10.0.0')).toBe(false);
    expect(isValidIPv6('2001:db8::1')).toBe(true);
    expect(isValidIPv6('fe80::1ff:fe23:4567:890a')).toBe(true);
    expect(isValidIP('2001:db8::1')).toBe(true);
    expect(isValidIP('not-an-ip')).toBe(false);
  });

  it('validates IP ranges and enforces start <= end', () => {
    expect(isValidIPRange('10.0.0.1-10.0.0.50')).toBe(true);
    expect(isValidIPRange('10.0.0.10-50')).toBe(true);
    expect(isValidIPRange('10.0.0.50-10.0.0.10')).toBe(false);
    expect(isValidIPRange('10.0.0.10-300')).toBe(false);
  });

  it('validates IPv4 and IPv6 CIDR blocks', () => {
    expect(isValidCIDR('10.20.0.0/16')).toBe(true);
    expect(isValidCIDR('192.168.1.0/24')).toBe(true);
    expect(isValidCIDR('2001:db8::/32')).toBe(true);
    expect(isValidCIDR('10.20.0.0/33')).toBe(false);
    expect(isValidCIDR('2001:db8::/129')).toBe(false);
    expect(isValidCIDR('10.20.0.0')).toBe(false);
  });

  it('validates domains, subdomains, and strict http/https URLs', () => {
    expect(isValidDomain('example.com')).toBe(true);
    expect(isValidDomain('https://example.com')).toBe(false);
    expect(isValidSubdomain('api.staging.example.com')).toBe(true);
    expect(isValidSubdomain('*.example.com')).toBe(true);
    expect(isValidSubdomain('example.com')).toBe(false);

    expect(isValidURL('https://portal.example.com/login')).toBe(true);
    expect(isValidURL('http://192.168.1.10:8080/api')).toBe(true);
    expect(isValidURL('javascript:alert(1)')).toBe(false);
    expect(isValidURL('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isValidURL('https://user:pass@example.com')).toBe(false);
  });

  it('validates asset identifiers by asset type and rejects unsafe characters', () => {
    expect(validateAssetIdentifier('CIDR Network', '172.16.0.0/12').valid).toBe(true);
    expect(validateAssetIdentifier('CIDR Network', '172.16.0.0/99').valid).toBe(false);
    expect(validateAssetIdentifier('Domain', '<script>alert(1)</script>').valid).toBe(false);
  });

  it('detects scope conflicts across matching domains, URLs, and IP/CIDR containment', () => {
    expect(doScopeIdentifiersConflict('10.20.1.15', '10.20.0.0/16')).toBe(true);
    expect(doScopeIdentifiersConflict('10.20.0.0/24', '10.20.0.0/16')).toBe(true);
    expect(doScopeIdentifiersConflict('192.168.1.5', '10.20.0.0/16')).toBe(false);
    expect(doScopeIdentifiersConflict('https://api.example.com/v1', 'api.example.com')).toBe(true);
  });
});

describe('Sanitization, XSS, Formula Injection & Filename Safety', () => {
  it('sanitizes control characters and bidi overrides while preserving clean prose', () => {
    const dirty = 'Test\u0000Project\u202Eevil\r\nLine2';
    expect(sanitizeText(dirty)).toBe('TestProjectevil\nLine2');
    expect(sanitizeSingleLine('Line1\nLine2\tTab')).toBe('Line1 Line2 Tab');
  });

  it('escapes HTML metacharacters safely', () => {
    const payload = '<img src=x onerror="alert(1)">';
    const escaped = escapeHtml(payload);
    expect(escaped).not.toContain('<');
    expect(escaped).not.toContain('>');
    expect(escaped).toContain('&lt;img');
  });

  it('neutralizes CSV/spreadsheet formula injection characters', () => {
    expect(preventFormulaInjection('=cmd|"/C calc"!A0')).toBe("'=cmd|\"/C calc\"!A0");
    expect(preventFormulaInjection('+1+1')).toBe("'+1+1");
    expect(preventFormulaInjection('-2+3')).toBe("'-2+3");
    expect(preventFormulaInjection('@SUM(1,2)')).toBe("'@SUM(1,2)");
    expect(preventFormulaInjection('Normal text')).toBe('Normal text');
  });

  it('sanitizes filenames against path traversal and reserved OS names', () => {
    expect(sanitizeFilename('../../etc/passwd', 'pdf')).toBe('etc-passwd.pdf');
    expect(sanitizeFilename('..\\..\\secret\\roe', 'docx')).toBe('secret-roe.docx');
    expect(sanitizeFilename('CON', 'pdf')).toBe('secure-roe-document.pdf');
    expect(sanitizeFilename('Q4 <Core> Test / ROE', 'pdf')).toBe('q4-core-test-roe.pdf');
  });
});
