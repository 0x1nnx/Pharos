import { useOpenROE } from '../context/OpenROEContext';
import { getTranslations } from '../data/i18n';
import {
  trFindingSeverity,
  trFindingStatus,
  trImpact,
  trLikelihood,
  trSeveritySource,
} from '../data/i18nEnums';
import {
  FINDING_SEVERITIES,
  IMPACT_LEVELS,
  LIKELIHOOD_LEVELS,
  type ImpactLevel,
  type LikelihoodLevel,
} from '../types/platform';
import { NoEngagementPrompt } from '../components/layout/NoEngagementPrompt';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

const REVERSED_LIKELIHOOD = [...LIKELIHOOD_LEVELS].reverse();

function matrixCellTone(lIdx: number, iIdx: number): string {
  // lIdx: 0 (Very High) .. 4 (Very Low); iIdx: 0 (Negligible) .. 4 (Severe)
  const likelihoodScore = 5 - lIdx;
  const impactScore = iIdx + 1;
  const product = likelihoodScore * impactScore;
  if (product >= 16) {
    return 'bg-red-500/15 dark:bg-red-950/55 border-[#EF4444]/40 text-[#B91C1C] dark:text-red-200';
  }
  if (product >= 10) {
    return 'bg-orange-500/15 dark:bg-orange-950/45 border-orange-500/35 text-orange-800 dark:text-orange-200';
  }
  if (product >= 5) {
    return 'bg-amber-500/15 dark:bg-amber-950/35 border-amber-500/30 text-amber-800 dark:text-amber-200';
  }
  return 'bg-zinc-100 dark:bg-[#1B1B1F] border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300';
}

export function RiskAssessmentPage() {
  const { activeEngagement, setActiveSection, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const t = getTranslations(lang);

  if (!activeEngagement) {
    return (
      <NoEngagementPrompt
        moduleName={t.layout.navItems['risk-assessment']}
        description={t.modules.riskNoEngDesc}
      />
    );
  }

  const findings = activeEngagement.findings;
  const countBySeverity = (sev: (typeof FINDING_SEVERITIES)[number]) =>
    findings.filter((f) => f.severity === sev).length;

  const openCount = findings.filter((f) => f.status === 'Open' || f.status === 'Confirmed').length;
  const remediatedCount = findings.filter((f) => f.status === 'Remediated').length;
  const acceptedCount = findings.filter((f) => f.status === 'Accepted Risk').length;
  const retestCount = findings.filter((f) => f.status === 'Needs Retesting').length;

  const maxSev = Math.max(1, ...FINDING_SEVERITIES.map(countBySeverity));

  const matrixBucket = (likelihood: LikelihoodLevel, impact: ImpactLevel) =>
    findings.filter((f) => f.likelihood === likelihood && f.impactRating === impact);

  const severityOrder: Record<string, number> = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3,
    Informational: 4,
  };

  const prioritized = [...findings].sort(
    (a, b) => (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9)
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-zinc-900 dark:text-[#F4F4F5]">
          {t.modules.riskTitle(activeEngagement.engagementCode)}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
          {isBg
            ? 'Визуална разбивка на документираните уязвимости. Оценките CVSS 4.0 се изчисляват по спецификацията FIRST; Вероятност, Въздействие и Ръчните корекции отразяват преценката на оценителя. Не се измисля произволна обща оценка на организацията.'
            : 'Visual breakdown of documented findings. CVSS 4.0 scores are calculated per FIRST specifications; Likelihood, Impact, and Manual Overrides reflect assessor judgement. No arbitrary aggregate organization score is fabricated.'}
        </p>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: isBg ? 'Общо находки' : 'Total Findings', value: findings.length },
          {
            label: isBg ? 'Критични / Високи' : 'Critical / High',
            value: countBySeverity('Critical') + countBySeverity('High'),
          },
          {
            label: isBg ? 'Отворени / Потвърдени' : 'Open / Confirmed',
            value: openCount,
          },
          { label: isBg ? 'Отстранени' : 'Remediated', value: remediatedCount },
          {
            label: isBg ? 'Повторен тест · Приет риск' : 'Needs Retesting · Accepted',
            value: `${retestCount} · ${acceptedCount}`,
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">{stat.label}</p>
              <p className="text-xl font-mono font-bold tabular-nums text-zinc-900 dark:text-[#F4F4F5] mt-1">
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Distribution + Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {isBg ? 'Разпределение по критичност и статус' : 'Severity & Status Counts'}
            </CardTitle>
            <CardDescription>
              {isBg
                ? 'Пряко разпределение от Управление на уязвимости.'
                : 'Direct distribution from Vulnerability Management.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {FINDING_SEVERITIES.map((sev) => {
              const count = countBySeverity(sev);
              const pct = findings.length > 0 ? Math.round((count / maxSev) * 100) : 0;
              const barColor =
                sev === 'Critical'
                  ? 'bg-[#EF4444]'
                  : sev === 'High'
                  ? 'bg-orange-500'
                  : sev === 'Medium'
                  ? 'bg-amber-500'
                  : sev === 'Low'
                  ? 'bg-zinc-400'
                  : 'bg-zinc-500';
              return (
                <div key={sev} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-800 dark:text-zinc-200 font-medium">
                      {trFindingSeverity(sev, lang)}
                    </span>
                    <span className="font-mono tabular-nums text-zinc-700 dark:text-zinc-300">{count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full ${barColor}`}
                      style={{ width: `${count > 0 ? Math.max(8, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}

            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                <span>{isBg ? 'Отворени / Потвърдени' : 'Open / Confirmed'}</span>
                <span className="font-mono tabular-nums">{openCount}</span>
              </div>
              <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                <span>{trFindingStatus('Needs Retesting', lang)}</span>
                <span className="font-mono tabular-nums">{retestCount}</span>
              </div>
              <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                <span>{trFindingStatus('Remediated', lang)}</span>
                <span className="font-mono tabular-nums">{remediatedCount}</span>
              </div>
              <div className="flex justify-between text-zinc-700 dark:text-zinc-300">
                <span>{trFindingStatus('Accepted Risk', lang)}</span>
                <span className="font-mono tabular-nums">{acceptedCount}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {isBg
                ? 'Рискова матрица: Въздействие спрямо Вероятност'
                : 'Impact vs. Likelihood Risk Matrix'}
            </CardTitle>
            <CardDescription>
              {isBg
                ? 'Позиционира находките според ръчно оценените нива на Вероятност и Въздействие (документирани за всяка находка).'
                : 'Plots findings using manually assessed Likelihood and Impact ratings (documented per finding).'}
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full border-collapse text-xs min-w-[520px]">
              <thead>
                <tr>
                  <th className="p-2 text-left text-zinc-500 dark:text-[#A1A1AA] font-medium w-32">
                    {isBg ? 'Вероятност \\ Въздействие' : 'Likelihood \\ Impact'}
                  </th>
                  {IMPACT_LEVELS.map((impact) => (
                    <th key={impact} className="p-2 text-center text-zinc-700 dark:text-zinc-300 font-medium">
                      {trImpact(impact, lang)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {REVERSED_LIKELIHOOD.map((likelihood, lIdx) => (
                  <tr key={likelihood}>
                    <th className="p-2 text-left text-zinc-700 dark:text-zinc-300 font-medium">
                      {trLikelihood(likelihood, lang)}
                    </th>
                    {IMPACT_LEVELS.map((impact, iIdx) => {
                      const items = matrixBucket(likelihood, impact);
                      return (
                        <td key={impact} className="p-1">
                          <div
                            className={`h-14 rounded-md border flex flex-col items-center justify-center p-1 ${matrixCellTone(lIdx, iIdx)}`}
                            title={items.map((i) => `${i.findingId}: ${i.title}`).join('\n')}
                          >
                            <span className="font-mono font-bold tabular-nums text-sm">
                              {items.length}
                            </span>
                            {items.length > 0 && (
                              <span className="text-[10px] truncate max-w-[90px]">
                                {items[0].findingId}
                                {items.length > 1 ? ` +${items.length - 1}` : ''}
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Remediation Priority Overview */}
      <Card>
        <CardHeader>
          <CardTitle>
            {isBg
              ? 'Опашка с приоритети за отстраняване'
              : 'Remediation Priority Queue'}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Подредени по документирана критичност, показвайки дали всяка оценка е изчислена по CVSS 4.0 или ръчно зададена.'
              : 'Ordered by documented severity, showing whether each rating is CVSS 4.0 calculated or manually overridden.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {prioritized.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-[#A1A1AA] py-6 text-center">
              {isBg ? 'Все още няма документирани находки. Добавете находки в ' : 'No findings documented yet. Add findings in '}
              <button
                type="button"
                className="text-[#7E22CE] dark:text-[#C084FC] underline cursor-pointer"
                onClick={() => setActiveSection('vulnerabilities')}
              >
                {t.layout.navItems.vulnerabilities}
              </button>{' '}
              {isBg ? 'за попълване на метриките за риск.' : 'to populate risk metrics.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-[#A1A1AA]">
                  <tr>
                    <th className="py-2.5 pr-3 font-medium">
                      {isBg ? 'Код' : 'Finding ID'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Заглавие' : 'Title'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Критичност' : 'Severity'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Източник на оценка' : 'Rating Source'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">CVSS 4.0</th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Вероятност / Въздействие' : 'Likelihood / Impact'}
                    </th>
                    <th className="py-2.5 pl-3 font-medium">
                      {isBg ? 'Статус' : 'Status'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {prioritized.map((f) => (
                    <tr key={f.id}>
                      <td className="py-2.5 pr-3 font-mono text-[#7E22CE] dark:text-[#C084FC]">{f.findingId}</td>
                      <td className="py-2.5 px-3 font-medium text-zinc-900 dark:text-[#F4F4F5]">{f.title}</td>
                      <td className="py-2.5 px-3 font-semibold text-zinc-800 dark:text-zinc-200">
                        {trFindingSeverity(f.severity, lang)}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-500 dark:text-[#A1A1AA]">
                        {trSeveritySource(f.severitySource, lang)}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                        {f.cvssScore !== null
                          ? f.cvssScore.toFixed(1)
                          : isBg
                            ? 'Няма'
                            : 'N/A'}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-700 dark:text-zinc-300">
                        {trLikelihood(f.likelihood, lang)} / {trImpact(f.impactRating, lang)}
                      </td>
                      <td className="py-2.5 pl-3 text-zinc-800 dark:text-zinc-200">
                        {trFindingStatus(f.status, lang)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
