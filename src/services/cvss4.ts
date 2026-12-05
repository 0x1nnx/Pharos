import { Cvss4P0 } from 'ae-cvss-calculator';
import type { CVSS4Metrics, FindingSeverity } from '../types/platform';

export interface CVSS4CalculationResult {
  valid: boolean;
  score: number | null;
  severity: FindingSeverity;
  rawSeverity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'INVALID';
  vector: string;
  nomenclature: string;
  error?: string;
}

export const DEFAULT_CVSS4_METRICS: CVSS4Metrics = {
  AV: 'N',
  AC: 'L',
  AT: 'N',
  PR: 'N',
  UI: 'N',
  VC: 'L',
  VI: 'L',
  VA: 'N',
  SC: 'N',
  SI: 'N',
  SA: 'N',
  E: 'X',
};

export const CVSS4_METRIC_DEFINITIONS = [
  {
    key: 'AV',
    label: 'Attack Vector (AV)',
    group: 'Exploitability',
    options: [
      { value: 'N', label: 'Network (N)' },
      { value: 'A', label: 'Adjacent (A)' },
      { value: 'L', label: 'Local (L)' },
      { value: 'P', label: 'Physical (P)' },
    ],
  },
  {
    key: 'AC',
    label: 'Attack Complexity (AC)',
    group: 'Exploitability',
    options: [
      { value: 'L', label: 'Low (L)' },
      { value: 'H', label: 'High (H)' },
    ],
  },
  {
    key: 'AT',
    label: 'Attack Requirements (AT)',
    group: 'Exploitability',
    options: [
      { value: 'N', label: 'None (N)' },
      { value: 'P', label: 'Present (P)' },
    ],
  },
  {
    key: 'PR',
    label: 'Privileges Required (PR)',
    group: 'Exploitability',
    options: [
      { value: 'N', label: 'None (N)' },
      { value: 'L', label: 'Low (L)' },
      { value: 'H', label: 'High (H)' },
    ],
  },
  {
    key: 'UI',
    label: 'User Interaction (UI)',
    group: 'Exploitability',
    options: [
      { value: 'N', label: 'None (N)' },
      { value: 'P', label: 'Passive (P)' },
      { value: 'A', label: 'Active (A)' },
    ],
  },
  {
    key: 'VC',
    label: 'Vulnerable System Confidentiality (VC)',
    group: 'Vulnerable System Impact',
    options: [
      { value: 'H', label: 'High (H)' },
      { value: 'L', label: 'Low (L)' },
      { value: 'N', label: 'None (N)' },
    ],
  },
  {
    key: 'VI',
    label: 'Vulnerable System Integrity (VI)',
    group: 'Vulnerable System Impact',
    options: [
      { value: 'H', label: 'High (H)' },
      { value: 'L', label: 'Low (L)' },
      { value: 'N', label: 'None (N)' },
    ],
  },
  {
    key: 'VA',
    label: 'Vulnerable System Availability (VA)',
    group: 'Vulnerable System Impact',
    options: [
      { value: 'H', label: 'High (H)' },
      { value: 'L', label: 'Low (L)' },
      { value: 'N', label: 'None (N)' },
    ],
  },
  {
    key: 'SC',
    label: 'Subsequent System Confidentiality (SC)',
    group: 'Subsequent System Impact',
    options: [
      { value: 'H', label: 'High (H)' },
      { value: 'L', label: 'Low (L)' },
      { value: 'N', label: 'None (N)' },
    ],
  },
  {
    key: 'SI',
    label: 'Subsequent System Integrity (SI)',
    group: 'Subsequent System Impact',
    options: [
      { value: 'H', label: 'High (H)' },
      { value: 'L', label: 'Low (L)' },
      { value: 'N', label: 'None (N)' },
    ],
  },
  {
    key: 'SA',
    label: 'Subsequent System Availability (SA)',
    group: 'Subsequent System Impact',
    options: [
      { value: 'H', label: 'High (H)' },
      { value: 'L', label: 'Low (L)' },
      { value: 'N', label: 'None (N)' },
    ],
  },
  {
    key: 'E',
    label: 'Exploit Maturity (E)',
    group: 'Threat Metric (Optional)',
    options: [
      { value: 'X', label: 'Not Defined (X)' },
      { value: 'A', label: 'Attacked (A)' },
      { value: 'P', label: 'Proof-of-Concept (P)' },
      { value: 'U', label: 'Unreported (U)' },
    ],
  },
] as const;

export function buildCVSS4Vector(metrics: CVSS4Metrics): string {
  const parts = [
    'CVSS:4.0',
    `AV:${metrics.AV}`,
    `AC:${metrics.AC}`,
    `AT:${metrics.AT}`,
    `PR:${metrics.PR}`,
    `UI:${metrics.UI}`,
    `VC:${metrics.VC}`,
    `VI:${metrics.VI}`,
    `VA:${metrics.VA}`,
    `SC:${metrics.SC}`,
    `SI:${metrics.SI}`,
    `SA:${metrics.SA}`,
  ];
  if (metrics.E && metrics.E !== 'X') {
    parts.push(`E:${metrics.E}`);
  }
  return parts.join('/');
}

export function mapCvssScoreToSeverity(score: number): {
  severity: FindingSeverity;
  rawSeverity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
} {
  if (score === 0) return { severity: 'Informational', rawSeverity: 'NONE' };
  if (score <= 3.9) return { severity: 'Low', rawSeverity: 'LOW' };
  if (score <= 6.9) return { severity: 'Medium', rawSeverity: 'MEDIUM' };
  if (score <= 8.9) return { severity: 'High', rawSeverity: 'HIGH' };
  return { severity: 'Critical', rawSeverity: 'CRITICAL' };
}

export function calculateCVSS4FromMetrics(metrics: CVSS4Metrics): CVSS4CalculationResult {
  const vector = buildCVSS4Vector(metrics);
  return calculateCVSS4FromVector(vector);
}

export function calculateCVSS4FromVector(vectorString: string): CVSS4CalculationResult {
  const trimmed = vectorString.trim();
  if (!trimmed.startsWith('CVSS:4.0/')) {
    return {
      valid: false,
      score: null,
      severity: 'Informational',
      rawSeverity: 'INVALID',
      vector: trimmed,
      nomenclature: 'Invalid',
      error: 'Vector must begin with "CVSS:4.0/".',
    };
  }

  try {
    const instance = new Cvss4P0(trimmed);
    if (!instance.isBaseFullyDefined()) {
      return {
        valid: false,
        score: null,
        severity: 'Informational',
        rawSeverity: 'INVALID',
        vector: trimmed,
        nomenclature: 'Incomplete',
        error: 'All 11 CVSS 4.0 base metrics (AV, AC, AT, PR, UI, VC, VI, VA, SC, SI, SA) are required.',
      };
    }

    const result = instance.calculateScores();
    const score = typeof result.overall === 'number' ? Number(result.overall.toFixed(1)) : 0;
    const mapped = mapCvssScoreToSeverity(score);
    return {
      valid: true,
      score,
      severity: mapped.severity,
      rawSeverity: mapped.rawSeverity,
      vector: instance.toString(false, undefined, true),
      nomenclature: instance.getNomenclature(),
    };
  } catch (err) {
    return {
      valid: false,
      score: null,
      severity: 'Informational',
      rawSeverity: 'INVALID',
      vector: trimmed,
      nomenclature: 'Invalid',
      error: err instanceof Error ? err.message : 'Unable to parse CVSS 4.0 vector.',
    };
  }
}

export function parseCVSS4VectorToMetrics(vectorString: string): CVSS4Metrics | null {
  const trimmed = vectorString.trim();
  if (!trimmed.startsWith('CVSS:4.0/')) return null;

  const map = new Map<string, string>();
  for (const segment of trimmed.split('/').slice(1)) {
    const [k, v] = segment.split(':');
    if (k && v) {
      map.set(k.trim(), v.trim());
    }
  }

  const requiredKeys = ['AV', 'AC', 'AT', 'PR', 'UI', 'VC', 'VI', 'VA', 'SC', 'SI', 'SA'] as const;
  for (const k of requiredKeys) {
    if (!map.has(k)) return null;
  }

  return {
    AV: map.get('AV') as CVSS4Metrics['AV'],
    AC: map.get('AC') as CVSS4Metrics['AC'],
    AT: map.get('AT') as CVSS4Metrics['AT'],
    PR: map.get('PR') as CVSS4Metrics['PR'],
    UI: map.get('UI') as CVSS4Metrics['UI'],
    VC: map.get('VC') as CVSS4Metrics['VC'],
    VI: map.get('VI') as CVSS4Metrics['VI'],
    VA: map.get('VA') as CVSS4Metrics['VA'],
    SC: map.get('SC') as CVSS4Metrics['SC'],
    SI: map.get('SI') as CVSS4Metrics['SI'],
    SA: map.get('SA') as CVSS4Metrics['SA'],
    E: (map.get('E') as CVSS4Metrics['E']) ?? 'X',
  };
}
