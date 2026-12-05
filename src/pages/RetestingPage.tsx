import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, History, RefreshCw } from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { getTranslations } from '../data/i18n';
import {
  displayLocalized,
  trFindingSeverity,
  trFindingStatus,
  trRetestOutcome,
  trStatusHistorySource,
} from '../data/i18nEnums';
import { canRepresentRetestingAsAuthorized } from '../services/governanceValidationService';
import { evaluateEngagementIntegrity } from '../services/integrityService';
import {
  FINDING_STATUSES,
  RETEST_OUTCOMES,
  type FindingStatus,
  type LanguageCode,
  type RetestOutcome,
} from '../types/platform';
import { sanitizeText } from '../utils/sanitization';
import { FormField } from '../components/forms/FormField';
import { NoEngagementPrompt } from '../components/layout/NoEngagementPrompt';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Checkbox } from '../components/ui/checkbox';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';

function suggestedStatusForOutcome(outcome: RetestOutcome): FindingStatus {
  switch (outcome) {
    case 'Successfully Remediated':
      return 'Remediated';
    case 'Partially Remediated':
    case 'Not Remediated':
      return 'Confirmed';
    case 'Unable to Verify':
      return 'Needs Retesting';
    case 'Risk Accepted':
      return 'Accepted Risk';
  }
}

function localizeHistoryNote(note: string, lang: LanguageCode): string {
  if (lang !== 'bg') return note;
  if (note === 'Updated via Vulnerability Management') {
    return 'Актуализирано чрез Управление на уязвимости';
  }
  for (const outcome of RETEST_OUTCOMES) {
    const prefix = `${outcome}: `;
    if (note.startsWith(prefix)) {
      return `${trRetestOutcome(outcome, lang)}: ${note.slice(prefix.length)}`;
    }
  }
  return note;
}

export function RetestingPage() {
  const { activeEngagement, recordRetest, setActiveSection, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const t = getTranslations(lang);

  const [selectedFindingId, setSelectedFindingId] = useState<string>('');
  const [retestDate, setRetestDate] = useState<string>(() => format(new Date(), 'yyyy-MM-dd'));
  const [outcome, setOutcome] = useState<RetestOutcome>('Successfully Remediated');
  const [newStatus, setNewStatus] = useState<FindingStatus>('Remediated');
  const [retestNotes, setRetestNotes] = useState<string>('');
  const [testerNotes, setTesterNotes] = useState<string>('');
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const integrity = useMemo(
    () => (activeEngagement ? evaluateEngagementIntegrity(activeEngagement, lang) : null),
    [activeEngagement, lang]
  );

  if (!activeEngagement || !integrity) {
    return (
      <NoEngagementPrompt
        moduleName={t.layout.navItems.retesting}
        description={t.modules.retestNoEngDesc}
      />
    );
  }

  const effectiveFindingId =
    selectedFindingId && activeEngagement.findings.some((f) => f.id === selectedFindingId)
      ? selectedFindingId
      : activeEngagement.findings[0]?.id ?? '';

  const currentFinding = activeEngagement.findings.find((f) => f.id === effectiveFindingId) ?? null;
  const retestAuthCheck = canRepresentRetestingAsAuthorized(
    activeEngagement,
    currentFinding,
    lang
  );

  const handleOutcomeChange = (nextOutcome: RetestOutcome) => {
    setOutcome(nextOutcome);
    setNewStatus(suggestedStatusForOutcome(nextOutcome));
  };

  const toggleEvidence = (evId: string, checked: boolean) => {
    setSelectedEvidenceIds((prev) =>
      checked ? Array.from(new Set([...prev, evId])) : prev.filter((id) => id !== evId)
    );
  };

  const handleSubmitRetest = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!retestAuthCheck.authorized) {
      setFormError(
        retestAuthCheck.reason ??
          (isBg
            ? 'Повторното тестване не е оторизирано в текущия статус на управление.'
            : 'Retesting cannot be represented as authorized under the current governance state.')
      );
      return;
    }

    if (!currentFinding) {
      setFormError(
        isBg
          ? 'Изберете документирана уязвимост, за да запишете повторен тест.'
          : 'Select a documented finding to record a retest.'
      );
      return;
    }
    if (!retestDate.trim()) {
      setFormError(
        isBg ? 'Датата на повторния тест е задължителна.' : 'Retest date is required.'
      );
      return;
    }
    if (!retestNotes.trim()) {
      setFormError(
        isBg
          ? 'Документирайте наблюденията от проверката в Бележки от повторния тест преди запис.'
          : 'Document verification observations in Retest Notes before recording.'
      );
      return;
    }
    if (newStatus === 'Remediated' && outcome !== 'Successfully Remediated') {
      setFormError(
        isBg
          ? 'Находка може да бъде зададена като „Отстранена“ само когато резултатът е „Успешно отстранена“.'
          : 'A finding can only be set to "Remediated" when the retest outcome is "Successfully Remediated".'
      );
      return;
    }

    recordRetest(activeEngagement.id, {
      findingId: currentFinding.id,
      retestDate: retestDate.trim(),
      newStatus,
      outcome,
      retestNotes: sanitizeText(retestNotes, 4000),
      evidenceIds: selectedEvidenceIds,
      testerNotes: sanitizeText(testerNotes, 4000),
    });

    setFormSuccess(
      isBg
        ? `Записан повторен тест за ${currentFinding.findingId} (${trFindingStatus(currentFinding.status, lang)} -> ${trFindingStatus(newStatus, lang)}).`
        : `Recorded retest for ${currentFinding.findingId} (${currentFinding.status} -> ${newStatus}).`
    );
    setRetestNotes('');
    setTesterNotes('');
    setSelectedEvidenceIds([]);
  };

  const needsRetestCount = activeEngagement.findings.filter(
    (f) => f.status === 'Needs Retesting'
  ).length;
  const remediatedCount = activeEngagement.findings.filter(
    (f) => f.status === 'Remediated'
  ).length;
  const openCount = activeEngagement.findings.filter(
    (f) => f.status === 'Open' || f.status === 'Confirmed'
  ).length;

  const sortedRetests = [...activeEngagement.retests].reverse();
  const sortedHistory = [...activeEngagement.statusHistory].reverse();

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-zinc-900 dark:text-[#F4F4F5]">
          {t.modules.retestTitle(activeEngagement.engagementCode)}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
          {isBg
            ? 'Проверявайте приложените корекции, прикачвайте подкрепящи артефакти и поддържайте пълна одитна следа за статусите. Уязвимостите трябва да се отбелязват като „Отстранена“ само след изричен запис „Успешно отстранена“.'
            : 'Verify remediation fixes, attach supporting artifacts, and preserve a complete status audit trail. Vulnerabilities should only be marked Remediated after an explicit Successfully Remediated retest record.'}
        </p>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: isBg ? 'Общо находки' : 'Total Findings',
            value: activeEngagement.findings.length,
          },
          {
            label: isBg ? 'За повторен тест' : 'Needs Retesting',
            value: needsRetestCount,
          },
          {
            label: isBg ? 'Отворени / Потвърдени' : 'Open / Confirmed',
            value: openCount,
          },
          {
            label: isBg ? 'Проверено отстранени' : 'Verified Remediated',
            value: remediatedCount,
          },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">{item.label}</p>
              <p className="text-xl font-mono font-bold tabular-nums text-zinc-900 dark:text-[#F4F4F5] mt-1">
                {item.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {!retestAuthCheck.authorized && (
        <Alert variant="destructive">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold text-[#B91C1C] dark:text-red-200">
                  {isBg
                    ? 'Повторното тестване е блокирано: неактивна или невалидна оторизация'
                    : 'Authorized Retesting Blocked'}
                </p>
                <p>{retestAuthCheck.reason}</p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="shrink-0 h-7 text-xs"
              onClick={() => setActiveSection('authorization-governance')}
            >
              {isBg ? 'Управление на оторизации' : 'Open Auth Governance'}
            </Button>
          </div>
        </Alert>
      )}

      {integrity.unverifiedRemediatedFindings.length > 0 && (
        <Alert variant="warning">
          <div className="flex items-start gap-2.5 text-xs">
            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-amber-800 dark:text-amber-200">
                {isBg
                  ? 'Пропуск в проверката: Отстранени находки без запис за успешен повторен тест'
                  : 'Verification Gap: Remediated Findings Without Successful Retest Record'}
              </p>
              <p className="text-zinc-700 dark:text-zinc-300">
                {isBg
                  ? 'Следните находки са със статус „Отстранена“ без съответен запис „Успешно отстранена“: '
                  : 'The following finding(s) currently have status “Remediated” without a matching “Successfully Remediated” retest entry: '}
                <span className="font-mono text-amber-700 dark:text-amber-300">
                  {integrity.unverifiedRemediatedFindings.map((f) => f.findingId).join(', ')}
                </span>
                {isBg
                  ? '. Запишете повторен тест по-долу, за да удостоверите отстраняването преди предаване на окончателния доклад.'
                  : '. Log a retest below to substantiate remediation before final report delivery.'}
              </p>
            </div>
          </div>
        </Alert>
      )}

      {activeEngagement.findings.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {isBg
                ? `Все още няма документирани находки за ${activeEngagement.projectName || activeEngagement.engagementCode}`
                : `No findings documented for ${activeEngagement.projectName || activeEngagement.engagementCode} yet`}
            </p>
            <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] max-w-md mx-auto">
              {isBg
                ? 'Първо документирайте уязвимостите в Управление на уязвимости, преди да записвате проверки от повторно тестване.'
                : 'Document vulnerability findings first in Vulnerability Management before logging retest verification records.'}
            </p>
            <Button type="button" size="sm" onClick={() => setActiveSection('vulnerabilities')}>
              {isBg ? 'Към Управление на уязвимости' : 'Go to Vulnerability Management'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Retest Recording Form */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg ? 'Записване на повторен тест' : 'Record Retest Verification'}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? 'Актуализира статуса на находката и добавя запис в одитния лог за сесията.'
                  : "Updates finding status and appends an immutable entry to this session's audit log."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitRetest} className="space-y-4">
                {formError && (
                  <Alert variant="destructive">
                    <p className="text-xs">{formError}</p>
                  </Alert>
                )}
                {formSuccess && (
                  <Alert variant="success">
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span>{formSuccess}</span>
                    </div>
                  </Alert>
                )}

                <FormField
                  id="ret-finding"
                  label={isBg ? 'Избери уязвимост' : 'Select Finding'}
                  required
                >
                  <Select
                    id="ret-finding"
                    value={effectiveFindingId}
                    onChange={(e) => setSelectedFindingId(e.target.value)}
                  >
                    {activeEngagement.findings.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.findingId} · {f.title} ({trFindingStatus(f.status, lang)})
                      </option>
                    ))}
                  </Select>
                </FormField>

                {currentFinding && (
                  <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between text-zinc-500 dark:text-[#A1A1AA]">
                      <span>
                        {isBg ? 'Текуща критичност / статус' : 'Current Severity / Status'}
                      </span>
                      <span className="font-mono text-[#7E22CE] dark:text-[#C084FC]">{currentFinding.findingId}</span>
                    </div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-200">
                      {trFindingSeverity(currentFinding.severity, lang)} ·{' '}
                      {trFindingStatus(currentFinding.status, lang)}
                    </p>
                    <p className="text-zinc-500 dark:text-[#A1A1AA] truncate">
                      {isBg ? 'Цел:' : 'Target:'}{' '}
                      {displayLocalized(currentFinding.affectedAsset, lang)}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                  <FormField
                    id="ret-date"
                    label={isBg ? 'Дата на повторния тест' : 'Retest Date'}
                    required
                  >
                    <Input
                      id="ret-date"
                      type="date"
                      className="font-mono"
                      value={retestDate}
                      onChange={(e) => setRetestDate(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    id="ret-outcome"
                    label={isBg ? 'Резултат от проверката' : 'Verification Outcome'}
                    required
                  >
                    <Select
                      id="ret-outcome"
                      value={outcome}
                      onChange={(e) => handleOutcomeChange(e.target.value as RetestOutcome)}
                    >
                      {RETEST_OUTCOMES.map((item) => (
                        <option key={item} value={item}>
                          {trRetestOutcome(item, lang)}
                        </option>
                      ))}
                    </Select>
                  </FormField>

                  <FormField
                    id="ret-status"
                    label={isBg ? 'Обновен статус на уязвимостта' : 'Updated Finding Status'}
                    required
                  >
                    <Select
                      id="ret-status"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as FindingStatus)}
                    >
                      {FINDING_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {trFindingStatus(st, lang)}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </div>

                <FormField
                  id="ret-notes"
                  label={
                    isBg
                      ? 'Наблюдения и бележки от проверката'
                      : 'Retest Observations & Verification Notes'
                  }
                  required
                >
                  <Textarea
                    id="ret-notes"
                    rows={3}
                    value={retestNotes}
                    onChange={(e) => setRetestNotes(e.target.value)}
                    placeholder={
                      isBg
                        ? 'Опишете повторения тест, наблюдавания HTTP отговор или състояние и защо отстраняването е успешно или неуспешно.'
                        : 'Describe payload/check repeated, HTTP response or state observed, and why remediation passed or failed.'
                    }
                    maxLength={4000}
                  />
                </FormField>

                <FormField
                  id="ret-tester-notes"
                  label={isBg ? 'Допълнителни бележки на тестера' : 'Additional Tester Notes'}
                >
                  <Textarea
                    id="ret-tester-notes"
                    rows={2}
                    value={testerNotes}
                    onChange={(e) => setTesterNotes(e.target.value)}
                    placeholder={
                      isBg
                        ? 'Бележки по избор за средата или регресионни проверки.'
                        : 'Optional environment or regression notes.'
                    }
                    maxLength={4000}
                  />
                </FormField>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {isBg
                      ? `Свържи доказателства от повторния тест (${activeEngagement.evidence.length} налични)`
                      : `Link Retest Evidence (${activeEngagement.evidence.length} available)`}
                  </p>
                  {activeEngagement.evidence.length === 0 ? (
                    <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                      {isBg
                        ? 'Все още няма качени доказателства. Качете редактирани снимки/логове в Управление на уязвимости → Доказателства.'
                        : 'No evidence artifacts uploaded yet. Upload redacted screenshots/logs in Vulnerability Management → Evidence.'}
                    </p>
                  ) : (
                    <div className="max-h-32 overflow-y-auto space-y-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-2.5">
                      {activeEngagement.evidence.map((ev) => (
                        <label
                          key={ev.id}
                          className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
                        >
                          <Checkbox
                            checked={selectedEvidenceIds.includes(ev.id)}
                            onCheckedChange={(s) => toggleEvidence(ev.id, s === true)}
                          />
                          <span className="font-mono truncate">{ev.filename}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={!retestAuthCheck.authorized}>
                  <RefreshCw className="h-4 w-4" />
                  {isBg ? 'Запиши резултата от повторния тест' : 'Record Retest Result'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Retest Logs + Status History */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {isBg
                    ? `Журнал на повторните тестове (${sortedRetests.length})`
                    : `Retest Logs (${sortedRetests.length})`}
                </CardTitle>
                <CardDescription>
                  {isBg
                    ? 'Хронологични записи от проверките, включвани в Раздел 16 на докладите за тестване и повторно тестване.'
                    : 'Chronological verification records included in Section 16 of Penetration Testing & Retesting Reports.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sortedRetests.length === 0 ? (
                  <p className="text-sm text-zinc-500 dark:text-[#A1A1AA] py-6 text-center">
                    {isBg
                      ? 'Все още няма записани проверки от повторно тестване за този ангажимент.'
                      : 'No retest verifications logged yet for this engagement.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-[#A1A1AA]">
                        <tr>
                          <th className="py-2.5 pr-3 font-medium">
                            {isBg ? 'Уязвимост' : 'Finding'}
                          </th>
                          <th className="py-2.5 px-3 font-medium">
                            {isBg ? 'Дата' : 'Retest Date'}
                          </th>
                          <th className="py-2.5 px-3 font-medium">
                            {isBg ? 'Промяна на статус' : 'Status Change'}
                          </th>
                          <th className="py-2.5 px-3 font-medium">
                            {isBg ? 'Резултат' : 'Outcome'}
                          </th>
                          <th className="py-2.5 pl-3 font-medium">
                            {isBg ? 'Наблюдения и доказателства' : 'Observations & Evidence'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {sortedRetests.map((r) => {
                          const finding = activeEngagement.findings.find(
                            (f) => f.id === r.findingId
                          );
                          const linkedEv = activeEngagement.evidence.filter((ev) =>
                            r.evidenceIds.includes(ev.id)
                          );
                          return (
                            <tr key={r.id} className="align-top">
                              <td className="py-3 pr-3 font-medium text-zinc-900 dark:text-[#F4F4F5] whitespace-nowrap">
                                <span className="font-mono text-[#7E22CE] dark:text-[#C084FC] block">
                                  {finding?.findingId ?? r.findingId}
                                </span>
                                <span className="text-[11px] text-zinc-500 dark:text-[#A1A1AA] max-w-[160px] truncate block">
                                  {finding?.title ??
                                    (isBg ? 'Премахната уязвимост' : 'Removed Finding')}
                                </span>
                              </td>
                              <td className="py-3 px-3 font-mono tabular-nums text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                                {r.retestDate}
                              </td>
                              <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200 whitespace-nowrap">
                                {trFindingStatus(r.previousStatus, lang)} &rarr;{' '}
                                <span className="font-semibold text-zinc-900 dark:text-white">
                                  {trFindingStatus(r.newStatus, lang)}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-zinc-800 dark:text-zinc-200 whitespace-nowrap">
                                {trRetestOutcome(r.outcome, lang)}
                              </td>
                              <td className="py-3 pl-3 text-zinc-700 dark:text-zinc-300 space-y-1">
                                <p className="whitespace-pre-wrap">{r.retestNotes}</p>
                                {r.testerNotes && (
                                  <p className="text-[11px] text-zinc-500 dark:text-[#A1A1AA]">
                                    {isBg ? 'Бележка на тестера:' : 'Tester note:'} {r.testerNotes}
                                  </p>
                                )}
                                {linkedEv.length > 0 && (
                                  <p className="text-[11px] font-mono text-[#7E22CE] dark:text-[#C084FC]">
                                    {isBg ? 'Доказателства:' : 'Evidence:'}{' '}
                                    {linkedEv.map((ev) => ev.filename).join(', ')}
                                  </p>
                                )}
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
                <CardTitle className="flex items-center gap-2">
                  <History className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                  {isBg
                    ? `История на промените на статуса (${sortedHistory.length})`
                    : `Status Change History (${sortedHistory.length})`}
                </CardTitle>
                <CardDescription>
                  {isBg
                    ? 'Проследява преходите на статуса както от Управление на уязвимости, така и от модула за повторно тестване.'
                    : 'Tracks status transitions from both Vulnerability Management and the Retesting module.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sortedHistory.length === 0 ? (
                  <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] py-4 text-center">
                    {isBg
                      ? 'Все още няма записани промени на статуса.'
                      : 'No status transitions recorded yet.'}
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {sortedHistory.map((h) => {
                      const finding = activeEngagement.findings.find(
                        (f) => f.id === h.findingId
                      );
                      return (
                        <div
                          key={h.id}
                          className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5">
                            <p className="text-zinc-900 dark:text-zinc-100 font-medium">
                              <span className="font-mono text-[#7E22CE] dark:text-[#C084FC]">
                                {finding?.findingId ?? h.findingId}
                              </span>{' '}
                              · {trFindingStatus(h.fromStatus, lang)} &rarr;{' '}
                              {trFindingStatus(h.toStatus, lang)}
                            </p>
                            <p className="text-zinc-600 dark:text-[#A1A1AA]">
                              {localizeHistoryNote(h.note, lang)}
                            </p>
                          </div>
                          <div className="text-right shrink-0 text-[11px] text-zinc-500 dark:text-[#A1A1AA]">
                            <span className="block text-zinc-700 dark:text-zinc-300">
                              {trStatusHistorySource(h.source, lang)}
                            </span>
                            <span className="font-mono tabular-nums">
                              {format(new Date(h.changedAt), 'yyyy-MM-dd HH:mm:ss')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
