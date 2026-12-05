import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Eye, FileText } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEngagementGovernance } from '../../data/defaultGovernance';
import { displayLocalized } from '../../data/i18nEnums';
import {
  downloadGovernanceDocumentDocx,
  downloadGovernanceDocumentPdf,
} from '../../services/authorizationPackageGenerator';
import type { Engagement } from '../../types/platform';
import { sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { FormField } from '../forms/FormField';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';

export function AuthorizationLetterTab({ engagement }: { engagement: Engagement }) {
  const { updateAuthorizationLetter, logGeneratedDocument, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const gov = getEngagementGovernance(engagement);
  const letter = gov.letter;

  const [showPreview, setShowPreview] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyDocx, setBusyDocx] = useState(false);

  const syncScopeSummaryFromMatrix = () => {
    const inScope = engagement.scopeAssets.filter((a) => a.classification !== 'Out of Scope');
    if (inScope.length === 0) return;
    const summary = inScope.map((a) => `${a.assetCode} (${a.identifier})`).join(', ');
    updateAuthorizationLetter(engagement.id, { explicitScopeReference: summary });
  };

  const handleDownloadPdf = () => {
    try {
      setErrorMsg(null);
      const filename = downloadGovernanceDocumentPdf(engagement, 'authorization-letter');
      logGeneratedDocument({
        engagementId: engagement.id,
        engagementName: engagement.projectName,
        documentType: isBg ? 'Писмо за оторизация' : 'Authorization Letter',
        format: 'PDF',
        filename,
      });
      setStatusMsg(
        isBg
          ? `Писмото за оторизация (PDF) е изтеглено локално като ${filename}`
          : `Authorization Letter PDF downloaded locally as ${filename}`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'PDF export failed');
    }
  };

  const handleDownloadDocx = async () => {
    try {
      setErrorMsg(null);
      setBusyDocx(true);
      const filename = await downloadGovernanceDocumentDocx(engagement, 'authorization-letter');
      logGeneratedDocument({
        engagementId: engagement.id,
        engagementName: engagement.projectName,
        documentType: isBg ? 'Писмо за оторизация' : 'Authorization Letter',
        format: 'DOCX',
        filename,
      });
      setStatusMsg(
        isBg
          ? `Писмото за оторизация (DOCX) е изтеглено локално като ${filename}`
          : `Authorization Letter DOCX downloaded locally as ${filename}`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'DOCX export failed');
    } finally {
      setBusyDocx(false);
    }
  };

  return (
    <div className="space-y-6">
      <Alert variant="warning">
        <div className="flex items-start gap-2.5 text-xs">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              {isBg
                ? 'Генерирането на документ НЕ представлява правна оторизация'
                : 'Generated Document Does Not Constitute Legal Authorization'}
            </p>
            <p className="mt-0.5 text-zinc-700 dark:text-zinc-300">
              {isBg
                ? 'Генерирането на това Писмо за оторизация създава структуриран шаблон за преглед. Преди стартиране на тестове се изисква официален преглед и подпис от упълномощени представители на страните.'
                : 'Generating this Authorization Letter produces a formal template for review. Formal legal/executive review and handwritten or qualified written signature by authorized parties are mandatory before any testing.'}
            </p>
          </div>
        </div>
      </Alert>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={syncScopeSummaryFromMatrix}>
            {isBg ? 'Попълни обхвата от Матрицата' : 'Sync Scope Reference from Matrix'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowPreview((v) => !v)}
          >
            <Eye className="h-4 w-4" />
            {showPreview
              ? isBg
                ? 'Скрий прегледа'
                : 'Hide Preview'
              : isBg
                ? 'Покажи преглед'
                : 'Show Preview'}
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={busyDocx}
            onClick={handleDownloadDocx}
          >
            <FileText className="h-4 w-4" />
            {busyDocx ? (isBg ? 'Генериране...' : 'Generating...') : 'Letter DOCX'}
          </Button>
          <Button type="button" size="sm" onClick={handleDownloadPdf}>
            <Download className="h-4 w-4" />
            Letter PDF
          </Button>
        </div>
      </div>

      {errorMsg && (
        <Alert variant="destructive">
          <p className="text-xs">{errorMsg}</p>
        </Alert>
      )}
      {statusMsg && (
        <Alert variant="success">
          <div className="flex items-center gap-2 text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {isBg ? 'Генератор на писмо за оторизация' : 'Authorization Letter Generator'}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Конфигурирайте юридическите лица, упълномощения представител, персонала, обхвата, графика, ограниченията, условията за спиране и полетата за подпис.'
              : 'Configure client legal entity, representative, testing personnel, explicit scope reference, dates, special restrictions, termination conditions, and sign-off blocks.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              id="al-client-entity"
              label={isBg ? 'Юридическо лице на клиента' : 'Client Legal Entity'}
              required
            >
              <Input
                id="al-client-entity"
                value={letter.clientLegalEntity}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    clientLegalEntity: e.target.value,
                  })
                }
                onBlur={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    clientLegalEntity: sanitizeSingleLine(e.target.value, 200),
                  })
                }
                maxLength={200}
              />
            </FormField>

            <FormField
              id="al-rep"
              label={isBg ? 'Упълномощен представител' : 'Authorized Representative'}
              required
            >
              <Input
                id="al-rep"
                value={letter.authorizedRepresentative}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    authorizedRepresentative: e.target.value,
                  })
                }
                maxLength={120}
              />
            </FormField>

            <FormField
              id="al-pos"
              label={isBg ? 'Длъжност на представителя' : "Representative's Position"}
            >
              <Input
                id="al-pos"
                value={letter.representativePosition}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    representativePosition: e.target.value,
                  })
                }
                placeholder={isBg ? 'напр. CISO / Управител' : 'e.g. CISO / Managing Director'}
                maxLength={120}
              />
            </FormField>

            <FormField
              id="al-test-org"
              label={isBg ? 'Тестваща организация' : 'Testing Organization'}
              required
            >
              <Input
                id="al-test-org"
                value={letter.testingOrganization}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    testingOrganization: e.target.value,
                  })
                }
                maxLength={160}
              />
            </FormField>

            <FormField
              id="al-lead"
              label={isBg ? 'Водещ пентестер' : 'Lead Penetration Tester'}
              required
            >
              <Input
                id="al-lead"
                value={letter.leadPenetrationTester}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    leadPenetrationTester: e.target.value,
                  })
                }
                maxLength={120}
              />
            </FormField>

            <FormField
              id="al-version"
              label={isBg ? 'Версия на документа' : 'Document Version'}
            >
              <Input
                id="al-version"
                className="font-mono"
                value={letter.documentVersion}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    documentVersion: e.target.value,
                  })
                }
                maxLength={32}
              />
            </FormField>

            <FormField
              id="al-start"
              label={isBg ? 'Начална дата на оторизацията' : 'Authorization Start Date'}
              required
            >
              <Input
                id="al-start"
                type="date"
                className="font-mono"
                value={letter.startDate}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, { startDate: e.target.value })
                }
              />
            </FormField>

            <FormField
              id="al-end"
              label={isBg ? 'Крайна дата на оторизацията' : 'Authorization End Date'}
              required
            >
              <Input
                id="al-end"
                type="date"
                className="font-mono"
                value={letter.endDate}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, { endDate: e.target.value })
                }
              />
            </FormField>

            <FormField
              id="al-approval-date"
              label={isBg ? 'Дата на одобрение' : 'Approval Date'}
            >
              <Input
                id="al-approval-date"
                type="date"
                className="font-mono"
                value={letter.approvalDate}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, { approvalDate: e.target.value })
                }
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              id="al-personnel"
              label={isBg ? 'Упълномощен персонал' : 'Authorized Personnel'}
              required
            >
              <Textarea
                id="al-personnel"
                rows={2}
                value={letter.authorizedPersonnel}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    authorizedPersonnel: e.target.value,
                  })
                }
                onBlur={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    authorizedPersonnel: sanitizeText(e.target.value, 2000),
                  })
                }
                placeholder={
                  isBg
                    ? 'Имена, роли и разрешени изходящи IP адреси...'
                    : 'Named testers, roles, and approved source egress IPs...'
                }
                maxLength={2000}
              />
            </FormField>

            <FormField
              id="al-purpose"
              label={isBg ? 'Цел на ангажимента' : 'Engagement Purpose'}
            >
              <Textarea
                id="al-purpose"
                rows={2}
                value={letter.engagementPurpose}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    engagementPurpose: e.target.value,
                  })
                }
                maxLength={2000}
              />
            </FormField>

            <FormField
              id="al-activities"
              label={isBg ? 'Оторизирани дейности' : 'Authorized Activities'}
              required
            >
              <Textarea
                id="al-activities"
                rows={2}
                value={letter.authorizedActivities}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    authorizedActivities: e.target.value,
                  })
                }
                placeholder={
                  isBg
                    ? 'напр. Недеструктивно уеб/API тестване на уязвимости, ръчна проверка на контрола на достъпа...'
                    : 'e.g. Non-destructive web/API vulnerability testing, manual access control verification...'
                }
                maxLength={2000}
              />
            </FormField>

            <FormField
              id="al-scope-ref"
              label={isBg ? 'Изрична препратка към обхвата' : 'Explicit Scope Reference'}
              required
            >
              <Textarea
                id="al-scope-ref"
                rows={2}
                value={letter.explicitScopeReference}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    explicitScopeReference: e.target.value,
                  })
                }
                placeholder={
                  isBg
                    ? 'напр. Приложение А (AST-001, AST-002) съгласно Матрицата на обхвата'
                    : 'e.g. Scope Authorization Annex (AST-001, AST-002)'
                }
                maxLength={2000}
              />
            </FormField>

            <FormField
              id="al-schedule"
              label={isBg ? 'График на тестване' : 'Testing Schedule'}
            >
              <Input
                id="al-schedule"
                value={letter.testingSchedule}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    testingSchedule: e.target.value,
                  })
                }
                maxLength={240}
              />
            </FormField>

            <FormField
              id="al-restrictions"
              label={isBg ? 'Специални ограничения' : 'Special Restrictions'}
            >
              <Input
                id="al-restrictions"
                value={letter.specialRestrictions}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    specialRestrictions: e.target.value,
                  })
                }
                placeholder={
                  isBg
                    ? 'напр. Забранени са DoS, социално инженерство и извличане на реални данни'
                    : 'e.g. No DoS, no social engineering, no production data exfiltration'
                }
                maxLength={500}
              />
            </FormField>

            <FormField
              id="al-emergency"
              label={
                isBg
                  ? 'Условия за аварийно прекратяване'
                  : 'Emergency Termination Conditions'
              }
              className="md:col-span-2"
            >
              <Textarea
                id="al-emergency"
                rows={2}
                value={letter.emergencyTerminationConditions}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    emergencyTerminationConditions: e.target.value,
                  })
                }
                maxLength={2000}
              />
            </FormField>

            <FormField
              id="al-client-sig"
              label={
                isBg
                  ? 'Поле за подпис на клиента (шаблон)'
                  : 'Client Signature Placeholder'
              }
            >
              <Input
                id="al-client-sig"
                value={letter.clientSignaturePlaceholder}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    clientSignaturePlaceholder: e.target.value,
                  })
                }
                maxLength={200}
              />
            </FormField>

            <FormField
              id="al-tester-sig"
              label={
                isBg
                  ? 'Поле за подпис на водещия тестер (шаблон)'
                  : 'Testing Lead Signature Placeholder'
              }
            >
              <Input
                id="al-tester-sig"
                value={letter.testerSignaturePlaceholder}
                onChange={(e) =>
                  updateAuthorizationLetter(engagement.id, {
                    testerSignaturePlaceholder: e.target.value,
                  })
                }
                maxLength={200}
              />
            </FormField>
          </div>
        </CardContent>
      </Card>

      {showPreview && (
        <div className="rounded-xl border border-zinc-700 bg-white text-zinc-900 shadow-lg overflow-hidden">
          <div className="bg-[#140B24] text-white px-8 py-6 border-b-4 border-purple-600">
            <p className="text-xs font-mono uppercase tracking-wider text-purple-300">
              {engagement.engagementCode} · v{displayLocalized(letter.documentVersion, lang)}
            </p>
            <h3 className="text-xl font-bold mt-1">
              {isBg
                ? 'ПИСМО ЗА ОТОРИЗАЦИЯ НА ТЕСТ ЗА ПРОНИКВАНЕ'
                : 'PENETRATION TESTING AUTHORIZATION LETTER'}
            </h3>
          </div>
          <div className="p-6 sm:p-8 space-y-4 text-xs leading-relaxed">
            <div className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
              {isBg
                ? 'ВАЖНО: Този генериран шаблон не представлява правно разрешение или цифров подпис. Изисква се официален преглед и писмен подпис от упълномощените представители.'
                : 'NOTICE: Generating this template does NOT constitute legal authorization or a verified digital signature. Review and formal signature by authorized legal representatives are required.'}
            </div>
            <table className="w-full border-collapse border border-zinc-300">
              <tbody>
                {[
                  [isBg ? 'Юридическо лице на клиента' : 'Client Legal Entity', displayLocalized(letter.clientLegalEntity, lang)],
                  [isBg ? 'Упълномощен представител' : 'Authorized Representative', `${displayLocalized(letter.authorizedRepresentative, lang)} (${displayLocalized(letter.representativePosition, lang)})`],
                  [isBg ? 'Тестваща организация' : 'Testing Organization', displayLocalized(letter.testingOrganization, lang)],
                  [isBg ? 'Водещ пентестер' : 'Lead Penetration Tester', displayLocalized(letter.leadPenetrationTester, lang)],
                  [isBg ? 'Упълномощен персонал' : 'Authorized Personnel', displayLocalized(letter.authorizedPersonnel, lang)],
                  [isBg ? 'Цел на ангажимента' : 'Engagement Purpose', displayLocalized(letter.engagementPurpose, lang)],
                  [isBg ? 'Оторизирани дейности' : 'Authorized Activities', displayLocalized(letter.authorizedActivities, lang)],
                  [isBg ? 'Изричен обхват' : 'Explicit Scope Reference', displayLocalized(letter.explicitScopeReference, lang)],
                  [isBg ? 'Период на оторизация' : 'Authorization Period', `${displayLocalized(letter.startDate, lang)} → ${displayLocalized(letter.endDate, lang)}`],
                  [isBg ? 'График на тестване' : 'Testing Schedule', displayLocalized(letter.testingSchedule, lang)],
                  [isBg ? 'Специални ограничения' : 'Special Restrictions', displayLocalized(letter.specialRestrictions, lang)],
                  [isBg ? 'Аварийно прекратяване' : 'Emergency Termination', displayLocalized(letter.emergencyTerminationConditions, lang)],
                  [isBg ? 'Дата на одобрение' : 'Approval Date', displayLocalized(letter.approvalDate, lang)],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-zinc-300">
                    <th className="w-1/3 bg-zinc-100 text-left px-3 py-2 border-r border-zinc-300">{k}</th>
                    <td className="px-3 py-2 whitespace-pre-wrap">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
              <div className="rounded border border-zinc-300 p-3">
                <p className="font-semibold mb-3">
                  {isBg ? 'Подпис на упълномощен представител' : 'Client Sign-Off'}
                </p>
                <p className="font-mono">{displayLocalized(letter.clientSignaturePlaceholder, lang)}</p>
              </div>
              <div className="rounded border border-zinc-300 p-3">
                <p className="font-semibold mb-3">
                  {isBg ? 'Подпис на водещия пентестер' : 'Testing Lead Sign-Off'}
                </p>
                <p className="font-mono">{displayLocalized(letter.testerSignaturePlaceholder, lang)}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
