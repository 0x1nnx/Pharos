import { BookOpen, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useOpenROE } from '../context/OpenROEContext';
import { createInitialROEData } from '../data/defaultROE';
import { getTranslations } from '../data/i18n';
import { evaluateROEReadiness } from '../services/validationService';
import type { WizardStepId } from '../types/roe';
import { CreateROE } from './CreateROE';
import { Preview } from './Preview';
import { NoEngagementPrompt } from '../components/layout/NoEngagementPrompt';
import { Button } from '../components/ui/button';

export function ROEGeneratorPage() {
  const {
    activeEngagement,
    settings,
    setActiveSection,
    updateEngagementROE,
    logGeneratedDocument,
  } = useOpenROE();
  const [currentStepId, setCurrentStepId] = useState<WizardStepId>('project-info');
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const t = getTranslations(settings.language);

  const readiness = useMemo(
    () => (activeEngagement ? evaluateROEReadiness(activeEngagement.roe, settings.language) : null),
    [activeEngagement, settings.language]
  );

  if (!activeEngagement || !readiness) {
    return (
      <NoEngagementPrompt
        moduleName={t.layout.navItems['roe-generator']}
        description={t.modules.roeNoEngDesc}
      />
    );
  }

  const handleExported = (format: 'PDF' | 'DOCX', filename: string) => {
    logGeneratedDocument({
      engagementId: activeEngagement.id,
      engagementName: activeEngagement.projectName,
      documentType: 'Rules of Engagement (ROE)',
      format,
      filename,
    });
  };

  if (showFullPreview) {
    return (
      <Preview
        data={activeEngagement.roe}
        readiness={readiness}
        onBackToBuilder={(stepId) => {
          if (stepId) setCurrentStepId(stepId);
          setShowFullPreview(false);
        }}
        onExported={handleExported}
      />
    );
  }

  return (
    <div className="space-y-4">
      {settings.experienceMode === 'beginner' && (
        <div className="mx-auto max-w-[1440px] rounded-xl border border-purple-200 dark:border-[#7E22CE]/40 bg-purple-50/70 dark:bg-[#222226] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300">
            <BookOpen className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                {t.modules.roeBeginnerTipTitle}
              </p>
              <p className="mt-0.5">{t.modules.roeBeginnerTipBody}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveSection('guided-workflow')}
            >
              {t.layout.navItems['guided-workflow']}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveSection('legal-guidance')}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#7E22CE] dark:text-[#C084FC]" />
              {t.dashboard.legalChecklistBtn}
            </Button>
          </div>
        </div>
      )}

      <CreateROE
        data={activeEngagement.roe}
        readiness={readiness}
        currentStepId={currentStepId}
        resetVersion={resetVersion}
        onChangeStep={setCurrentStepId}
        onUpdateData={(updater) => updateEngagementROE(activeEngagement.id, updater)}
        onResetAll={() => {
          updateEngagementROE(activeEngagement.id, () => {
            const fresh = createInitialROEData();
            fresh.projectInfo.projectName = activeEngagement.projectName;
            fresh.projectInfo.clientOrganization = activeEngagement.clientOrganization;
            fresh.projectInfo.testingOrganization = activeEngagement.testingOrganization;
            fresh.schedule.timeZone = settings.defaultTimeZone;
            return fresh;
          });
          setResetVersion((v) => v + 1);
          setCurrentStepId('project-info');
        }}
        onOpenFullPreview={() => setShowFullPreview(true)}
        onExported={handleExported}
      />
    </div>
  );
}
