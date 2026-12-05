import { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileDiff, Stamp } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEngagementGovernance } from '../../data/defaultGovernance';
import {
  trApprovalCategory,
  trApprovalStatus,
  trChangeStatus,
  trChangeType,
  trGovDocType,
} from '../../data/i18nGovernance';
import {
  APPROVAL_CATEGORIES,
  APPROVAL_WORKFLOW_STATUSES,
  AUTHORIZATION_DOCUMENT_TYPES,
  CHANGE_REQUEST_TYPES,
  type ApprovalCategory,
  type ApprovalRecord,
  type ApprovalWorkflowStatus,
  type AuthorizationDocumentType,
  type ChangeRequestType,
} from '../../types/governance';
import type { Engagement } from '../../types/platform';
import { sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { FormField } from '../forms/FormField';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Textarea } from '../ui/textarea';

export function ApprovalsAndChangesTab({ engagement }: { engagement: Engagement }) {
  const { updateApprovalRecord, addChangeRequest, reviewChangeRequest, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const gov = getEngagementGovernance(engagement);

  const [approvalError, setApprovalError] = useState<string[] | null>(null);
  const [approvalSuccess, setApprovalSuccess] = useState<string | null>(null);

  // Change Request form
  const [changeType, setChangeType] = useState<ChangeRequestType>('Adding Assets');
  const [changeReason, setChangeReason] = useState('');
  const [affectedDocs, setAffectedDocs] = useState<AuthorizationDocumentType[]>([
    'Scope Authorization',
  ]);
  const [previousValue, setPreviousValue] = useState('');
  const [proposedValue, setProposedValue] = useState('');
  const [reqApprovalCat, setReqApprovalCat] =
    useState<ApprovalCategory>('Client Authorization');
  const [reviewerName, setReviewerName] = useState(engagement.clientRepresentative || '');
  const [changeError, setChangeError] = useState<string | null>(null);

  const handleApprovalStatusChange = (
    record: ApprovalRecord,
    nextStatus: ApprovalWorkflowStatus
  ) => {
    setApprovalError(null);
    setApprovalSuccess(null);
    const res = updateApprovalRecord(engagement.id, record.id, { status: nextStatus });
    if (!res.ok) {
      setApprovalError(res.reasons);
      return;
    }
    setApprovalSuccess(
      isBg
        ? `Одобрението „${trApprovalCategory(record.category, lang)}“ е обновено на „${trApprovalStatus(nextStatus, lang)}“.`
        : `Updated "${record.category}" status to "${nextStatus}".`
    );
  };

  const toggleAffectedDoc = (docType: AuthorizationDocumentType, checked: boolean) => {
    setAffectedDocs((prev) =>
      checked ? Array.from(new Set([...prev, docType])) : prev.filter((d) => d !== docType)
    );
  };

  const handleCreateChangeRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanReason = sanitizeText(changeReason, 1000);
    if (cleanReason.length < 5) {
      setChangeError(
        isBg
          ? 'Въведете ясна причина за заявката за промяна (поне 5 знака).'
          : 'Provide a clear reason for the change request (at least 5 characters).'
      );
      return;
    }
    if (!sanitizeText(proposedValue, 1000)) {
      setChangeError(
        isBg
          ? 'Посочете предложената нова стойност или промяна.'
          : 'Proposed values must be documented.'
      );
      return;
    }
    setChangeError(null);
    addChangeRequest(engagement.id, {
      changeType,
      reason: cleanReason,
      affectedDocuments: affectedDocs.length > 0 ? affectedDocs : ['Authorization Letter'],
      previousValue: sanitizeText(previousValue, 1000),
      proposedValue: sanitizeText(proposedValue, 1000),
      requiredApprovalCategory: reqApprovalCat,
    });
    setChangeReason('');
    setPreviousValue('');
    setProposedValue('');
  };

  return (
    <div className="space-y-6">
      <Alert variant="warning">
        <div className="flex items-start gap-2.5 text-xs">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              {isBg
                ? 'Записите за одобрение не са електронни подписи'
                : 'Workflow Records Are Not Verified Digital Signatures'}
            </p>
            <p className="mt-0.5 text-zinc-700 dark:text-zinc-300">
              {isBg
                ? 'Въвеждането на име на одобряващ и статус „Одобрено“ служи за документиране на работния процес. Това не представлява криптографски проверен подпис или правно обвързващо волеизявление.'
                : 'Typed approver names and status updates track documentation workflow only. They do NOT represent verified digital signatures or legally binding electronic execution.'}
            </p>
          </div>
        </div>
      </Alert>

      {/* Approval Workflow (6 Categories) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stamp className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
            {isBg ? 'Работен процес за одобрения (6 категории)' : 'Approval Workflow (6 Categories)'}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Всяко одобрение изисква име, роля, дата и референтен документ преди да бъде маркирано като „Одобрено“.'
              : 'Approvals require approver name, role, approval date, and document reference before transitioning to Approved. Rejected/Withdrawn approvals must return to Pending first.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {approvalError && (
            <Alert variant="destructive">
              <ul className="list-disc pl-4 text-xs space-y-0.5">
                {approvalError.map((msg, idx) => (
                  <li key={idx}>{msg}</li>
                ))}
              </ul>
            </Alert>
          )}
          {approvalSuccess && (
            <Alert variant="success">
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>{approvalSuccess}</span>
              </div>
            </Alert>
          )}

          {gov.approvals.map((rec) => (
            <div
              key={rec.id}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#7E22CE] dark:text-[#C084FC]">
                    {rec.approvalId}
                  </span>
                  <span className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                    {trApprovalCategory(rec.category, lang)}
                  </span>
                </div>
                <Select
                  aria-label={isBg ? `Статус за ${rec.category}` : `Status for ${rec.category}`}
                  value={rec.status}
                  onChange={(e) =>
                    handleApprovalStatusChange(rec, e.target.value as ApprovalWorkflowStatus)
                  }
                  className="h-8 text-xs w-44"
                >
                  {APPROVAL_WORKFLOW_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {trApprovalStatus(st, lang)}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Име на одобряващия' : 'Approver Name'}
                  </label>
                  <Input
                    value={rec.approverName}
                    onChange={(e) =>
                      updateApprovalRecord(engagement.id, rec.id, {
                        approverName: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                    maxLength={120}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Организация' : 'Organization'}
                  </label>
                  <Input
                    value={rec.organization}
                    onChange={(e) =>
                      updateApprovalRecord(engagement.id, rec.id, {
                        organization: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                    maxLength={160}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Роля / Длъжност' : 'Role / Position'}
                  </label>
                  <Input
                    value={rec.role}
                    onChange={(e) =>
                      updateApprovalRecord(engagement.id, rec.id, { role: e.target.value })
                    }
                    placeholder={isBg ? 'напр. CISO / Правен отдел' : 'e.g. CISO / Legal Counsel'}
                    className="h-8 text-xs"
                    maxLength={120}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Дата на одобрение' : 'Approval Date'}
                  </label>
                  <Input
                    type="date"
                    value={rec.approvalDate}
                    onChange={(e) =>
                      updateApprovalRecord(engagement.id, rec.id, {
                        approvalDate: e.target.value,
                      })
                    }
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Референтен документ' : 'Document Reference'}
                  </label>
                  <Input
                    value={rec.documentReference}
                    onChange={(e) =>
                      updateApprovalRecord(engagement.id, rec.id, {
                        documentReference: e.target.value,
                      })
                    }
                    placeholder="e.g. AUTH-DOC-01"
                    className="h-8 text-xs font-mono"
                    maxLength={160}
                  />
                </div>
              </div>

              <Input
                value={rec.comments}
                onChange={(e) =>
                  updateApprovalRecord(engagement.id, rec.id, { comments: e.target.value })
                }
                placeholder={
                  isBg
                    ? 'Коментари по прегледа или условия...'
                    : 'Review comments, conditions, or ticket reference...'
                }
                className="h-8 text-xs"
                maxLength={500}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Change Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileDiff className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
            {isBg
              ? 'Управление на промените в обхвата и оторизацията'
              : 'Authorization Change Management'}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Разширенията на обхвата или новите техники НИКОГА не наследяват автоматично предходно разрешение. Одобрението на промяна автоматично увеличава версията на засегнатите документи.'
              : 'Scope expansions or technique additions never inherit prior authorization automatically. Approving a change request increments affected document versions.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleCreateChangeRequest} className="space-y-4">
            {changeError && (
              <Alert variant="destructive">
                <p className="text-xs">{changeError}</p>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField id="chg-type" label={isBg ? 'Тип промяна' : 'Change Type'} required>
                <Select
                  id="chg-type"
                  value={changeType}
                  onChange={(e) => setChangeType(e.target.value as ChangeRequestType)}
                >
                  {CHANGE_REQUEST_TYPES.map((ct) => (
                    <option key={ct} value={ct}>
                      {trChangeType(ct, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="chg-cat"
                label={isBg ? 'Изисквана категория одобрение' : 'Required Approval Category'}
              >
                <Select
                  id="chg-cat"
                  value={reqApprovalCat}
                  onChange={(e) => setReqApprovalCat(e.target.value as ApprovalCategory)}
                >
                  {APPROVAL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {trApprovalCategory(cat, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField id="chg-reason" label={isBg ? 'Причина за промяната' : 'Change Reason'} required>
                <Input
                  id="chg-reason"
                  value={changeReason}
                  onChange={(e) => setChangeReason(e.target.value)}
                  placeholder={
                    isBg
                      ? 'напр. Добавяне на нов staging поддомейн'
                      : 'e.g. Client requested adding staging API endpoint'
                  }
                  maxLength={300}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField id="chg-prev" label={isBg ? 'Предишни стойности' : 'Previous Values'}>
                <Textarea
                  id="chg-prev"
                  rows={2}
                  value={previousValue}
                  onChange={(e) => setPreviousValue(e.target.value)}
                  maxLength={1000}
                />
              </FormField>
              <FormField id="chg-prop" label={isBg ? 'Предложени нови стойности' : 'Proposed Values'} required>
                <Textarea
                  id="chg-prop"
                  rows={2}
                  value={proposedValue}
                  onChange={(e) => setProposedValue(e.target.value)}
                  maxLength={1000}
                />
              </FormField>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                {isBg ? 'Засегнати документи за оторизация:' : 'Affected Authorization Documents:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {AUTHORIZATION_DOCUMENT_TYPES.map((dt) => (
                  <label
                    key={dt}
                    className="inline-flex items-center gap-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] px-2.5 py-1 text-xs cursor-pointer"
                  >
                    <Checkbox
                      checked={affectedDocs.includes(dt)}
                      onCheckedChange={(s) => toggleAffectedDoc(dt, s === true)}
                    />
                    <span>{trGovDocType(dt, lang)}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="sm">
                {isBg ? 'Регистрирай заявка за промяна' : 'Create Change Request'}
              </Button>
            </div>
          </form>

          {/* Existing Change Requests */}
          <div className="space-y-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {isBg
                  ? `Дневник на заявките за промяна (${gov.changeRequests.length})`
                  : `Change Requests Log (${gov.changeRequests.length})`}
              </h4>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-zinc-500 dark:text-[#A1A1AA]">
                  {isBg ? 'Рецензент:' : 'Reviewer:'}
                </span>
                <Input
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder={isBg ? 'Име на одобряващ' : 'Approver name'}
                  className="h-7 text-xs w-44"
                  maxLength={120}
                />
              </div>
            </div>

            {gov.changeRequests.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                {isBg
                  ? 'Няма регистрирани заявки за промяна.'
                  : 'No change requests logged yet.'}
              </p>
            ) : (
              gov.changeRequests.map((cr) => (
                <div
                  key={cr.id}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3.5 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[#7E22CE] dark:text-[#C084FC]">
                        {cr.changeId}
                      </span>
                      <span className="font-semibold text-zinc-900 dark:text-white">
                        {trChangeType(cr.changeType, lang)}
                      </span>
                      <span className="px-2 py-0.5 rounded border border-zinc-300 dark:border-zinc-700 text-[11px]">
                        {trChangeStatus(cr.status, lang)}
                      </span>
                    </div>
                    {cr.status === 'Pending Approval' && (
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() =>
                            reviewChangeRequest(
                              engagement.id,
                              cr.id,
                              'Approved',
                              sanitizeSingleLine(reviewerName, 120) || 'Authorized Approver'
                            )
                          }
                        >
                          {isBg ? 'Одобри (Нова версия)' : 'Approve & Bump Version'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs border-[#EF4444]/40 text-[#B91C1C] dark:text-red-300"
                          onClick={() =>
                            reviewChangeRequest(
                              engagement.id,
                              cr.id,
                              'Rejected',
                              sanitizeSingleLine(reviewerName, 120) || 'Authorized Approver'
                            )
                          }
                        >
                          {isBg ? 'Отхвърли' : 'Reject'}
                        </Button>
                      </div>
                    )}
                  </div>
                  <p className="text-zinc-700 dark:text-zinc-300">
                    <strong>{isBg ? 'Причина:' : 'Reason:'}</strong> {cr.reason}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-zinc-600 dark:text-[#A1A1AA]">
                    <p>
                      <strong>{isBg ? 'Преди:' : 'Previous:'}</strong>{' '}
                      {cr.previousValue || '—'}
                    </p>
                    <p>
                      <strong>{isBg ? 'Предложено:' : 'Proposed:'}</strong> {cr.proposedValue}
                    </p>
                  </div>
                  {cr.resultingVersion && (
                    <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                      {isBg ? 'Обновени версии:' : 'Resulting Versions:'} {cr.resultingVersion}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
