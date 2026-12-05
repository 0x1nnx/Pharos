import type { LanguageCode } from '../types/platform';
import { sanitizeFilename, sanitizeSingleLine } from '../utils/sanitization';
import {
  MAX_IMAGE_DIMENSION,
  MAX_IMAGE_PIXELS,
  inspectImageHeaderSecurity,
} from './evidenceValidator';

export const MAX_AUTH_EVIDENCE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_AUTH_SESSION_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_AUTH_EVIDENCE_COUNT = 50; // Max authorization artifacts per engagement

export const ALLOWED_AUTH_EVIDENCE_MIMES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
]);

const DISALLOWED_AUTH_TEXT_SIGNATURES =
  /<\s*(?:svg|script|html|iframe|object|embed|foreignobject)\b|<!\s*doctype|<\?\s*xml|\bon(?:load|error|click|mouseover)\s*=|javascript\s*:/i;

export interface AuthEvidenceValidationResult {
  valid: boolean;
  detectedMime?: string;
  sanitizedFilename?: string;
  signatureCheckPassed: boolean;
  error?: string;
}

function hasMagicBytes(bytes: Uint8Array, sig: number[]): boolean {
  if (bytes.length < sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (bytes[i] !== sig[i]) return false;
  }
  return true;
}

function isSafePlainText(bytes: Uint8Array): boolean {
  // Validate the full buffer up to MAX_AUTH_EVIDENCE_BYTES
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b === 0 || (b < 0x20 && b !== 0x09 && b !== 0x0a && b !== 0x0d)) {
      return false;
    }
  }
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    if (DISALLOWED_AUTH_TEXT_SIGNATURES.test(text)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function detectAuthEvidenceMagicMime(
  bytes: Uint8Array,
  declaredMime: string,
  filename: string
): string | null {
  // PDF: %PDF- (25 50 44 46 2D)
  if (hasMagicBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return 'application/pdf';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (hasMagicBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (hasMagicBytes(bytes, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }
  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    hasMagicBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  const ext = filename.toLowerCase().split('.').pop() ?? '';
  if ((declaredMime === 'text/plain' || ext === 'txt' || ext === 'log') && isSafePlainText(bytes)) {
    return 'text/plain';
  }
  return null;
}

export function validateAuthEvidenceBytes(
  bytes: Uint8Array,
  filename: string,
  declaredMime: string,
  currentSessionBytes = 0,
  language: LanguageCode = 'en',
  currentSessionCount = 0
): AuthEvidenceValidationResult {
  const isBg = language === 'bg';
  const cleanName = sanitizeSingleLine(filename, 160);
  if (!cleanName) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg ? 'Името на файла е задължително.' : 'Evidence filename is required.',
    };
  }

  if (currentSessionCount >= MAX_AUTH_EVIDENCE_COUNT) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg
        ? `Достигнат е лимитът от ${MAX_AUTH_EVIDENCE_COUNT} файла с доказателства за оторизация.`
        : `Maximum limit of ${MAX_AUTH_EVIDENCE_COUNT} authorization evidence attachments reached.`,
    };
  }

  const ext = cleanName.toLowerCase().split('.').pop() ?? '';
  if (
    ['svg', 'svgz', 'html', 'htm', 'xhtml', 'xml', 'js', 'mjs', 'cjs', 'ts', 'exe', 'dll', 'bat', 'cmd', 'sh', 'ps1', 'php'].includes(ext)
  ) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg
        ? `Разширението „.${ext}“ е забранено от съображения за сигурност. Използвайте PDF, PNG, JPEG, WebP или чист текст (.txt).`
        : `File extension ".${ext}" is prohibited for security reasons. Use PDF, PNG, JPEG, WebP, or plain text (.txt).`,
    };
  }

  if (bytes.byteLength === 0) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg ? 'Файлът с доказателство не може да бъде празен.' : 'Evidence file cannot be empty.',
    };
  }

  if (bytes.byteLength > MAX_AUTH_EVIDENCE_BYTES) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg
        ? `Файлът надвишава лимита от 5 MB (${(bytes.byteLength / (1024 * 1024)).toFixed(2)} MB).`
        : `File exceeds the 5 MB limit (${(bytes.byteLength / (1024 * 1024)).toFixed(2)} MB).`,
    };
  }

  if (currentSessionBytes + bytes.byteLength > MAX_AUTH_SESSION_BYTES) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg
        ? 'Надвишен е сесийният лимит от 25 MB за доказателства по оторизация.'
        : 'Exceeds the 25 MB in-memory authorization evidence budget.',
    };
  }

  const detected = detectAuthEvidenceMagicMime(bytes, declaredMime, cleanName);
  if (!detected || !ALLOWED_AUTH_EVIDENCE_MIMES.has(detected)) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg
        ? 'Неподдържан или несъответстващ файлов подпис. Приемат се само проверени PDF, PNG, JPEG, WebP или чист текст (.txt).'
        : 'Unsupported or mismatched file signature. Only verified PDF, PNG, JPEG, WebP, or plain text (.txt) files are accepted.',
    };
  }

  // Also reject declared MIME spoofing when declaredMime is provided and mismatches detected magic signature
  if (declaredMime && declaredMime !== 'application/octet-stream' && declaredMime !== detected) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg
        ? `Декларираният MIME тип (${declaredMime}) не съответства на реалния файлов подпис (${detected}).`
        : `Declared MIME type (${declaredMime}) does not match inspected file signature (${detected}).`,
    };
  }

  const imgCheck = inspectImageHeaderSecurity(bytes, detected);
  if (!imgCheck.safe) {
    return {
      valid: false,
      signatureCheckPassed: false,
      error: isBg
        ? `Повредено или прекалено голямо изображение: ${imgCheck.reason}`
        : imgCheck.reason,
    };
  }

  const base = cleanName.replace(/\.[^.]+$/, '');
  const safeBase = sanitizeFilename(base, 'txt', 'auth-evidence').replace(/\.[^.]+$/, '');
  const finalExt =
    detected === 'application/pdf'
      ? 'pdf'
      : detected === 'image/png'
      ? 'png'
      : detected === 'image/jpeg'
      ? 'jpg'
      : detected === 'image/webp'
      ? 'webp'
      : 'txt';

  return {
    valid: true,
    detectedMime: detected,
    sanitizedFilename: `${safeBase}.${finalExt}`,
    signatureCheckPassed: true,
  };
}

export async function computeSha256Hex(
  bytes: Uint8Array
): Promise<{ hash: string; status: 'Computed' | 'Unavailable' }> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function') {
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
      const arr = Array.from(new Uint8Array(digest));
      const hex = arr.map((b) => b.toString(16).padStart(2, '0')).join('');
      return { hash: hex, status: 'Computed' };
    }
  } catch {
    // Graceful fallback if WebCrypto digest is unavailable in restricted context
  }
  return { hash: 'Unavailable (WebCrypto unavailable)', status: 'Unavailable' };
}

export async function computeTextSha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const res = await computeSha256Hex(bytes);
  return res.hash;
}

export async function readValidatedAuthEvidenceFile(
  file: File,
  currentSessionBytes = 0,
  language: LanguageCode = 'en',
  currentSessionCount = 0
): Promise<
  | {
      ok: true;
      mimeType: string;
      filename: string;
      dataUrl: string;
      sizeBytes: number;
      fileHashSha256: string;
      hashStatus: 'Computed' | 'Unavailable';
      signatureCheckPassed: boolean;
    }
  | { ok: false; error: string }
> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const check = validateAuthEvidenceBytes(
    bytes,
    file.name,
    file.type,
    currentSessionBytes,
    language,
    currentSessionCount
  );
  if (!check.valid || !check.detectedMime || !check.sanitizedFilename) {
    return {
      ok: false,
      error: check.error ?? (language === 'bg' ? 'Невалиден файл.' : 'Invalid evidence file.'),
    };
  }

  const blob = new Blob([bytes], { type: check.detectedMime });

  if (check.detectedMime.startsWith('image/') && typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob);
      const safe =
        bitmap.width >= 1 &&
        bitmap.height >= 1 &&
        bitmap.width <= MAX_IMAGE_DIMENSION &&
        bitmap.height <= MAX_IMAGE_DIMENSION &&
        bitmap.width * bitmap.height <= MAX_IMAGE_PIXELS;
      bitmap.close();
      if (!safe) {
        return {
          ok: false,
          error:
            language === 'bg'
              ? 'Размерите на изображението надвишават лимита за безопасно декодиране.'
              : 'Decoded image dimensions exceed safe memory limits.',
        };
      }
    } catch {
      return {
        ok: false,
        error:
          language === 'bg'
            ? 'Повредено изображение — декодирането беше отказано.'
            : 'Corrupted or unreadable image file — decode failed safely.',
      };
    }
  }

  const sha = await computeSha256Hex(bytes);

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(blob);
  });

  return {
    ok: true,
    mimeType: check.detectedMime,
    filename: check.sanitizedFilename,
    dataUrl,
    sizeBytes: bytes.byteLength,
    fileHashSha256: sha.hash,
    hashStatus: sha.status,
    signatureCheckPassed: check.signatureCheckPassed,
  };
}
