import { AlertTriangle, ArrowUpRight, CheckCircle2, XCircle } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getTranslations } from '../../data/i18n';
import type { ReadinessReport, WizardStepId } from '../../types/roe';
import { WIZARD_STEPS } from '../wizard/wizardSteps';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';

interface ReadinessPanelProps {
  readiness: ReadinessReport;
  onJumpToStep?: (stepId: WizardStepId) => void;
}

export function ReadinessPanel({ readiness, onJumpToStep }: ReadinessPanelProps) {
  const { settings } = useOpenROE();
  const isBg = settings.language === 'bg';
  const t = getTranslations(settings.language);

  const stepName = (stepId: WizardStepId) => {
    const fallback = WIZARD_STEPS.find((s) => s.id === stepId)?.title ?? stepId;
    return isBg ? t.modules.wizardStepsBg[stepId] ?? fallback : fallback;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>
              {isBg ? 'Проверка на готовността на документа' : 'Document Readiness Checker'}
            </CardTitle>
            <CardDescription>
              {isBg
                ? 'Автоматична локална проверка на съгласуваността на обхвата, предпазните мерки на правилата, графика и изискванията за оторизация.'
                : 'Automated local verification of scope consistency, rule safeguards, schedule alignment, and authorization requirements.'}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
            <span
              className={
                readiness.errors.length > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }
            >
              {t.modules.errorsLabel(readiness.errors.length)}
            </span>
            <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">
              ·
            </span>
            <span
              className={
                readiness.warnings.length > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-zinc-600 dark:text-zinc-400'
              }
            >
              {t.modules.warningsLabel(readiness.warnings.length)}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {readiness.errors.length === 0 && readiness.warnings.length === 0 ? (
          <div className="flex items-center gap-3 rounded-lg border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20 px-4 py-3.5 text-sm text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <p className="font-semibold">
                {isBg ? 'Всички проверки за готовност са преминати' : 'All Readiness Checks Passed'}
              </p>
              <p className="text-xs text-emerald-800 dark:text-emerald-300/80 mt-0.5">
                {isBg
                  ? 'Не са открити липсващи задължителни полета, противоречия в обхвата или незащитени рискови правила.'
                  : 'No missing required fields, scope contradictions, or unguarded high-impact rules detected.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {readiness.errors.map((finding) => (
              <div
                key={finding.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-red-300 dark:border-red-500/35 bg-red-50 dark:bg-red-950/20 px-4 py-3"
              >
                <div className="flex items-start gap-2.5">
                  <XCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-red-900 dark:text-red-200">
                      {isBg ? 'Грешка' : 'Error'} · {finding.title}
                    </p>
                    <p className="text-xs text-red-800 dark:text-red-200/80 mt-0.5">
                      {finding.message}
                    </p>
                  </div>
                </div>
                {onJumpToStep && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onJumpToStep(finding.stepId)}
                    className="self-start sm:self-center text-xs border-red-300 dark:border-red-500/30 hover:bg-red-100 dark:hover:bg-red-950/40"
                  >
                    {isBg ? `Коригирай в ${stepName(finding.stepId)}` : `Fix in ${stepName(finding.stepId)}`}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ))}

            {readiness.warnings.map((finding) => (
              <div
                key={finding.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/15 px-4 py-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                      {isBg ? 'Предупреждение' : 'Warning'} · {finding.title}
                    </p>
                    <p className="text-xs text-amber-800 dark:text-amber-200/80 mt-0.5">
                      {finding.message}
                    </p>
                  </div>
                </div>
                {onJumpToStep && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onJumpToStep(finding.stepId)}
                    className="self-start sm:self-center text-xs border-amber-300 dark:border-amber-500/30 hover:bg-amber-100 dark:hover:bg-amber-950/30"
                  >
                    {isBg ? `Прегледай ${stepName(finding.stepId)}` : `Review ${stepName(finding.stepId)}`}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
