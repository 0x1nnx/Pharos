import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import {
  trCvssGroup,
  trCvssMetricLabel,
  trCvssOptionLabel,
  trFindingSeverity,
  translateFormError,
} from '../../data/i18nEnums';
import {
  buildCVSS4Vector,
  calculateCVSS4FromVector,
  CVSS4_METRIC_DEFINITIONS,
  DEFAULT_CVSS4_METRICS,
  parseCVSS4VectorToMetrics,
} from '../../services/cvss4';
import type { CVSS4Metrics, FindingSeverity } from '../../types/platform';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { cn } from '../../lib/utils';

interface CVSS4CalculatorProps {
  metrics?: CVSS4Metrics;
  vector?: string;
  onApplyCalculation: (result: {
    metrics: CVSS4Metrics;
    vector: string;
    score: number;
    severity: FindingSeverity;
  }) => void;
}

function severityBadgeStyle(sev: FindingSeverity): string {
  switch (sev) {
    case 'Critical':
      return 'border-[#EF4444]/40 bg-[#B91C1C]/15 text-[#B91C1C] dark:text-red-300';
    case 'High':
      return 'border-orange-500/40 bg-orange-500/15 text-orange-800 dark:text-orange-300';
    case 'Medium':
      return 'border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300';
    case 'Low':
      return 'border-zinc-400/50 bg-zinc-200/80 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200';
    case 'Informational':
      return 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-400';
  }
}

export function CVSS4Calculator({
  metrics,
  vector,
  onApplyCalculation,
}: CVSS4CalculatorProps) {
  const { settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';

  const [localMetrics, setLocalMetrics] = useState<CVSS4Metrics>(
    () => metrics ?? (vector ? parseCVSS4VectorToMetrics(vector) ?? DEFAULT_CVSS4_METRICS : DEFAULT_CVSS4_METRICS)
  );
  const [manualVector, setManualVector] = useState<string>(
    () => vector || buildCVSS4Vector(metrics ?? DEFAULT_CVSS4_METRICS)
  );
  const [vectorError, setVectorError] = useState<string | null>(null);

  const calculated = useMemo(
    () => calculateCVSS4FromVector(buildCVSS4Vector(localMetrics)),
    [localMetrics]
  );

  const handleMetricChange = (key: keyof CVSS4Metrics, value: string) => {
    const next = { ...localMetrics, [key]: value } as CVSS4Metrics;
    const nextVector = buildCVSS4Vector(next);
    setLocalMetrics(next);
    setManualVector(nextVector);
    setVectorError(null);
    const calc = calculateCVSS4FromVector(nextVector);
    if (calc.valid && calc.score !== null) {
      onApplyCalculation({
        metrics: next,
        vector: calc.vector,
        score: calc.score,
        severity: calc.severity,
      });
    }
  };

  const handleVectorPaste = (raw: string) => {
    setManualVector(raw);
    const res = calculateCVSS4FromVector(raw);
    if (!res.valid || res.score === null) {
      setVectorError(
        translateFormError(res.error, lang) ??
          (isBg ? 'Невалиден CVSS 4.0 вектор.' : 'Invalid CVSS 4.0 vector.')
      );
      return;
    }
    const parsedMetrics = parseCVSS4VectorToMetrics(res.vector);
    if (parsedMetrics) {
      setLocalMetrics(parsedMetrics);
      setVectorError(null);
      onApplyCalculation({
        metrics: parsedMetrics,
        vector: res.vector,
        score: res.score,
        severity: res.severity,
      });
    }
  };

  const groups = ['Exploitability', 'Vulnerable System Impact', 'Subsequent System Impact', 'Threat Metric (Optional)'] as const;

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
          <div>
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
              {isBg
                ? `Официален калкулатор CVSS v4.0 (${calculated.nomenclature})`
                : `CVSS v4.0 Official Calculator (${calculated.nomenclature})`}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {isBg
                ? 'Изчислено директно по правилата на спецификацията FIRST CVSS 4.0.'
                : 'Calculated directly using FIRST CVSS 4.0 specification rules.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={cn('rounded-md border px-3 py-1.5 text-xs font-semibold tabular-nums', severityBadgeStyle(calculated.severity))}>
            {calculated.score !== null
              ? `${calculated.score.toFixed(1)} · ${trFindingSeverity(calculated.severity, lang)}`
              : isBg
                ? 'Невалиден'
                : 'Invalid'}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              if (calculated.valid && calculated.score !== null) {
                onApplyCalculation({
                  metrics: localMetrics,
                  vector: calculated.vector,
                  score: calculated.score,
                  severity: calculated.severity,
                });
              }
            }}
          >
            {isBg ? 'Приложи изчислената оценка' : 'Apply Calculated Score'}
          </Button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="cvss4-vector-input" className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {isBg ? 'Векторен низ CVSS 4.0' : 'CVSS 4.0 Vector String'}
        </label>
        <Input
          id="cvss4-vector-input"
          value={manualVector}
          onChange={(e) => handleVectorPaste(e.target.value)}
          className="font-mono text-xs text-[#7E22CE] dark:text-[#C084FC]"
          placeholder="CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N"
        />
        {vectorError && (
          <p role="alert" className="text-xs text-[#EF4444]">
            {vectorError}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map((groupName) => (
          <div key={groupName} className="space-y-2.5">
            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-300 border-b border-zinc-200 dark:border-zinc-800 pb-1">
              {trCvssGroup(groupName, lang)}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CVSS4_METRIC_DEFINITIONS.filter((m) => m.group === groupName).map((metric) => {
                const metricLabel = trCvssMetricLabel(metric.key, metric.label, lang);
                return (
                  <div key={metric.key} className="space-y-1">
                    <label
                      htmlFor={`cvss-${metric.key}`}
                      className="text-[11px] font-medium text-zinc-600 dark:text-[#A1A1AA] block truncate"
                      title={metricLabel}
                    >
                      {metricLabel}
                    </label>
                    <Select
                      id={`cvss-${metric.key}`}
                      value={localMetrics[metric.key as keyof CVSS4Metrics] ?? 'X'}
                      onChange={(e) =>
                        handleMetricChange(metric.key as keyof CVSS4Metrics, e.target.value)
                      }
                      className="h-8 text-xs"
                    >
                      {metric.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {trCvssOptionLabel(metric.key, opt.value, opt.label, lang)}
                        </option>
                      ))}
                    </Select>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
