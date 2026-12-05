import { useState } from 'react';
import { FileCheck2, Plus, Trash2 } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEngagementGovernance } from '../../data/defaultGovernance';
import { trGovDocReq, trGovDocStatus, trGovDocType } from '../../data/i18nGovernance';
import {
  AUTHORIZATION_DOC_STATUSES,
  AUTHORIZATION_DOCUMENT_TYPES,
  type AuthorizationDocStatus,
  type AuthorizationDocumentRequirement,
  type AuthorizationDocumentType,
} from '../../types/governance';
import type { Engagement } from '../../types/platform';
import { sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { FormField } from '../forms/FormField';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Textarea } from '../ui/textarea';

export function AuthorizationDocumentsTab({ engagement }: { engagement: Engagement }) {
  const {
    addGovernanceDocument,
    updateGovernanceDocument,
    deleteGovernanceDocument,
    settings,
  } = useOpenROE();

  const lang = settings.language;
  const isBg = lang === 'bg';
  const gov = getEngagementGovernance(engagement);

  const [newDocType, setNewDocType] = useState<AuthorizationDocumentType>('Statement of Work');
  const [newIssuingOrg, setNewIssuingOrg] = useState(engagement.clientOrganization || '');
  const [newRep, setNewRep] = useState(engagement.clientRepresentative || '');
  const [newEff, setNewEff] = useState(engagement.startDate || '');
  const [newExp, setNewExp] = useState(engagement.endDate || '');
  const [newNotes, setNewNotes] = useState('');

  const [filterReq, setFilterReq] = useState<'All' | AuthorizationDocumentRequirement>('All');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addGovernanceDocument(engagement.id, {
      docType: newDocType,
      issuingOrg: sanitizeSingleLine(newIssuingOrg, 160),
      responsibleRep: sanitizeSingleLine(newRep, 120),
      effectiveDate: newEff,
      expirationDate: newExp,
      notes: sanitizeText(newNotes, 1000),
    });
    setNewNotes('');
  };

  const requiredCount = gov.documents.filter((d) => d.requirement === 'Required').length;
  const completedCount = gov.documents.filter(
    (d) => d.approvalStatus === 'Approved' || d.approvalStatus === 'Completed'
  ).length;
  const pendingCount = gov.documents.filter((d) => d.approvalStatus === 'Pending').length;

  const filteredDocs = gov.documents.filter(
    (d) => filterReq === 'All' || d.requirement === filterReq
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {isBg ? 'Общо документи' : 'Total Documents'}
            </p>
            <p className="text-xl font-mono font-bold text-zinc-900 dark:text-white mt-1">
              {gov.documents.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {isBg ? 'Задължителни' : 'Required Docs'}
            </p>
            <p className="text-xl font-mono font-bold text-[#7E22CE] dark:text-[#C084FC] mt-1">
              {requiredCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {isBg ? 'Одобрени / Завършени' : 'Completed / Approved'}
            </p>
            <p className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {completedCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {isBg ? 'Чакащи' : 'Pending'}
            </p>
            <p className="text-xl font-mono font-bold text-amber-600 dark:text-amber-400 mt-1">
              {pendingCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Add Additional Authorization Document */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Plus className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
            {isBg ? 'Добавяне на документ за оторизация' : 'Add Authorization Document Record'}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Управлявайте писма за оторизация, обхвати, SOW, NDA, разрешения от трети страни, планове за спешни контакти и удостоверения за приключване.'
              : 'Manage Authorization Letters, Scope Authorizations, ROE, SOW, Third-Party Authorizations, NDAs, Emergency Contact Plans, Data Handling, Change Authorizations, and Completion Certificates.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <FormField id="adoc-type" label={isBg ? 'Тип документ' : 'Document Type'}>
                <Select
                  id="adoc-type"
                  value={newDocType}
                  onChange={(e) => setNewDocType(e.target.value as AuthorizationDocumentType)}
                >
                  {AUTHORIZATION_DOCUMENT_TYPES.map((dt) => (
                    <option key={dt} value={dt}>
                      {trGovDocType(dt, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField id="adoc-org" label={isBg ? 'Издаваща организация' : 'Issuing Organization'}>
                <Input
                  id="adoc-org"
                  value={newIssuingOrg}
                  onChange={(e) => setNewIssuingOrg(e.target.value)}
                  maxLength={160}
                />
              </FormField>
              <FormField id="adoc-rep" label={isBg ? 'Отговорен представител' : 'Responsible Rep'}>
                <Input
                  id="adoc-rep"
                  value={newRep}
                  onChange={(e) => setNewRep(e.target.value)}
                  maxLength={120}
                />
              </FormField>
              <FormField id="adoc-eff" label={isBg ? 'Валиден от' : 'Effective Date'}>
                <Input
                  id="adoc-eff"
                  type="date"
                  className="font-mono text-xs"
                  value={newEff}
                  onChange={(e) => setNewEff(e.target.value)}
                />
              </FormField>
              <FormField id="adoc-exp" label={isBg ? 'Изтича на' : 'Expiration Date'}>
                <Input
                  id="adoc-exp"
                  type="date"
                  className="font-mono text-xs"
                  value={newExp}
                  onChange={(e) => setNewExp(e.target.value)}
                />
              </FormField>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <FormField id="adoc-notes" label={isBg ? 'Бележки' : 'Notes'} className="flex-1 w-full">
                <Input
                  id="adoc-notes"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder={
                    isBg
                      ? 'Вътрешна препратка, номер на договор или условия...'
                      : 'Internal reference, contract number, or conditions...'
                  }
                  maxLength={500}
                />
              </FormField>
              <Button type="submit" size="sm" className="shrink-0">
                <Plus className="h-4 w-4" />
                {isBg ? 'Добави документ' : 'Add Document'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Lifecycle Document List */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg ? 'Регистър на документите за оторизация' : 'Authorization Document Lifecycle Register'}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? 'Ясно разграничаване между задължителни, незадължителни, чакащи и одобрени документи.'
                  : 'Tracks Document ID, type, requirement level, version, dates, issuing org, representative, approval status, evidence links, and notes.'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-[#1B1B1F] p-1 text-xs">
              {(['All', 'Required', 'Optional'] as const).map((req) => (
                <button
                  key={req}
                  type="button"
                  onClick={() => setFilterReq(req)}
                  className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                    filterReq === req
                      ? 'bg-[#7E22CE] text-white font-medium'
                      : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {req === 'All'
                    ? isBg
                      ? 'Всички'
                      : 'All'
                    : trGovDocReq(req, lang)}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#7E22CE] dark:text-[#C084FC]">
                    {doc.docId}
                  </span>
                  <span className="font-semibold text-sm text-zinc-900 dark:text-[#F4F4F5]">
                    {trGovDocType(doc.docType, lang)}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                      doc.requirement === 'Required'
                        ? 'border-[#7E22CE]/40 bg-[#7E22CE]/10 text-[#7E22CE] dark:text-[#C084FC]'
                        : 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {trGovDocReq(doc.requirement, lang)}
                  </span>
                  <span className="font-mono text-xs text-zinc-500 dark:text-[#A1A1AA]">
                    v{doc.version}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    aria-label={isBg ? `Изискване за ${doc.docId}` : `Requirement for ${doc.docId}`}
                    value={doc.requirement}
                    onChange={(e) =>
                      updateGovernanceDocument(engagement.id, doc.id, {
                        requirement: e.target.value as AuthorizationDocumentRequirement,
                      })
                    }
                    className="h-8 text-xs w-32"
                  >
                    <option value="Required">{trGovDocReq('Required', lang)}</option>
                    <option value="Optional">{trGovDocReq('Optional', lang)}</option>
                  </Select>
                  <Select
                    aria-label={isBg ? `Статус за ${doc.docId}` : `Status for ${doc.docId}`}
                    value={doc.approvalStatus}
                    onChange={(e) =>
                      updateGovernanceDocument(engagement.id, doc.id, {
                        approvalStatus: e.target.value as AuthorizationDocStatus,
                      })
                    }
                    className="h-8 text-xs w-36"
                  >
                    {AUTHORIZATION_DOC_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {trGovDocStatus(st, lang)}
                      </option>
                    ))}
                  </Select>
                  {gov.documents.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-500 hover:text-[#EF4444]"
                      aria-label={isBg ? `Изтрий ${doc.docId}` : `Delete ${doc.docId}`}
                      onClick={() => deleteGovernanceDocument(engagement.id, doc.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Издаваща организация' : 'Issuing Organization'}
                  </label>
                  <Input
                    value={doc.issuingOrg}
                    onChange={(e) =>
                      updateGovernanceDocument(engagement.id, doc.id, {
                        issuingOrg: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                    maxLength={160}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Отговорен представител' : 'Responsible Rep'}
                  </label>
                  <Input
                    value={doc.responsibleRep}
                    onChange={(e) =>
                      updateGovernanceDocument(engagement.id, doc.id, {
                        responsibleRep: e.target.value,
                      })
                    }
                    className="h-8 text-xs"
                    maxLength={120}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Версия' : 'Version'}
                  </label>
                  <Input
                    value={doc.version}
                    onChange={(e) =>
                      updateGovernanceDocument(engagement.id, doc.id, {
                        version: e.target.value,
                      })
                    }
                    className="h-8 text-xs font-mono"
                    maxLength={24}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Дата на влизане в сила' : 'Effective Date'}
                  </label>
                  <Input
                    type="date"
                    value={doc.effectiveDate}
                    onChange={(e) =>
                      updateGovernanceDocument(engagement.id, doc.id, {
                        effectiveDate: e.target.value,
                      })
                    }
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Дата на изтичане' : 'Expiration Date'}
                  </label>
                  <Input
                    type="date"
                    value={doc.expirationDate}
                    onChange={(e) =>
                      updateGovernanceDocument(engagement.id, doc.id, {
                        expirationDate: e.target.value,
                      })
                    }
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg ? 'Бележки и препратки' : 'Notes & Evidence References'}
                  </label>
                  <Textarea
                    rows={1}
                    value={doc.notes}
                    onChange={(e) =>
                      updateGovernanceDocument(engagement.id, doc.id, {
                        notes: e.target.value,
                      })
                    }
                    className="text-xs min-h-[34px]"
                    maxLength={1000}
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                    {isBg
                      ? `Свързани доказателства за оторизация (${doc.supportingEvidenceIds.length})`
                      : `Linked Authorization Evidence (${doc.supportingEvidenceIds.length})`}
                  </label>
                  {gov.authEvidence.length === 0 ? (
                    <p className="text-[11px] text-zinc-500 dark:text-[#A1A1AA] py-1.5">
                      {isBg
                        ? 'Няма качени доказателства за оторизация в раздела „Доказателства и пакет“.'
                        : 'No authorization evidence attached yet (add in Evidence & Package tab).'}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {gov.authEvidence.map((ev) => {
                        const linked = doc.supportingEvidenceIds.includes(ev.id);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => {
                              const nextIds = linked
                                ? doc.supportingEvidenceIds.filter((id) => id !== ev.id)
                                : [...doc.supportingEvidenceIds, ev.id];
                              updateGovernanceDocument(engagement.id, doc.id, {
                                supportingEvidenceIds: nextIds,
                              });
                            }}
                            className={`px-2 py-1 rounded border text-[11px] font-mono cursor-pointer transition-colors ${
                              linked
                                ? 'bg-[#7E22CE] text-white border-[#7E22CE]'
                                : 'bg-white dark:bg-[#222226] text-zinc-600 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            {ev.evidenceId}: {ev.filename}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
