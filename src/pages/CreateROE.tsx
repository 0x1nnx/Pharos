import { useState } from 'react';
import { RotateCcw, ShieldCheck, Trash2 } from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { getTranslations } from '../data/i18n';
import type { ReadinessReport, ROEDocumentData, WizardStepId } from '../types/roe';
import { AuthorizationForm } from '../components/forms/AuthorizationForm';
import { CommunicationPlanForm } from '../components/forms/CommunicationPlanForm';
import { DataHandlingForm } from '../components/forms/DataHandlingForm';
import { EmergencyProceduresForm } from '../components/forms/EmergencyProceduresForm';
import { MethodologyForm } from '../components/forms/MethodologyForm';
import { ProjectInfoForm } from '../components/forms/ProjectInfoForm';
import { ReviewGenerateStep } from '../components/forms/ReviewGenerateStep';
import { RulesRestrictionsForm } from '../components/forms/RulesRestrictionsForm';
import { ScopeDefinitionForm } from '../components/forms/ScopeDefinitionForm';
import { TestingScheduleForm } from '../components/forms/TestingScheduleForm';
import { ClearDataDialog } from '../components/layout/ClearDataDialog';
import { Button } from '../components/ui/button';
import { WizardProgress } from '../components/wizard/WizardProgress';
import { WizardSidebar } from '../components/wizard/WizardSidebar';
import { WIZARD_STEPS } from '../components/wizard/wizardSteps';

interface CreateROEProps {
  data: ROEDocumentData;
  readiness: ReadinessReport;
  currentStepId: WizardStepId;
  resetVersion: number;
  onChangeStep: (stepId: WizardStepId) => void;
  onUpdateData: (updater: (prev: ROEDocumentData) => ROEDocumentData) => void;
  onResetAll: () => void;
  onOpenFullPreview: () => void;
  onExported?: (format: 'PDF' | 'DOCX', filename: string) => void;
}

export function CreateROE({
  data,
  readiness,
  currentStepId,
  resetVersion,
  onChangeStep,
  onUpdateData,
  onResetAll,
  onOpenFullPreview,
  onExported,
}: CreateROEProps) {
  const [clearOpen, setClearOpen] = useState(false);
  const { settings } = useOpenROE();
  const t = getTranslations(settings.language);

  const currentIndex = WIZARD_STEPS.findIndex((s) => s.id === currentStepId);
  const goNext = () => {
    const next = WIZARD_STEPS[currentIndex + 1];
    if (next) {
      onChangeStep(next.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const goPrev = () => {
    const prev = WIZARD_STEPS[currentIndex - 1];
    if (prev) {
      onChangeStep(prev.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      {/* Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] px-4 py-3">
        <div className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
          <ShieldCheck className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC] shrink-0" />
          <span>{t.modules.roeToolbarNotice}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setClearOpen(true)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.modules.resetRoeDraft}
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setClearOpen(true)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.modules.clearRoeData}
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <WizardSidebar
          currentStepId={currentStepId}
          onSelectStep={onChangeStep}
          readiness={readiness}
        />

        <main className="w-full min-w-0 flex-1">
          <WizardProgress
            currentStepId={currentStepId}
            onSelectStep={onChangeStep}
            readiness={readiness}
          />

          {currentStepId === 'project-info' && (
            <ProjectInfoForm
              value={data.projectInfo}
              resetVersion={resetVersion}
              onChange={(projectInfo) => onUpdateData((prev) => ({ ...prev, projectInfo }))}
              onNext={goNext}
            />
          )}

          {currentStepId === 'scope' && (
            <ScopeDefinitionForm
              value={data.scope}
              onChange={(scope) => onUpdateData((prev) => ({ ...prev, scope }))}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {currentStepId === 'methodology' && (
            <MethodologyForm
              value={data.methodology}
              onChange={(methodology) => onUpdateData((prev) => ({ ...prev, methodology }))}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {currentStepId === 'rules' && (
            <RulesRestrictionsForm
              value={data.rules}
              onChange={(rules) => onUpdateData((prev) => ({ ...prev, rules }))}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {currentStepId === 'schedule' && (
            <TestingScheduleForm
              value={data.schedule}
              onChange={(schedule) => onUpdateData((prev) => ({ ...prev, schedule }))}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {currentStepId === 'emergency' && (
            <EmergencyProceduresForm
              value={data.emergency}
              onChange={(emergency) => onUpdateData((prev) => ({ ...prev, emergency }))}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {currentStepId === 'communication' && (
            <CommunicationPlanForm
              value={data.communication}
              onChange={(communication) => onUpdateData((prev) => ({ ...prev, communication }))}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {currentStepId === 'data-handling' && (
            <DataHandlingForm
              value={data.dataHandling}
              onChange={(dataHandling) => onUpdateData((prev) => ({ ...prev, dataHandling }))}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {currentStepId === 'authorization' && (
            <AuthorizationForm
              value={data.authorization}
              defaultTestingOrg={data.projectInfo.testingOrganization}
              defaultClientRep={data.projectInfo.clientRepresentative}
              defaultLeadTester={data.projectInfo.leadTester}
              onChange={(authorization) => onUpdateData((prev) => ({ ...prev, authorization }))}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}

          {currentStepId === 'review' && (
            <ReviewGenerateStep
              data={data}
              readiness={readiness}
              onPrev={goPrev}
              onJumpToStep={onChangeStep}
              onOpenFullPreview={onOpenFullPreview}
              onExported={onExported}
            />
          )}
        </main>
      </div>

      <ClearDataDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        onConfirmClear={onResetAll}
      />
    </div>
  );
}
