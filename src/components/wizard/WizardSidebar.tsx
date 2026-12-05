import { AlertTriangle, CheckCircle2, Circle, XCircle } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getTranslations } from '../../data/i18n';
import type { ReadinessReport, WizardStepId } from '../../types/roe';
import { WIZARD_STEPS } from './wizardSteps';
import { cn } from '../../lib/utils';

interface WizardSidebarProps {
  currentStepId: WizardStepId;
  onSelectStep: (stepId: WizardStepId) => void;
  readiness: ReadinessReport;
}

export function WizardSidebar({ currentStepId, onSelectStep, readiness }: WizardSidebarProps) {
  const { settings } = useOpenROE();
  const t = getTranslations(settings.language);

  return (
    <aside
      aria-label={settings.language === 'bg' ? 'Стъпки на ROE съветника' : 'ROE Wizard Steps'}
      className="w-full lg:w-[270px] shrink-0"
    >
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] p-3">
        <div className="px-3 py-2 mb-1 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {t.modules.documentSections}
          </span>
          <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
            {Object.values(readiness.stepStatus).filter((s) => s.complete).length}/10
          </span>
        </div>
        <nav className="space-y-0.5 mt-2">
          {WIZARD_STEPS.map((step) => {
            const isActive = step.id === currentStepId;
            const status = readiness.stepStatus[step.id];
            const hasError = status.errorCount > 0;
            const hasWarning = status.warningCount > 0;
            const title =
              settings.language === 'bg' ? t.modules.wizardStepsBg[step.id] ?? step.title : step.title;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectStep(step.id)}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]',
                  isActive
                    ? 'bg-purple-50 dark:bg-[#7E22CE]/15 text-[#7E22CE] dark:text-purple-200 border border-purple-200 dark:border-[#7E22CE]/40'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-white border border-transparent'
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-[#A1A1AA] shrink-0 w-5">
                    {String(step.number).padStart(2, '0')}
                  </span>
                  <span className="truncate font-medium">{title}</span>
                </span>
                <span className="shrink-0 flex items-center">
                  {hasError ? (
                    <XCircle
                      aria-label={settings.language === 'bg' ? 'Има грешки' : 'Has errors'}
                      className="h-4 w-4 text-red-600 dark:text-red-400"
                    />
                  ) : hasWarning ? (
                    <AlertTriangle
                      aria-label={settings.language === 'bg' ? 'Има предупреждения' : 'Has warnings'}
                      className="h-4 w-4 text-amber-600 dark:text-amber-400"
                    />
                  ) : status.complete ? (
                    <CheckCircle2
                      aria-label={settings.language === 'bg' ? 'Завършено' : 'Completed'}
                      className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                    />
                  ) : (
                    <Circle
                      aria-label={settings.language === 'bg' ? 'Изчаква' : 'Pending'}
                      className="h-4 w-4 text-zinc-300 dark:text-zinc-600"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
