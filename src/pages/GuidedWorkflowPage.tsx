import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  Info,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import {
  GUIDED_WORKFLOW_STAGES,
  type GuidedWorkflowStage,
} from '../data/beginnerCurriculum';
import { getLocalizedWorkflowStage } from '../data/curriculumBg';
import { getTranslations } from '../data/i18n';
import { trEngagementAuthStatus, trWorkflowRequirement, trWorkflowState } from '../data/i18nEnums';
import { evaluateAuthorizationReadiness } from '../services/authorizationService';
import { evaluateDocumentationQuality } from '../services/integrityService';
import { sanitizeFilename } from '../utils/sanitization';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Checkbox } from '../components/ui/checkbox';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';

type StageRuntimeState = 'Completed' | 'Blocked' | 'In Progress' | 'Ready';

function computeStageBlockedReason(
  stage: GuidedWorkflowStage,
  completedIds: Set<string>,
  authReady: boolean,
  hasAuthorizationStatus: boolean,
  language: 'en' | 'bg'
): string | null {
  for (const preId of stage.prerequisiteIds) {
    if (!completedIds.has(preId)) {
      const rawPre = GUIDED_WORKFLOW_STAGES.find((s) => s.id === preId);
      const preStage = rawPre ? getLocalizedWorkflowStage(rawPre, language) : undefined;
      return language === 'bg'
        ? `Първо завършете Етап ${preStage?.number ?? ''} (${preStage?.title ?? preId}).`
        : `Complete Stage ${preStage?.number ?? ''} (${preStage?.title ?? preId}) first.`;
    }
  }
  if (stage.number >= 7 && (!authReady || !hasAuthorizationStatus)) {
    return language === 'bg'
      ? 'Документирането на тестването от Етап 7+ изисква статус на оторизация „Оторизиран“ и изпълнени всички задължителни правни предпоставки.'
      : 'Stage 7+ testing documentation requires Engagement Authorization Status = "Authorized" and all mandatory authorization prerequisites satisfied.';
  }
  return null;
}

export function GuidedWorkflowPage() {
  const {
    activeEngagement,
    setActiveSection,
    toggleWorkflowChecklistItem,
    setWorkflowStageCompleted,
    updateWorkflowStageNotes,
    logGeneratedDocument,
    settings,
  } = useOpenROE();

  const [selectedStageId, setSelectedStageId] = useState<string>(GUIDED_WORKFLOW_STAGES[0].id);
  const [checklistPreviewOpen, setChecklistPreviewOpen] = useState(false);

  const lang = settings.language;
  const isBg = lang === 'bg';
  const t = getTranslations(lang);
  const stageTitle = (stage: GuidedWorkflowStage) =>
    getLocalizedWorkflowStage(stage, lang).title;

  const authReadiness = useMemo(
    () => (activeEngagement ? evaluateAuthorizationReadiness(activeEngagement, lang) : null),
    [activeEngagement, lang]
  );

  const qualityReport = useMemo(
    () => (activeEngagement ? evaluateDocumentationQuality(activeEngagement, lang) : null),
    [activeEngagement, lang]
  );

  const stageStatuses = useMemo(() => {
    const completedIds = new Set<string>();
    if (activeEngagement) {
      for (const s of GUIDED_WORKFLOW_STAGES) {
        if (activeEngagement.workflowProgress[s.id]?.completed) {
          completedIds.add(s.id);
        }
      }
    }

    const authOk = Boolean(authReadiness?.isReadyToAuthorize);
    const statusAuthorized =
      activeEngagement?.authorizationStatus === 'Authorized' ||
      activeEngagement?.authorizationStatus === 'Completed';

    return GUIDED_WORKFLOW_STAGES.map((rawStage) => {
      const stage = getLocalizedWorkflowStage(rawStage, lang);
      const progress = activeEngagement?.workflowProgress[stage.id];
      const checkedCount = progress?.checkedItems.length ?? 0;
      const totalChecklist = stage.checklist.length;
      const blockedReason = activeEngagement
        ? computeStageBlockedReason(stage, completedIds, authOk, statusAuthorized, lang)
        : null;

      let state: StageRuntimeState = 'Ready';
      if (progress?.completed) {
        state = 'Completed';
      } else if (blockedReason) {
        state = 'Blocked';
      } else if (checkedCount > 0 || (progress?.notes ?? '').trim().length > 0) {
        state = 'In Progress';
      }

      return {
        stage,
        progress,
        checkedCount,
        totalChecklist,
        blockedReason,
        state,
      };
    });
  }, [activeEngagement, authReadiness, lang]);

  const currentIdx = Math.max(
    0,
    GUIDED_WORKFLOW_STAGES.findIndex((s) => s.id === selectedStageId)
  );
  const activeStageMeta = stageStatuses[currentIdx];
  const activeStage = activeStageMeta.stage;

  const completedStagesCount = stageStatuses.filter((s) => s.state === 'Completed').length;
  const nextRecommended =
    stageStatuses.find((s) => s.state !== 'Completed' && s.state !== 'Blocked') ??
    stageStatuses.find((s) => s.state !== 'Completed');

  const checklistExportText = useMemo(() => {
    const lines: string[] = isBg
      ? [
          'PHAROS КОНТРОЛЕН СПИСЪК ЗА ПЪЛНОТА НА ДОКУМЕНТАЦИЯТА',
          '============================================================',
          'ВАЖНО УВЕДОМЛЕНИЕ: Този списък отчита единствено напредъка по документацията.',
          'Попълването му НЕ доказва извършен технически пентест и НЕ дава правна оторизация.',
          '============================================================',
          `Генериран на: ${new Date().toISOString()}`,
          activeEngagement
            ? `Ангажимент: ${activeEngagement.engagementCode} - ${activeEngagement.projectName}`
            : 'Ангажимент: Справочен режим (Няма избран активен ангажимент)',
          activeEngagement
            ? `Статус на оторизация: ${trEngagementAuthStatus(activeEngagement.authorizationStatus, lang)}`
            : 'Статус на оторизация: Не е зададен',
          `Завършени етапи: ${completedStagesCount} / ${GUIDED_WORKFLOW_STAGES.length}`,
          '',
        ]
      : [
          'PHAROS DOCUMENTATION COMPLETENESS CHECKLIST',
          '============================================================',
          'IMPORTANT NOTICE: This checklist records documentation preparation progress only.',
          'Completion of this checklist does NOT prove that a penetration test was performed',
          'and does NOT itself confer legal authorization.',
          '============================================================',
          `Generated: ${new Date().toISOString()}`,
          activeEngagement
            ? `Engagement: ${activeEngagement.engagementCode} - ${activeEngagement.projectName}`
            : 'Engagement: Educational Reference Mode (No Active Engagement)',
          activeEngagement
            ? `Authorization Status: ${activeEngagement.authorizationStatus}`
            : 'Authorization Status: Not Set',
          `Completed Stages: ${completedStagesCount} / ${GUIDED_WORKFLOW_STAGES.length}`,
          '',
        ];

    for (const item of stageStatuses) {
      lines.push(
        isBg
          ? `[Етап ${String(item.stage.number).padStart(2, '0')}] ${item.stage.title} (${trWorkflowRequirement(item.stage.requirement, lang)}) — Статус: ${trWorkflowState(item.state, lang)}`
          : `[Stage ${String(item.stage.number).padStart(2, '0')}] ${item.stage.title} (${item.stage.requirement}) — Status: ${item.state}`
      );
      for (const chk of item.stage.checklist) {
        const checked = item.progress?.checkedItems.includes(chk.id) ? '[x]' : '[ ]';
        lines.push(`   ${checked} ${chk.label}`);
      }
      if (item.progress?.notes?.trim()) {
        lines.push(`   ${isBg ? 'Бележки' : 'Notes'}: ${item.progress.notes.trim()}`);
      }
      lines.push('');
    }

    if (qualityReport) {
      lines.push(isBg ? 'ОБОБЩЕНИЕ НА ПРОВЕРКАТА НА КАЧЕСТВОТО' : 'DOCUMENTATION QUALITY CHECKER SUMMARY');
      lines.push(
        isBg
          ? `Блокиращи грешки: ${qualityReport.blockingCount} | Предупреждения: ${qualityReport.warningCount} | Информационни: ${qualityReport.infoCount}`
          : `Blocking Errors: ${qualityReport.blockingCount} | Warnings: ${qualityReport.warningCount} | Info: ${qualityReport.infoCount}`
      );
    }

    return lines.join('\n');
  }, [activeEngagement, completedStagesCount, stageStatuses, qualityReport, isBg, lang]);

  const handleDownloadChecklist = () => {
    const filename = sanitizeFilename(
      activeEngagement
        ? `${activeEngagement.engagementCode}-documentation-completeness-checklist`
        : 'pharos-documentation-completeness-checklist',
      'txt',
      'documentation-checklist'
    );
    const blob = new Blob([checklistExportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    if (activeEngagement) {
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: 'Documentation Completeness Checklist (TXT)',
        format: 'PDF',
        filename,
      });
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7E22CE] dark:text-[#C084FC]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{t.guidedWorkflow.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
            {t.guidedWorkflow.title}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] max-w-3xl">
            {t.guidedWorkflow.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => setChecklistPreviewOpen((v) => !v)}
          >
            <ClipboardCheck className="h-4 w-4" />
            {checklistPreviewOpen ? t.guidedWorkflow.hidePreview : t.guidedWorkflow.previewChecklist}
          </Button>
          <Button type="button" onClick={handleDownloadChecklist}>
            <Download className="h-4 w-4" />
            {t.guidedWorkflow.exportChecklist}
          </Button>
        </div>
      </div>

      {/* Persistent Notice + Tutorial Disclaimer */}
      <Alert variant="warning">
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>{t.guidedWorkflow.disclaimerTitle}</AlertTitle>
        <AlertDescription className="space-y-1">
          <p>{t.layout.persistentLegalNotice}</p>
          <p className="text-xs opacity-90">{t.guidedWorkflow.disclaimerBody}</p>
        </AlertDescription>
      </Alert>

      {!activeEngagement && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>{t.guidedWorkflow.referenceTitle}</AlertTitle>
          <AlertDescription className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{t.guidedWorkflow.referenceBody}</span>
            <Button type="button" size="sm" onClick={() => setActiveSection('engagements')}>
              {t.common.createEngagement}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Progress & Next Recommended Action Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-wider text-zinc-500 dark:text-[#A1A1AA]">
              {t.guidedWorkflow.stagesCompleted}
            </p>
            <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-[#F4F4F5] tabular-nums">
              {completedStagesCount} / {GUIDED_WORKFLOW_STAGES.length}
            </p>
            <div className="mt-2 h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-[#7E22CE] dark:bg-[#A855F7] transition-all"
                style={{ width: `${(completedStagesCount / GUIDED_WORKFLOW_STAGES.length) * 100}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5 space-y-1">
            <p className="text-xs uppercase tracking-wider text-zinc-500 dark:text-[#A1A1AA]">
              {t.guidedWorkflow.whatNext}
            </p>
            {nextRecommended ? (
              <>
                <p className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                  {nextRecommended.stage.number}. {stageTitle(nextRecommended.stage)}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedStageId(nextRecommended.stage.id)}
                  className="text-xs font-medium text-[#7E22CE] dark:text-[#C084FC] hover:underline cursor-pointer"
                >
                  {t.guidedWorkflow.jumpToStage(nextRecommended.stage.number)}
                </button>
              </>
            ) : (
              <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                {t.guidedWorkflow.allComplete}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5 space-y-1">
            <p className="text-xs uppercase tracking-wider text-zinc-500 dark:text-[#A1A1AA]">
              {t.guidedWorkflow.unresolvedQuality}
            </p>
            {qualityReport ? (
              <>
                <p className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                  {qualityReport.blockingCount} {t.qualityChecker.blockingTitle} · {qualityReport.warningCount} {t.qualityChecker.warningsTitle}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection('quality-checker')}
                  className="text-xs font-medium text-[#7E22CE] dark:text-[#C084FC] hover:underline cursor-pointer"
                >
                  {t.guidedWorkflow.openQualityChecker}
                </button>
              </>
            ) : (
              <p className="text-sm text-zinc-500 dark:text-[#A1A1AA]">
                {t.guidedWorkflow.selectEngagementForQuality}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {checklistPreviewOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{t.guidedWorkflow.previewChecklist}</CardTitle>
            <CardDescription>{t.guidedWorkflow.disclaimerBody}</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="max-h-72 overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 text-xs font-mono text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap">
              {checklistExportText}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Main Split: 13-Stage Timeline Rail + Active Stage Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Stage List */}
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t.guidedWorkflow.stagesSidebarTitle}</CardTitle>
            <CardDescription>
              {settings.experienceMode === 'beginner'
                ? t.guidedWorkflow.stagesSidebarSubBeginner
                : t.guidedWorkflow.stagesSidebarSubPro}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {stageStatuses.map(({ stage, state, checkedCount, totalChecklist }) => {
              const isSelected = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`w-full text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#7E22CE] bg-[#7E22CE]/10'
                      : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-[#1B1B1F]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-zinc-300 dark:border-zinc-700 text-[11px] font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                        {stage.number}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-zinc-900 dark:text-[#F4F4F5] leading-snug">
                          {stageTitle(stage)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-[#A1A1AA]">
                          {trWorkflowRequirement(stage.requirement, lang)} · {checkedCount}/{totalChecklist}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 mt-0.5">
                      {state === 'Completed' && (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-500"
                          aria-label={trWorkflowState('Completed', lang)}
                        />
                      )}
                      {state === 'Blocked' && (
                        <Lock
                          className="h-4 w-4 text-[#EF4444]"
                          aria-label={trWorkflowState('Blocked', lang)}
                        />
                      )}
                      {state === 'In Progress' && (
                        <AlertTriangle
                          className="h-4 w-4 text-amber-500"
                          aria-label={trWorkflowState('In Progress', lang)}
                        />
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Right Active Stage Content */}
        <div className="lg:col-span-8 space-y-5">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                    <span className="inline-flex items-center gap-1 rounded border border-[#7E22CE]/40 bg-[#7E22CE]/10 px-2 py-0.5 text-[#7E22CE] dark:text-[#C084FC]">
                      {t.guidedWorkflow.stageOf(activeStage.number, GUIDED_WORKFLOW_STAGES.length)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 text-zinc-700 dark:text-zinc-300">
                      {trWorkflowRequirement(activeStage.requirement, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 text-zinc-700 dark:text-zinc-300">
                      {t.guidedWorkflow.statusLabel}: {trWorkflowState(activeStageMeta.state, lang)}
                    </span>
                  </div>
                  <CardTitle className="text-xl pt-1">{stageTitle(activeStage)}</CardTitle>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => setActiveSection(activeStage.targetSection)}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {activeStage.targetSectionLabel}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {activeStageMeta.blockedReason && (
                <Alert variant="destructive">
                  <AlertOctagon className="h-4 w-4" />
                  <AlertTitle>
                    {isBg ? 'Предпоставката на етапа е блокирана' : 'Stage Prerequisite Blocked'}
                  </AlertTitle>
                  <AlertDescription>{activeStageMeta.blockedReason}</AlertDescription>
                </Alert>
              )}

              {/* Explanation & Why it matters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-[#A1A1AA]">
                    {t.guidedWorkflow.whatMeans}
                  </h3>
                  <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                    {activeStage.explanation}
                  </p>
                </div>
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7E22CE] dark:text-[#C084FC]">
                    {t.guidedWorkflow.whyMatters}
                  </h3>
                  <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                    {activeStage.whyItMatters}
                  </p>
                </div>
              </div>

              {/* Required Information & Completion Criteria */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                    {t.guidedWorkflow.requiredInfo}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300 list-disc pl-5">
                    {activeStage.requiredInformation.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {t.guidedWorkflow.completionCriteria}
                  </h3>
                  <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                    {activeStage.completionCriteria}
                  </p>
                </div>
              </div>

              {/* Interactive Checklist */}
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                    {t.guidedWorkflow.checklistTitle}
                  </h3>
                  {activeEngagement && (
                    <Button
                      type="button"
                      size="sm"
                      variant={activeStageMeta.state === 'Completed' ? 'outline' : 'default'}
                      disabled={Boolean(activeStageMeta.blockedReason) && activeStageMeta.state !== 'Completed'}
                      onClick={() =>
                        setWorkflowStageCompleted(
                          activeEngagement.id,
                          activeStage.id,
                          activeStageMeta.state !== 'Completed'
                        )
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {activeStageMeta.state === 'Completed'
                        ? t.guidedWorkflow.reopenStage
                        : t.guidedWorkflow.markComplete}
                    </Button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {activeStage.checklist.map((item) => {
                    const checked = Boolean(
                      activeStageMeta.progress?.checkedItems.includes(item.id)
                    );
                    return (
                      <label
                        key={item.id}
                        className="flex items-start gap-3 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3 cursor-pointer"
                      >
                        <Checkbox
                          checked={checked}
                          disabled={!activeEngagement}
                          onCheckedChange={() => {
                            if (activeEngagement) {
                              toggleWorkflowChecklistItem(
                                activeEngagement.id,
                                activeStage.id,
                                item.id
                              );
                            }
                          }}
                        />
                        <span className="text-sm text-zinc-800 dark:text-zinc-200 leading-snug">
                          {item.label}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {activeEngagement && (
                  <div className="pt-2 space-y-1.5">
                    <Label htmlFor={`stage-notes-${activeStage.id}`}>
                      {t.guidedWorkflow.notesLabel}
                    </Label>
                    <Textarea
                      id={`stage-notes-${activeStage.id}`}
                      rows={2}
                      placeholder={t.guidedWorkflow.notesPlaceholder}
                      value={activeStageMeta.progress?.notes ?? ''}
                      onChange={(e) =>
                        updateWorkflowStageNotes(
                          activeEngagement.id,
                          activeStage.id,
                          e.target.value
                        )
                      }
                    />
                  </div>
                )}
              </div>

              {/* Common Beginner Mistakes & Pro Recommendations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-red-500/25 bg-red-500/5 p-4 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C] dark:text-[#EF4444]">
                    {t.guidedWorkflow.commonMistakes}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200 list-disc pl-5">
                    {activeStage.commonMistakes.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    {t.guidedWorkflow.recommendations}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200 list-disc pl-5">
                    {activeStage.recommendations.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Example Documentation */}
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                  {t.guidedWorkflow.exampleDoc}
                </h3>
                <pre className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 text-xs font-mono text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                  {activeStage.exampleDocumentation}
                </pre>
              </div>

              {/* Prev / Next Navigation */}
              <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <Button
                  type="button"
                  variant="outline"
                  disabled={currentIdx === 0}
                  onClick={() =>
                    setSelectedStageId(GUIDED_WORKFLOW_STAGES[currentIdx - 1].id)
                  }
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t.guidedWorkflow.prevStage}
                </Button>
                <Button
                  type="button"
                  disabled={currentIdx === GUIDED_WORKFLOW_STAGES.length - 1}
                  onClick={() =>
                    setSelectedStageId(GUIDED_WORKFLOW_STAGES[currentIdx + 1].id)
                  }
                >
                  {t.guidedWorkflow.nextStage}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
