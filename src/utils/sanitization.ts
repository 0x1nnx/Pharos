const BIDI_AND_CONTROL_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g;

/**
 * Sanitizes multi-line user text for safe storage in memory and insertion into
 * React JSX, PDF, and DOCX templates. Strips control characters, null bytes,
 * and bidirectional override characters without mutating legitimate punctuation.
 */
export function sanitizeText(input: unknown, maxLength = 5000): string {
  if (typeof input !== 'string') {
    return '';
  }
  const normalized = input.replace(/\r\n?/g, '\n').replace(BIDI_AND_CONTROL_REGEX, '');
  const trimmed = normalized.trim();
  return trimmed.length > maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

/**
 * Sanitizes single-line text (names, titles, identifiers) by collapsing line breaks.
 */
export function sanitizeSingleLine(input: unknown, maxLength = 250): string {
  return sanitizeText(input, maxLength).replace(/[\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

/**
 * Escapes HTML metacharacters as defense-in-depth for any string representation.
 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Neutralizes spreadsheet formula injection (CSV/TSV/XLSX) by prefixing leading
 * formula trigger characters (=, +, -, @, tab, CR) with a single quote.
 */
export function preventFormulaInjection(input: unknown): string {
  const str = typeof input === 'string' ? input : String(input ?? '');
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Produces a safe local download filename free of path traversal, reserved names,
 * and special filesystem characters.
 */
export function sanitizeFilename(
  rawName: string,
  extension: 'pdf' | 'docx' | 'txt' | 'csv' = 'pdf',
  fallback = 'secure-roe-document'
): string {
  const withoutTraversal = rawName
    .replace(/\.\.[/\\]?/g, '')
    .replace(/[/\\:*?"<>|]/g, '-')
    .replace(BIDI_AND_CONTROL_REGEX, '');

  const slug = withoutTraversal
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 64);

  const reservedWindows = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
  const base = !slug || reservedWindows.test(slug) ? fallback : slug;

  return `${base}.${extension}`;
}

/**
 * Returns sanitized text or an explicit "Not Specified" marker so generated
 * documents never fabricate missing data.
 */
export function displayOrNotSpecified(input: string | undefined | null): string {
  const cleaned = sanitizeText(input ?? '');
  return cleaned.length > 0 ? cleaned : 'Not Specified';
}

const SAFE_DATA_IMAGE_URL_REGEX =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]{4,}$/;

/**
 * Validates that an image source is strictly a base64 PNG, JPEG, or WebP data URL
 * (blocks svg+xml, html, javascript:, arbitrary remote URLs, or malformed URIs).
 */
export function isSafeDataImageUrl(input: unknown, maxChars = 8_000_000): boolean {
  if (typeof input !== 'string' || input.length === 0 || input.length > maxChars) {
    return false;
  }
  return SAFE_DATA_IMAGE_URL_REGEX.test(input.trim());
}

/**
 * Validates that a user-supplied URL uses strictly http:// or https:// without
 * embedded credentials, control characters, or executable schemes (javascript:, data:, vbscript:).
 */
export function isSafeHttpUrl(input: unknown, maxLength = 2048): boolean {
  if (typeof input !== 'string') return false;
  const cleaned = sanitizeSingleLine(input, maxLength);
  if (!cleaned || /\s/.test(cleaned)) return false;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    if (!parsed.hostname || parsed.username || parsed.password) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

const DANGEROUS_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strips prototype-pollution keys (__proto__, constructor, prototype)
 * and unsafe control characters from object trees before merging into React state.
 */
export function stripDangerousKeys<T>(value: T, depth = 0): T {
  if (depth > 16 || value === null || value === undefined) {
    return value;
  }
  if (typeof value === 'string') {
    return value.replace(/\r\n?/g, '\n').replace(BIDI_AND_CONTROL_REGEX, '') as unknown as T;
  }
  if (typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item, depth + 1)) as unknown as T;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    // Preserve special built-in objects like Uint8Array cleanly without mutating prototype
    return value;
  }
  const clean: Record<string, unknown> = {};
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (DANGEROUS_OBJECT_KEYS.has(key)) {
      continue;
    }
    clean[key] = stripDangerousKeys((value as Record<string, unknown>)[key], depth + 1);
  }
  return clean as T;
}

/**
 * Truncates and sanitizes text prior to PDF/DOCX rendering so extreme inputs
 * cannot stall layout engines or inject control/bidi characters.
 */
export function truncateForExport(input: unknown, maxLength = 12000): string {
  return sanitizeText(input, maxLength);
}

/**
 * Generates an unpredictable hexadecimal random suffix using Web Crypto CSPRNG.
 */
export function cryptoRandomSuffix(byteLen = 4): string {
  const bytes = new Uint8Array(Math.max(2, Math.min(16, byteLen)));
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback timestamp hex avoids weak PRNG calls if Web Crypto is unavailable
  return Date.now().toString(16);
}

