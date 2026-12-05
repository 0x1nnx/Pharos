import {
  Briefcase,
  Bug,
  Compass,
  FileCheck2,
  FileSignature,
  FileText,
  FolderArchive,
  Gavel,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { GUIDED_WORKFLOW_STAGES } from '../data/beginnerCurriculum';
import { getEngagementGovernance } from '../data/defaultGovernance';
import { getTranslations } from '../data/i18n';
import { trEngagementStatus, trFindingSeverity } from '../data/i18nEnums';
import { trGovLifecycle } from '../data/i18nGovernance';
import { validateEngagementGovernance } from '../services/governanceValidationService';
import { FINDING_SEVERITIES } from '../types/platform';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

export function PlatformDashboard() {
  const {
    engagements,
    activeEngagement,
    setActiveEngagementId,
    setActiveSection,
    generatedDocuments,
    settings,
  } = useOpenROE();

  const t = getTranslations(settings.language);

  const allFindings = engagements.flatMap((e) => e.findings);
  const openFindings = allFindings.filter(
    (f) => f.status === 'Open' || f.status === 'Confirmed'
  );
  const remediatedFindings = allFindings.filter((f) => f.status === 'Remediated');
  const pendingRetests = allFindings.filter((f) => f.status === 'Needs Retesting');

  const severityCounts = FINDING_SEVERITIES.map((sev) => ({
    severity: sev,
    count: allFindings.filter((f) => f.severity === sev).length,
  }));

  const maxSevCount = Math.max(1, ...severityCounts.map((s) => s.count));

  const remediationPct =
    allFindings.length > 0
      ? Math.round((remediatedFindings.length / allFindings.length) * 100)
      : 0;

  const activeWorkflowCompletedCount = activeEngagement
    ? Object.values(activeEngagement.workflowProgress).filter((s) => s.completed).length
    : 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
            {t.dashboard.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {settings.experienceMode === 'beginner' && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setActiveSection('guided-workflow')}
            >
              <Compass className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
              {t.dashboard.guidedWorkflowBtn(
                activeWorkflowCompletedCount,
                GUIDED_WORKFLOW_STAGES.length
              )}
            </Button>
          )}
          <Button type="button" onClick={() => setActiveSection('engagements')}>
            <Plus className="h-4 w-4" />
            {t.common.createEngagement}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setActiveSection('roe-generator')}
          >
            <FileCheck2 className="h-4 w-4" />
            {t.common.createRoe}
          </Button>
        </div>
      </div>

      {/* Beginner Mode Orientation Card */}
      {settings.experienceMode === 'beginner' && (
        <Card className="border-[#7E22CE]/35">
          <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7E22CE] dark:text-[#C084FC]">
                {t.dashboard.beginnerBannerTag}
              </p>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                {t.dashboard.beginnerBannerTitle}
              </h2>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] max-w-3xl leading-relaxed">
                {t.dashboard.beginnerBannerBody}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button type="button" size="sm" onClick={() => setActiveSection('guided-workflow')}>
                <Compass className="h-3.5 w-3.5" />
                {t.dashboard.startGuidedWorkflow}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setActiveSection('legal-guidance')}
              >
                <Gavel className="h-3.5 w-3.5" />
                {t.dashboard.legalChecklistBtn}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Access Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: t.dashboard.quickActions.createEngagement, icon: Briefcase, target: 'engagements' as const },
          { label: t.layout.navItems['authorization-governance'], icon: FileSignature, target: 'authorization-governance' as const },
          { label: t.dashboard.quickActions.createRoe, icon: FileCheck2, target: 'roe-generator' as const },
          { label: t.dashboard.quickActions.addFinding, icon: Bug, target: 'vulnerabilities' as const },
          { label: t.dashboard.quickActions.qualityChecker, icon: ShieldCheck, target: 'quality-checker' as const },
          { label: t.dashboard.quickActions.generateReport, icon: FileText, target: 'pentest-reports' as const },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.target}
              type="button"
              onClick={() => setActiveSection(action.target)}
              className="flex items-center gap-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] px-4 py-3 text-left text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:border-[#7E22CE]/50 hover:bg-zinc-50 dark:hover:bg-[#1B1B1F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]"
            >
              <Icon className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC] shrink-0" />
              <span className="truncate">{action.label}</span>
            </button>
          );
        })}
      </div>

      {/* Real Session Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.dashboard.metrics.sessionEngagements}
            </p>
            <p className="text-2xl font-mono font-bold tabular-nums text-zinc-900 dark:text-[#F4F4F5] mt-1">
              {engagements.length}
            </p>
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-1">
              {t.dashboard.metrics.authorizedSub(
                engagements.filter((e) => e.authorizationStatus === 'Authorized').length
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.dashboard.metrics.documentedFindings}
            </p>
            <p className="text-2xl font-mono font-bold tabular-nums text-zinc-900 dark:text-[#F4F4F5] mt-1">
              {allFindings.length}
            </p>
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-1">
              {t.dashboard.metrics.openConfirmedSub(openFindings.length)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.dashboard.metrics.remediationProgress}
            </p>
            <p className="text-2xl font-mono font-bold tabular-nums text-zinc-900 dark:text-[#F4F4F5] mt-1">
              {remediationPct}%
            </p>
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-1">
              {t.dashboard.metrics.remediationSub(
                remediatedFindings.length,
                pendingRetests.length
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.dashboard.metrics.documentsGenerated}
            </p>
            <p className="text-2xl font-mono font-bold tabular-nums text-zinc-900 dark:text-[#F4F4F5] mt-1">
              {generatedDocuments.length}
            </p>
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-1">
              {t.dashboard.metrics.documentsSub}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Split: Engagements List + Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>{t.dashboard.currentEngagementsTitle}</CardTitle>
                <CardDescription>{t.dashboard.currentEngagementsDesc}</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveSection('engagements')}
              >
                {t.dashboard.manageAll}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {engagements.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 px-6 py-10 text-center space-y-3">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  {t.dashboard.emptyTitle}
                </p>
                <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] max-w-md mx-auto">
                  {t.dashboard.emptyDesc}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button type="button" size="sm" onClick={() => setActiveSection('engagements')}>
                    <Plus className="h-4 w-4" />
                    {t.dashboard.createFirstEngagement}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveSection('guided-workflow')}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t.dashboard.exploreGuide}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-[#A1A1AA]">
                    <tr>
                      <th className="py-2.5 pr-3 font-medium">{t.dashboard.tableHeaders.id}</th>
                      <th className="py-2.5 px-3 font-medium">{t.dashboard.tableHeaders.project}</th>
                      <th className="py-2.5 px-3 font-medium">{t.dashboard.tableHeaders.authStatus}</th>
                      <th className="py-2.5 px-3 font-medium">{t.dashboard.tableHeaders.lifecycle}</th>
                      <th className="py-2.5 px-3 font-medium text-right">{t.dashboard.tableHeaders.findings}</th>
                      <th className="py-2.5 pl-3 font-medium text-right">{t.dashboard.tableHeaders.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {engagements.map((eng) => {
                      const isActive = eng.id === activeEngagement?.id;
                      const gov = getEngagementGovernance(eng);
                      const govVal = validateEngagementGovernance(eng, settings.language);
                      return (
                        <tr key={eng.id} className="hover:bg-zinc-50 dark:hover:bg-[#1B1B1F]">
                          <td className="py-3 pr-3 font-mono text-[#7E22CE] dark:text-[#C084FC] whitespace-nowrap">
                            {eng.engagementCode}
                          </td>
                          <td className="py-3 px-3 font-medium text-zinc-900 dark:text-[#F4F4F5]">
                            {eng.projectName || t.common.untitled}
                            <span className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] font-normal">
                              {eng.clientOrganization || t.common.untitled}
                            </span>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap font-medium text-zinc-700 dark:text-zinc-300">
                            <span className="block">{trGovLifecycle(gov.lifecycleState, settings.language)}</span>
                            <span className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] font-normal">
                              {govVal.blockingErrors.length}{' '}
                              {settings.language === 'bg' ? 'блокиращи' : 'blockers'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                            {trEngagementStatus(eng.status, settings.language)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                            {eng.findings.length}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => {
                                  setActiveEngagementId(eng.id);
                                  setActiveSection('authorization-governance');
                                }}
                              >
                                {settings.language === 'bg' ? 'Оторизация' : 'Gov'}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant={isActive ? 'secondary' : 'outline'}
                                className="h-7 text-xs"
                                onClick={() => {
                                  setActiveEngagementId(eng.id);
                                  setActiveSection('roe-generator');
                                }}
                              >
                                {isActive ? t.dashboard.activeOpen : t.common.select}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.severityTitle}</CardTitle>
            <CardDescription>{t.dashboard.severityDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {severityCounts.map((item) => {
              const pct = allFindings.length > 0 ? Math.round((item.count / maxSevCount) * 100) : 0;
              const barColor =
                item.severity === 'Critical'
                  ? 'bg-[#EF4444]'
                  : item.severity === 'High'
                  ? 'bg-orange-500'
                  : item.severity === 'Medium'
                  ? 'bg-amber-500'
                  : item.severity === 'Low'
                  ? 'bg-zinc-400'
                  : 'bg-zinc-500';
              return (
                <div key={item.severity} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                      {trFindingSeverity(item.severity, settings.language)}
                    </span>
                    <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">{item.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full ${barColor} transition-all`}
                      style={{ width: `${item.count > 0 ? Math.max(8, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2 text-xs text-zinc-500 dark:text-[#A1A1AA]">
              <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-200 font-medium">
                <FolderArchive className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                <span>{t.dashboard.recentExportsTitle}</span>
              </div>
              {generatedDocuments.length === 0 ? (
                <p>{t.dashboard.recentExportsEmpty}</p>
              ) : (
                <ul className="space-y-1">
                  {generatedDocuments.slice(0, 4).map((doc) => (
                    <li key={doc.id} className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 truncate">
                      {doc.format} · {doc.filename}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Authorization Safety Reminder */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-500/8 dark:bg-[#222226] p-5 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-zinc-700 dark:text-zinc-300 space-y-1 leading-relaxed">
          <p className="font-semibold text-amber-800 dark:text-amber-200 text-sm">
            {t.dashboard.safetyReminderTitle}
          </p>
          <p>{t.dashboard.safetyReminderBody}</p>
        </div>
      </div>
    </div>
  );
}
