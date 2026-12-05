import type { PlatformAssetType } from '../types/platform';
import type { AssetType } from '../types/roe';

const IPV4_OCTET = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
const IPV4_REGEX = new RegExp(`^${IPV4_OCTET}\\.${IPV4_OCTET}\\.${IPV4_OCTET}\\.${IPV4_OCTET}$`);

// Comprehensive IPv6 regex supporting standard and compressed :: forms
const IPV6_REGEX =
  /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;

const DOMAIN_LABEL = '[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?';
const DOMAIN_REGEX = new RegExp(`^(${DOMAIN_LABEL}\\.)+[a-zA-Z]{2,63}$`);
const SUBDOMAIN_REGEX = new RegExp(
  `^(?:\\*\\.(?:${DOMAIN_LABEL}\\.)+[a-zA-Z]{2,63}|(?:${DOMAIN_LABEL}\\.){2,}[a-zA-Z]{2,63})$`
);

export function isValidIPv4(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 15) return false;
  return IPV4_REGEX.test(trimmed);
}

export function isValidIPv6(value: string): boolean {
  const trimmed = value.trim();
  // Max valid IPv6 text (with optional zone stripped or standard 8 hextets) is 39 chars (45 with v4-mapped)
  if (trimmed.length < 2 || trimmed.length > 45) return false;
  return IPV6_REGEX.test(trimmed);
}

export function isValidIP(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length > 45) return false;
  return isValidIPv4(trimmed) || isValidIPv6(trimmed);
}

export function ipv4ToInt(ip: string): number | null {
  if (!isValidIPv4(ip)) return null;
  const parts = ip.trim().split('.').map(Number);
  return ((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + parts[3];
}

export function isValidIPRange(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 40) return false;
  const parts = trimmed.split(/\s*-\s*/);
  if (parts.length !== 2) return false;
  const [startRaw, endRaw] = parts;

  if (!isValidIPv4(startRaw)) return false;

  // Support shorthand last octet e.g. 192.168.1.10-50
  let endIp = endRaw;
  if (/^\d{1,3}$/.test(endRaw)) {
    const endOctet = Number(endRaw);
    if (endOctet < 0 || endOctet > 255) return false;
    const prefix = startRaw.split('.').slice(0, 3).join('.');
    endIp = `${prefix}.${endOctet}`;
  }

  if (!isValidIPv4(endIp)) return false;

  const startInt = ipv4ToInt(startRaw);
  const endInt = ipv4ToInt(endIp);
  return startInt !== null && endInt !== null && startInt <= endInt;
}

export function isValidCIDR(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 50) return false;
  const slashIdx = trimmed.indexOf('/');
  if (slashIdx === -1) return false;

  const ipPart = trimmed.slice(0, slashIdx);
  const prefixPart = trimmed.slice(slashIdx + 1);
  if (!/^\d{1,3}$/.test(prefixPart)) return false;
  const prefix = Number(prefixPart);

  if (isValidIPv4(ipPart)) {
    return prefix >= 0 && prefix <= 32;
  }
  if (isValidIPv6(ipPart)) {
    return prefix >= 0 && prefix <= 128;
  }
  return false;
}

export function isValidDomain(value: string): boolean {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.length > 253) return false;
  return DOMAIN_REGEX.test(trimmed);
}

export function isValidSubdomain(value: string): boolean {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.length > 253) return false;
  return SUBDOMAIN_REGEX.test(trimmed);
}

export function isValidURL(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length > 2048 || /\s/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    if (!parsed.hostname || parsed.username || parsed.password) {
      return false;
    }
    return isValidDomain(parsed.hostname) || isValidIPv4(parsed.hostname) || parsed.hostname === 'localhost';
  } catch {
    return false;
  }
}

export function validateAssetIdentifier(
  assetType: AssetType | PlatformAssetType,
  identifier: string
): { valid: boolean; error?: string } {
  const trimmed = identifier.trim();
  if (!trimmed) {
    return { valid: false, error: 'Asset identifier is required.' };
  }
  if (trimmed.length > 300) {
    return { valid: false, error: 'Asset identifier must be 300 characters or fewer.' };
  }
  if (/[<>`"'\\]/.test(trimmed)) {
    return { valid: false, error: 'Asset identifier contains disallowed characters.' };
  }

  switch (assetType) {
    case 'IP Address':
      return isValidIP(trimmed)
        ? { valid: true }
        : { valid: false, error: 'Enter a valid IPv4 (e.g. 203.0.113.10) or IPv6 address.' };
    case 'IPv4 Address':
      return isValidIPv4(trimmed)
        ? { valid: true }
        : { valid: false, error: 'Enter a valid IPv4 address (e.g. 203.0.113.10).' };
    case 'IPv6 Address':
      return isValidIPv6(trimmed)
        ? { valid: true }
        : { valid: false, error: 'Enter a valid IPv6 address (e.g. 2001:db8::1).' };
    case 'IP Range':
      return isValidIPRange(trimmed)
        ? { valid: true }
        : { valid: false, error: 'Enter a valid IPv4 range (e.g. 192.168.1.10-192.168.1.50 or 192.168.1.10-50).' };
    case 'CIDR Network':
    case 'CIDR Range':
      return isValidCIDR(trimmed)
        ? { valid: true }
        : { valid: false, error: 'Enter a valid CIDR block (e.g. 10.20.0.0/16 or 2001:db8::/32).' };
    case 'Domain':
      return isValidDomain(trimmed)
        ? { valid: true }
        : { valid: false, error: 'Enter a valid domain name without protocol or path (e.g. example.com).' };
    case 'Subdomain':
      return isValidSubdomain(trimmed)
        ? { valid: true }
        : { valid: false, error: 'Enter a valid subdomain (e.g. api.example.com or *.staging.example.com).' };
    case 'URL':
    case 'Web Application':
    case 'API':
      if ((assetType === 'Web Application' || assetType === 'API') && (isValidURL(trimmed) || isValidDomain(trimmed))) {
        return { valid: true };
      }
      return isValidURL(trimmed)
        ? { valid: true }
        : { valid: false, error: 'Enter a valid http:// or https:// URL without embedded credentials.' };
    case 'Internal Network':
    case 'External Network':
    case 'External Asset':
      if (isValidCIDR(trimmed) || isValidIPRange(trimmed) || isValidIP(trimmed) || isValidDomain(trimmed) || isValidURL(trimmed) || /^[a-zA-Z0-9._:/ -]{3,120}$/.test(trimmed)) {
        return { valid: true };
      }
      return { valid: false, error: 'Enter a valid network identifier, domain, CIDR block, or IP range.' };
    case 'Cloud Asset':
    case 'Cloud Resource':
    case 'Mobile Application':
    case 'Other Authorized Asset':
    case 'Other Explicitly Authorized Asset':
      return trimmed.length >= 2
        ? { valid: true }
        : { valid: false, error: 'Enter at least 2 characters for the asset identifier.' };
    default:
      return { valid: true };
  }
}

function parseIPv4CidrBounds(cidr: string): [number, number] | null {
  const [ip, prefixStr] = cidr.trim().split('/');
  if (!ip || !prefixStr) return null;
  const ipInt = ipv4ToInt(ip);
  const prefix = Number(prefixStr);
  if (ipInt === null || Number.isNaN(prefix) || prefix < 0 || prefix > 32) return null;
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  return [network, broadcast];
}

function normalizeHostFromIdentifier(identifier: string): string {
  const trimmed = identifier.trim().toLowerCase();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      return new URL(trimmed).hostname.toLowerCase();
    } catch {
      return trimmed;
    }
  }
  return trimmed.replace(/^\*\./, '');
}

/**
 * Detects whether two scope entries directly collide or overlap (e.g. an IP
 * inside a CIDR range, overlapping CIDRs, or identical URLs/domains).
 */
export function doScopeIdentifiersConflict(idA: string, idB: string): boolean {
  const a = idA.trim().toLowerCase();
  const b = idB.trim().toLowerCase();
  if (!a || !b) return false;
  if (a === b) return true;

  // Check IPv4 / CIDR overlap
  const aIp = isValidIPv4(a) ? ipv4ToInt(a) : null;
  const bIp = isValidIPv4(b) ? ipv4ToInt(b) : null;
  const aCidr = isValidCIDR(a) ? parseIPv4CidrBounds(a) : null;
  const bCidr = isValidCIDR(b) ? parseIPv4CidrBounds(b) : null;

  if (aIp !== null && bCidr !== null) {
    return aIp >= bCidr[0] && aIp <= bCidr[1];
  }
  if (bIp !== null && aCidr !== null) {
    return bIp >= aCidr[0] && bIp <= aCidr[1];
  }
  if (aCidr !== null && bCidr !== null) {
    return aCidr[0] <= bCidr[1] && bCidr[0] <= aCidr[1];
  }

  // Hostname/URL overlap
  const hostA = normalizeHostFromIdentifier(a);
  const hostB = normalizeHostFromIdentifier(b);
  if (hostA && hostB && hostA === hostB) {
    return true;
  }

  return false;
}
