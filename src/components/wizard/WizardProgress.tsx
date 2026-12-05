import { useOpenROE } from '../../context/OpenROEContext';
import { getTranslations } from '../../data/i18n';
import { trWizardStepDesc } from '../../data/i18nEnums';
import type { ReadinessReport, WizardStepId } from '../../types/roe';
import { WIZARD_STEPS } from './wizardSteps';
import { cn } from '../../lib/utils';

interface WizardProgressProps {
  currentStepId: WizardStepId;
  onSelectStep: (stepId: WizardStepId) => void;
  readiness: ReadinessReport;
}

export function WizardProgress({ currentStepId, onSelectStep, readiness }: WizardProgressProps) {
  const { settings } = useOpenROE();
  const t = getTranslations(settings.language);
  const currentIdx = WIZARD_STEPS.findIndex((s) => s.id === currentStepId);
  const currentStep = WIZARD_STEPS[currentIdx] ?? WIZARD_STEPS[0];
  const progressPct = Math.round(((currentIdx + 1) / WIZARD_STEPS.length) * 100);
  const stepTitle = (stepId: WizardStepId, fallback: string) =>
    settings.language === 'bg' ? t.modules.wizardStepsBg[stepId] ?? fallback : fallback;

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] p-4 mb-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <p className="text-xs font-mono tabular-nums text-[#7E22CE] dark:text-[#C084FC]">
            {t.modules.stepOf(currentStep.number, WIZARD_STEPS.length, progressPct)}
          </p>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-[#F4F4F5] mt-0.5">
            {stepTitle(currentStep.id, currentStep.title)}
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs tabular-nums">
          <span
            className={
              readiness.errors.length > 0
                ? 'text-red-600 dark:text-red-400 font-medium'
                : 'text-zinc-600 dark:text-[#A1A1AA]'
            }
          >
            {t.modules.errorsLabel(readiness.errors.length)}
          </span>
          <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">·</span>
          <span
            className={
              readiness.warnings.length > 0
                ? 'text-amber-600 dark:text-amber-400 font-medium'
                : 'text-zinc-600 dark:text-[#A1A1AA]'
            }
          >
            {t.modules.warningsLabel(readiness.warnings.length)}
          </span>
        </div>
      </div>

      {/* Segmented progress bar */}
      <div
        className="grid grid-cols-10 gap-1.5"
        role="group"
        aria-label={settings.language === 'bg' ? 'Напредък на съветника' : 'Wizard progress'}
      >
        {WIZARD_STEPS.map((step, index) => {
          const isCurrent = step.id === currentStepId;
          const isPast = index < currentIdx;
          const status = readiness.stepStatus[step.id];
          const title = stepTitle(step.id, step.title);

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelectStep(step.id)}
              title={`${step.number}. ${title}`}
              aria-label={`${step.number}. ${title}`}
              className={cn(
                'h-2 rounded-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]',
                isCurrent
                  ? 'bg-[#7E22CE] dark:bg-[#A855F7]'
                  : status.errorCount > 0
                  ? 'bg-red-500/75 hover:bg-red-500'
                  : status.complete || isPast
                  ? 'bg-emerald-500/75 hover:bg-emerald-500'
                  : 'bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700'
              )}
            />
          );
        })}
      </div>
      <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-2.5">
        {trWizardStepDesc(currentStep.id, currentStep.description, settings.language)}
      </p>
    </div>
  );
}
