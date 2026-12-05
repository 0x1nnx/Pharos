import { useState } from 'react';
import { BookOpenCheck, Bug, CheckCircle2, ExternalLink, FileText, Info } from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { getTranslations } from '../data/i18n';
import { FINDING_FIELD_GUIDES, REPORT_WRITING_GUIDES } from '../data/reportingGuide';
import {
  getLocalizedFindingFieldGuide,
  getLocalizedReportGuide,
} from '../data/reportingGuideBg';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Checkbox } from '../components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export function ReportingAssistantPage() {
  const { activeEngagement, setActiveSection, toggleReportingChecklistItem, settings } =
    useOpenROE();
  const [selectedSectionId, setSelectedSectionId] = useState<string>(REPORT_WRITING_GUIDES[0].id);

  const lang = settings.language;
  const t = getTranslations(lang);
  const rawSelectedGuide =
    REPORT_WRITING_GUIDES.find((g) => g.id === selectedSectionId) ?? REPORT_WRITING_GUIDES[0];
  const selectedGuide = getLocalizedReportGuide(rawSelectedGuide, lang);

  const checkedForSelected =
    activeEngagement?.reportingChecklistProgress[selectedGuide.id] ?? [];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7E22CE] dark:text-[#C084FC]">
            <BookOpenCheck className="h-3.5 w-3.5" />
            <span>{t.reportingAssistant.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
            {t.reportingAssistant.title}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] max-w-3xl">
            {t.reportingAssistant.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setActiveSection('vulnerabilities')}>
            <Bug className="h-4 w-4" />
            {t.reportingAssistant.openVulnEditor}
          </Button>
          <Button type="button" onClick={() => setActiveSection('pentest-reports')}>
            <FileText className="h-4 w-4" />
            {t.reportingAssistant.openReportBuilder}
          </Button>
        </div>
      </div>

      {!activeEngagement && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>{t.reportingAssistant.refTitle}</AlertTitle>
          <AlertDescription className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{t.reportingAssistant.refBody}</span>
            <Button type="button" size="sm" onClick={() => setActiveSection('engagements')}>
              {t.common.goToEngagements}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="sections">
        <TabsList>
          <TabsTrigger value="sections">{t.reportingAssistant.tabSections}</TabsTrigger>
          <TabsTrigger value="findings">{t.reportingAssistant.tabFindings}</TabsTrigger>
        </TabsList>

        <TabsContent value="sections" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Section Navigation */}
            <Card className="lg:col-span-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  {t.reportingAssistant.sectionsListTitle}
                </CardTitle>
                <CardDescription>{t.reportingAssistant.sectionsListDesc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {REPORT_WRITING_GUIDES.map((rawGuide) => {
                  const guide = getLocalizedReportGuide(rawGuide, lang);
                  const active = guide.id === selectedGuide.id;
                  const checkedCount =
                    activeEngagement?.reportingChecklistProgress[guide.id]?.length ?? 0;
                  const total = guide.qualityChecklist.length;
                  const allDone = total > 0 && checkedCount >= total;

                  return (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => setSelectedSectionId(guide.id)}
                      className={`w-full text-left rounded-lg border px-3 py-2 text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'border-[#7E22CE] bg-[#7E22CE]/10 text-[#7E22CE] dark:text-[#C084FC] font-semibold'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1B1B1F]'
                      }`}
                    >
                      <span className="truncate">
                        {guide.sectionNumber}. {guide.title}
                      </span>
                      <span className="shrink-0 flex items-center gap-1 text-[11px] font-mono opacity-80">
                        {checkedCount}/{total}
                        {allDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                      </span>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Section Detail */}
            <Card className="lg:col-span-8">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono text-[#7E22CE] dark:text-[#C084FC]">
                      {t.reportingAssistant.sectionOf(
                        selectedGuide.sectionNumber,
                        REPORT_WRITING_GUIDES.length
                      )}
                    </p>
                    <CardTitle className="text-xl mt-0.5">{selectedGuide.title}</CardTitle>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveSection('pentest-reports')}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {t.reportingAssistant.configureBuilderBtn}
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-[#A1A1AA]">
                      {t.reportingAssistant.purpose}
                    </h3>
                    <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                      {selectedGuide.purpose}
                    </p>
                  </div>
                  <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-[#A1A1AA]">
                      {t.reportingAssistant.audience}
                    </h3>
                    <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                      {selectedGuide.intendedAudience}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                      {t.reportingAssistant.requiredInfo}
                    </h3>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                      {selectedGuide.requiredInformation.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                      {t.reportingAssistant.writingInstructions}
                    </h3>
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                      {selectedGuide.writingInstructions.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                    {t.reportingAssistant.exampleStructure}
                  </h3>
                  <pre className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 text-xs font-mono text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                    {selectedGuide.exampleStructure}
                  </pre>
                </div>

                <div className="rounded-lg border border-red-500/25 bg-red-500/5 p-4 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C] dark:text-[#EF4444]">
                    {t.reportingAssistant.commonMistakes}
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200">
                    {selectedGuide.commonMistakes.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 space-y-2.5">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                    {t.reportingAssistant.qualityChecklistTitle}
                  </h3>
                  {selectedGuide.qualityChecklist.map((chk) => {
                    const checked = checkedForSelected.includes(chk.id);
                    return (
                      <label
                        key={chk.id}
                        className="flex items-start gap-3 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3 cursor-pointer"
                      >
                        <Checkbox
                          checked={checked}
                          disabled={!activeEngagement}
                          onCheckedChange={() => {
                            if (activeEngagement) {
                              toggleReportingChecklistItem(
                                activeEngagement.id,
                                selectedGuide.id,
                                chk.id
                              );
                            }
                          }}
                        />
                        <span className="text-sm text-zinc-800 dark:text-zinc-200">{chk.label}</span>
                      </label>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="findings" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FINDING_FIELD_GUIDES.map((rawFg, index) => {
              const fg = getLocalizedFindingFieldGuide(rawFg, lang);
              return (
                <Card key={fg.field}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded border border-[#7E22CE]/40 bg-[#7E22CE]/10 text-xs font-mono text-[#7E22CE] dark:text-[#C084FC]">
                        {index + 1}
                      </span>
                      <span>{fg.displayField}</span>
                    </CardTitle>
                    <CardDescription>{fg.explanation}</CardDescription>
                  </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="rounded-md border border-emerald-500/25 bg-emerald-500/5 p-2.5">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {t.reportingAssistant.goodPractice}{' '}
                    </span>
                    <span className="text-zinc-800 dark:text-zinc-200">{fg.goodPractice}</span>
                  </div>
                  <div className="rounded-md border border-red-500/25 bg-red-500/5 p-2.5">
                    <span className="font-semibold text-[#B91C1C] dark:text-[#EF4444]">
                      {t.reportingAssistant.commonMistake}{' '}
                    </span>
                    <span className="text-zinc-800 dark:text-zinc-200">{fg.commonMistake}</span>
                  </div>
                  <div className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-2.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                    {fg.exampleFormat}
                  </div>
                </CardContent>
              </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
