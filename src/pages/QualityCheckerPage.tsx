import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { NoEngagementPrompt } from '../components/layout/NoEngagementPrompt';
import { useOpenROE } from '../context/OpenROEContext';
import { getTranslations } from '../data/i18n';
import { trQualityCategory } from '../data/i18nEnums';
import {
  evaluateDocumentationQuality,
  type QualityIssueSeverity,
} from '../services/integrityService';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

type FilterTab = 'All' | QualityIssueSeverity;

export function QualityCheckerPage() {
  const { activeEngagement, setActiveSection, settings } = useOpenROE();
  const [filter, setFilter] = useState<FilterTab>('All');
  const lang = settings.language;
  const t = getTranslations(lang);

  const qualityReport = useMemo(
    () => (activeEngagement ? evaluateDocumentationQuality(activeEngagement, lang) : null),
    [activeEngagement, lang]
  );

  if (!activeEngagement || !qualityReport) {
    return (
      <NoEngagementPrompt
        moduleName={t.layout.navItems['quality-checker']}
        description={t.qualityChecker.noEngDesc}
      />
    );
  }

  const filteredIssues =
    filter === 'All'
      ? qualityReport.issues
      : qualityReport.issues.filter((i) => i.severity === filter);

  const filterLabel = (tab: FilterTab) => {
    switch (tab) {
      case 'All':
        return t.qualityChecker.filterAll;
      case 'Blocking Error':
        return t.qualityChecker.filterBlocking;
      case 'Warning':
        return t.qualityChecker.filterWarning;
      case 'Informational':
        return t.qualityChecker.filterInfo;
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7E22CE] dark:text-[#C084FC]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{t.qualityChecker.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
            {t.qualityChecker.title}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] max-w-3xl">
            {t.qualityChecker.subtitle(
              activeEngagement.engagementCode,
              activeEngagement.projectName || t.common.untitled
            )}
          </p>
        </div>

        <Button type="button" variant="outline" onClick={() => setActiveSection('pentest-reports')}>
          <ExternalLink className="h-4 w-4" />
          {t.qualityChecker.openReportsBtn}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-wider text-[#B91C1C] dark:text-[#EF4444] font-semibold">
              {t.qualityChecker.blockingTitle}
            </p>
            <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-[#F4F4F5] tabular-nums">
              {qualityReport.blockingCount}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.qualityChecker.blockingSub}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
              {t.qualityChecker.warningsTitle}
            </p>
            <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-[#F4F4F5] tabular-nums">
              {qualityReport.warningCount}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.qualityChecker.warningsSub}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-wider text-zinc-500 dark:text-[#A1A1AA] font-semibold">
              {t.qualityChecker.infoTitle}
            </p>
            <p className="mt-1 text-3xl font-bold text-zinc-900 dark:text-[#F4F4F5] tabular-nums">
              {qualityReport.infoCount}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {t.qualityChecker.infoSub}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-wider text-zinc-500 dark:text-[#A1A1AA] font-semibold">
              {t.qualityChecker.readinessTitle}
            </p>
            <div className="mt-2 flex items-center gap-2">
              {qualityReport.isCleanForSignOff ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {t.qualityChecker.cleanSignOff}
                  </span>
                </>
              ) : (
                <>
                  <AlertOctagon className="h-5 w-5 text-[#EF4444] shrink-0" />
                  <span className="text-sm font-semibold text-[#B91C1C] dark:text-[#EF4444]">
                    {t.qualityChecker.actionRequired}
                  </span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {qualityReport.isCleanForSignOff && qualityReport.warningCount === 0 && (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>{t.qualityChecker.allClearTitle}</AlertTitle>
          <AlertDescription>{t.qualityChecker.allClearBody}</AlertDescription>
        </Alert>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Blocking Error', 'Warning', 'Informational'] as FilterTab[]).map((tab) => (
          <Button
            key={tab}
            type="button"
            size="sm"
            variant={filter === tab ? 'default' : 'outline'}
            onClick={() => setFilter(tab)}
          >
            {filterLabel(tab)}
          </Button>
        ))}
      </div>

      {/* Issues List */}
      <Card>
        <CardHeader>
          <CardTitle>{t.qualityChecker.findingsCardTitle(filteredIssues.length)}</CardTitle>
          <CardDescription>{t.qualityChecker.findingsCardDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredIssues.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-[#A1A1AA] py-4">
              {t.qualityChecker.noMatchingIssues}
            </p>
          ) : (
            filteredIssues.map((issue) => (
              <div
                key={issue.id}
                className={`rounded-lg border p-4 flex flex-col md:flex-row md:items-start justify-between gap-4 ${
                  issue.severity === 'Blocking Error'
                    ? 'border-[#EF4444]/40 bg-[#B91C1C]/5'
                    : issue.severity === 'Warning'
                      ? 'border-amber-500/35 bg-amber-500/5'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F]'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {issue.severity === 'Blocking Error' && (
                      <AlertOctagon className="h-4 w-4 text-[#EF4444] shrink-0" />
                    )}
                    {issue.severity === 'Warning' && (
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                    )}
                    {issue.severity === 'Informational' && (
                      <Info className="h-4 w-4 text-zinc-500 dark:text-[#A1A1AA] shrink-0" />
                    )}
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]">
                      {filterLabel(issue.severity)} · {trQualityCategory(issue.category, lang)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                    {issue.title}
                  </h3>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {issue.description}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {t.qualityChecker.howToResolve}{' '}
                    </span>
                    {issue.resolution}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => setActiveSection(issue.targetSection)}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t.qualityChecker.resolveBtn}
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
