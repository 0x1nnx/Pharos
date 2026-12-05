import type { LanguageCode } from '../types/platform';
import { sanitizeFilename, sanitizeSingleLine } from '../utils/sanitization';

export const MAX_EVIDENCE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per file
export const MAX_SESSION_EVIDENCE_BYTES = 25 * 1024 * 1024; // 25 MB total per engagement
export const MAX_EVIDENCE_FILE_COUNT = 50; // Max attachments per engagement
export const MAX_IMAGE_DIMENSION = 8192; // Width or height ceiling
export const MAX_IMAGE_PIXELS = 25_000_000; // ~25 megapixels max decoded surface

export const ALLOWED_EVIDENCE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
]);

export interface FileValidationResult {
  valid: boolean;
  detectedType?: string;
  sanitizedFilename?: string;
  error?: string;
}

const DISALLOWED_TEXT_SIGNATURES =
  /<\s*(?:svg|script|html|iframe|object|embed|foreignobject)\b|<!\s*doctype|<\?\s*xml|\bon(?:load|error|click|mouseover)\s*=|javascript\s*:/i;

function startsWithBytes(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;
  for (let i = 0; i < signature.length; i++) {
    if (bytes[i] !== signature[i]) return false;
  }
  return true;
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function readUint16BE(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] << 8) | bytes[offset + 1];
}

function isDimensionSafe(width: number, height: number): boolean {
  if (!Number.isFinite(width) || !Number.isFinite(height)) return false;
  if (width < 1 || height < 1) return false;
  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) return false;
  return width * height <= MAX_IMAGE_PIXELS;
}

/**
 * Inspects PNG, JPEG, and WebP container headers to reject corrupted/truncated headers
 * and oversized dimensions without invoking external decoders.
 */
export function inspectImageHeaderSecurity(
  bytes: Uint8Array,
  mimeType: string
): { safe: boolean; reason?: string } {
  if (mimeType === 'image/png') {
    if (bytes.length > 10 && bytes.length < 24) {
      return { safe: false, reason: 'Truncated or corrupted PNG IHDR header.' };
    }
    if (bytes.length >= 24) {
      const ihdrLen = readUint32BE(bytes, 8);
      const isIhdr =
        bytes[12] === 0x49 && bytes[13] === 0x48 && bytes[14] === 0x44 && bytes[15] === 0x52;
      if (!isIhdr || ihdrLen !== 13) {
        return { safe: false, reason: 'Malformed PNG container missing valid IHDR chunk.' };
      }
      const width = readUint32BE(bytes, 16);
      const height = readUint32BE(bytes, 20);
      if (!isDimensionSafe(width, height)) {
        return {
          safe: false,
          reason: `PNG dimensions (${width}x${height}) exceed safe limits (max ${MAX_IMAGE_DIMENSION}px / 25MP).`,
        };
      }
    }
    return { safe: true };
  }

  if (mimeType === 'image/jpeg') {
    if (bytes.length <= 6) {
      return { safe: true };
    }
    if (bytes[3] < 0xc0) {
      return { safe: false, reason: 'Malformed JPEG marker header.' };
    }
    let offset = 2;
    let segments = 0;
    while (offset + 3 < bytes.length && segments < 512) {
      segments++;
      if (bytes[offset] !== 0xff) {
        return { safe: false, reason: 'Corrupted JPEG segment structure.' };
      }
      // Skip fill 0xFF bytes
      while (offset < bytes.length && bytes[offset] === 0xff) {
        offset++;
      }
      if (offset >= bytes.length) break;
      const marker = bytes[offset++];
      // Standalone markers (TEM, RST0..7, SOI, EOI) or SOS (start of compressed scan)
      if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue;
      }
      if (marker === 0xda) {
        break;
      }
      if (offset + 1 >= bytes.length) {
        return { safe: false, reason: 'Truncated JPEG marker segment.' };
      }
      const segLen = readUint16BE(bytes, offset);
      if (segLen < 2 || offset + segLen > bytes.length) {
        return { safe: false, reason: 'Invalid or truncated JPEG segment length.' };
      }
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && segLen >= 7) {
        const height = readUint16BE(bytes, offset + 3);
        const width = readUint16BE(bytes, offset + 5);
        if (!isDimensionSafe(width, height)) {
          return {
            safe: false,
            reason: `JPEG dimensions (${width}x${height}) exceed safe limits (max ${MAX_IMAGE_DIMENSION}px / 25MP).`,
          };
        }
        return { safe: true };
      }
      offset += segLen;
    }
    return { safe: true };
  }

  if (mimeType === 'image/webp') {
    if (bytes.length > 12 && bytes.length < 24) {
      return { safe: false, reason: 'Truncated or corrupted WebP header.' };
    }
    if (bytes.length >= 30) {
      const chunkTag = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
      if (chunkTag === 'VP8X') {
        const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
        const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
        if (!isDimensionSafe(width, height)) {
          return {
            safe: false,
            reason: `WebP dimensions (${width}x${height}) exceed safe limits.`,
          };
        }
      } else if (chunkTag === 'VP8 ' && bytes[23] === 0x9d && bytes[24] === 0x01 && bytes[25] === 0x2a) {
        const width = (bytes[26] | (bytes[27] << 8)) & 0x3fff;
        const height = (bytes[28] | (bytes[29] << 8)) & 0x3fff;
        if (!isDimensionSafe(width, height)) {
          return {
            safe: false,
            reason: `WebP dimensions (${width}x${height}) exceed safe limits.`,
          };
        }
      } else if (chunkTag === 'VP8L' && bytes[20] === 0x2f) {
        const b0 = bytes[21];
        const b1 = bytes[22];
        const b2 = bytes[23];
        const b3 = bytes[24];
        const width = 1 + (b0 | ((b1 & 0x3f) << 8));
        const height = 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10));
        if (!isDimensionSafe(width, height)) {
          return {
            safe: false,
            reason: `WebP dimensions (${width}x${height}) exceed safe limits.`,
          };
        }
      }
    }
    return { safe: true };
  }

  return { safe: true };
}

function isLikelyPlainText(bytes: Uint8Array): boolean {
  // Validate the full buffer up to MAX_EVIDENCE_FILE_BYTES
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b === 0 || (b < 0x20 && b !== 0x09 && b !== 0x0a && b !== 0x0d)) {
      return false;
    }
  }
  const decoded = new TextDecoder('utf-8', { fatal: true });
  try {
    const text = decoded.decode(bytes);
    if (DISALLOWED_TEXT_SIGNATURES.test(text)) {
      return false;
    }
    return true;
  } catch {
    // Reject invalid binary UTF-8 sequences disguised as plain text
    return false;
  }
}

export function detectMagicMimeType(bytes: Uint8Array, declaredMime: string, filename: string): string | null {
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }
  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  // Plain text (.txt / .log) strictly validated across full buffer without active HTML/SVG/script content
  const ext = filename.toLowerCase().split('.').pop() ?? '';
  if ((declaredMime === 'text/plain' || ext === 'txt' || ext === 'log') && isLikelyPlainText(bytes)) {
    return 'text/plain';
  }
  return null;
}

export function validateEvidenceBytes(
  bytes: Uint8Array,
  filename: string,
  declaredMime: string,
  currentEngagementBytes = 0,
  language: LanguageCode = 'en',
  currentEngagementCount = 0
): FileValidationResult {
  const isBg = language === 'bg';
  const cleanName = sanitizeSingleLine(filename, 160);
  if (!cleanName) {
    return {
      valid: false,
      error: isBg ? 'Името на файла с доказателство е задължително.' : 'Evidence filename is required.',
    };
  }

  if (currentEngagementCount >= MAX_EVIDENCE_FILE_COUNT) {
    return {
      valid: false,
      error: isBg
        ? `Достигнат е максималният брой от ${MAX_EVIDENCE_FILE_COUNT} доказателства за един ангажимент.`
        : `Maximum limit of ${MAX_EVIDENCE_FILE_COUNT} evidence files per engagement reached.`,
    };
  }

  // Explicitly block SVG, HTML, scripts, executables
  const ext = cleanName.toLowerCase().split('.').pop() ?? '';
  if (
    ['svg', 'svgz', 'html', 'htm', 'xhtml', 'xml', 'js', 'mjs', 'cjs', 'ts', 'exe', 'dll', 'bat', 'cmd', 'sh', 'ps1', 'php'].includes(ext)
  ) {
    return {
      valid: false,
      error: isBg
        ? `Файловото разширение „.${ext}“ е забранено от съображения за сигурност. Използвайте PNG, JPEG, WebP или чист текст (.txt/.log).`
        : `File extension ".${ext}" is prohibited for security reasons. Use PNG, JPEG, WebP, or plain text (.txt/.log).`,
    };
  }

  if (bytes.byteLength === 0) {
    return {
      valid: false,
      error: isBg ? 'Файлът с доказателство не може да бъде празен.' : 'Evidence file cannot be empty.',
    };
  }

  if (bytes.byteLength > MAX_EVIDENCE_FILE_BYTES) {
    return {
      valid: false,
      error: isBg
        ? `Файлът надвишава лимита от 5 MB на файл (${(bytes.byteLength / (1024 * 1024)).toFixed(2)} MB).`
        : `File exceeds the 5 MB per-file limit (${(bytes.byteLength / (1024 * 1024)).toFixed(2)} MB).`,
    };
  }

  if (currentEngagementBytes + bytes.byteLength > MAX_SESSION_EVIDENCE_BYTES) {
    return {
      valid: false,
      error: isBg
        ? 'Добавянето на този файл ще надвиши лимита от 25 MB в паметта за този ангажимент.'
        : 'Adding this file would exceed the 25 MB in-memory evidence budget for this engagement.',
    };
  }

  const detected = detectMagicMimeType(bytes, declaredMime, cleanName);
  if (!detected || !ALLOWED_EVIDENCE_MIME_TYPES.has(detected)) {
    return {
      valid: false,
      error: isBg
        ? 'Неподдържан или несъответстващ файлов подпис. Приемат се само проверени PNG, JPEG, WebP изображения и безопасни текстови логове (.txt/.log).'
        : 'Unsupported or mismatched file signature. Only verified PNG, JPEG, WebP images and safe plain-text logs (.txt/.log) are accepted.',
    };
  }

  if (declaredMime && declaredMime !== 'application/octet-stream' && declaredMime !== detected) {
    return {
      valid: false,
      error: isBg
        ? `Декларираният MIME тип (${declaredMime}) не съответства на проверения файлов подпис (${detected}).`
        : `Declared MIME type (${declaredMime}) does not match inspected file signature (${detected}).`,
    };
  }

  const imgCheck = inspectImageHeaderSecurity(bytes, detected);
  if (!imgCheck.safe) {
    return {
      valid: false,
      error: isBg
        ? `Повредено или прекалено голямо изображение: ${imgCheck.reason}`
        : imgCheck.reason,
    };
  }

  const base = cleanName.replace(/\.[^.]+$/, '');
  const sanitizedBase = sanitizeFilename(base, 'txt', 'evidence-artifact').replace(/\.[^.]+$/, '');
  const finalExt =
    detected === 'image/png'
      ? 'png'
      : detected === 'image/jpeg'
      ? 'jpg'
      : detected === 'image/webp'
      ? 'webp'
      : 'txt';

  return {
    valid: true,
    detectedType: detected,
    sanitizedFilename: `${sanitizedBase}.${finalExt}`,
  };
}

export async function readValidatedEvidenceFile(
  file: File,
  currentEngagementBytes = 0,
  language: LanguageCode = 'en',
  currentEngagementCount = 0
): Promise<{ ok: true; mimeType: string; filename: string; dataUrl: string; sizeBytes: number } | { ok: false; error: string }> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const check = validateEvidenceBytes(
    bytes,
    file.name,
    file.type,
    currentEngagementBytes,
    language,
    currentEngagementCount
  );
  if (!check.valid || !check.detectedType || !check.sanitizedFilename) {
    return {
      ok: false,
      error: check.error ?? (language === 'bg' ? 'Невалиден файл с доказателство.' : 'Invalid evidence file.'),
    };
  }

  const blob = new Blob([bytes], { type: check.detectedType });

  // Browser runtime check: decode raster image to reject corrupted containers and oversized decompressed bitmaps
  if (check.detectedType.startsWith('image/') && typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob);
      const safe = isDimensionSafe(bitmap.width, bitmap.height);
      bitmap.close();
      if (!safe) {
        return {
          ok: false,
          error:
            language === 'bg'
              ? 'Размерите на изображението надвишават допустимия лимит за безопасно декодиране.'
              : 'Decoded image dimensions exceed safe memory limits.',
        };
      }
    } catch {
      return {
        ok: false,
        error:
          language === 'bg'
            ? 'Повредено или невалидно изображение — декодирането беше отказано.'
            : 'Corrupted or unreadable image file — decode failed safely.',
      };
    }
  }

  // Build Data URL safely from validated bytes
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode evidence file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read evidence file.'));
    reader.readAsDataURL(blob);
  });

  return {
    ok: true,
    mimeType: check.detectedType,
    filename: check.sanitizedFilename,
    dataUrl,
    sizeBytes: bytes.byteLength,
  };
}
