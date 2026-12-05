import type { DocumentPackageManifest } from '../types/governance';
import type {
  Engagement,
  EvidenceItem,
  RetestRecord,
  VulnerabilityFinding,
} from '../types/platform';
import {
  isSafeDataImageUrl,
  truncateForExport,
} from './sanitization';

export interface ScopedExportData {
  findings: VulnerabilityFinding[];
  evidence: EvidenceItem[];
  retests: RetestRecord[];
}

/**
 * Enforces pre-export engagement boundary isolation so no findings, evidence,
 * retest logs, or unsafe data URLs from another engagement can ever bleed into
 * a generated PDF or DOCX artifact.
 */
export function resolveScopedExportData(engagement: Engagement): ScopedExportData {
  if (!engagement || typeof engagement.id !== 'string' || !engagement.id.trim()) {
    throw new Error('Cannot export report: engagement identifier is missing or invalid.');
  }

  const engId = engagement.id;
  const selectedFindingSet = new Set(engagement.reportConfig?.selectedFindingIds ?? []);
  const selectedEvidenceSet = new Set(engagement.reportConfig?.selectedEvidenceIds ?? []);

  const scopedFindings = (engagement.findings ?? []).filter(
    (f) => f && f.engagementId === engId && selectedFindingSet.has(f.id)
  );
  const allEngagementFindingIds = new Set(
    (engagement.findings ?? [])
      .filter((f) => f && f.engagementId === engId)
      .map((f) => f.id)
  );

  const scopedEvidence = (engagement.evidence ?? []).filter((ev) => {
    if (!ev || ev.engagementId !== engId) return false;
    if (!ev.includeInReport && !selectedEvidenceSet.has(ev.id)) return false;
    if (ev.mimeType.startsWith('image/') && !isSafeDataImageUrl(ev.dataUrl)) {
      return false;
    }
    return true;
  });

  const scopedRetests = (engagement.retests ?? []).filter(
    (r) => r && r.engagementId === engId && allEngagementFindingIds.has(r.findingId)
  );

  return {
    findings: scopedFindings,
    evidence: scopedEvidence,
    retests: scopedRetests,
  };
}

/**
 * Verifies that an attached manifest actually belongs to the engagement being exported.
 */
export function resolveVerifiedManifestForExport(
  engagement: Engagement,
  manifest?: DocumentPackageManifest | null
): DocumentPackageManifest | null {
  if (!manifest) return null;
  if (manifest.engagementCode !== engagement.engagementCode) {
    return null;
  }
  return manifest;
}

/**
 * Clamps and normalizes arbitrary string fields before passing to jsPDF / docx layout engines.
 */
export function safeExportText(value: unknown, maxLength = 8000): string {
  const truncated = truncateForExport(value, maxLength);
  return truncated.length > 0 ? truncated : 'Not Specified';
}
