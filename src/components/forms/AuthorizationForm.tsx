import { useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, FileSignature } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEngagementGovernance } from '../../data/defaultGovernance';
import { translateFormError } from '../../data/i18nEnums';
import { trGovDocStatus, trGovLifecycle } from '../../data/i18nGovernance';
import { authorizationDataSchema } from '../../schemas/authorization.schema';
import type { AuthorizationData } from '../../types/roe';
import { sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { FormField } from './FormField';

interface AuthorizationFormProps {
  value: AuthorizationData;
  defaultTestingOrg?: string;
  defaultClientRep?: string;
  defaultLeadTester?: string;
  onChange: (updated: AuthorizationData) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function AuthorizationForm({
  value,
  defaultTestingOrg,
  defaultClientRep,
  defaultLeadTester,
  onChange,
  onPrev,
  onNext,
}: AuthorizationFormProps) {
  const { activeEngagement, setActiveSection, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const gov = activeEngagement ? getEngagementGovernance(activeEngagement) : null;
  const letterDoc = gov?.documents.find((d) => d.docType === 'Authorization Letter');

  const handleNext = () => {
    const parsed = authorizationDataSchema.safeParse(value);
    if (!parsed.success) {
      const rawMsg = parsed.error.issues[0]?.message;
      setErrorMsg(
        rawMsg
          ? translateFormError(rawMsg, lang) ?? rawMsg
          : isBg
          ? 'Моля, прегледайте полетата за оторизация.'
          : 'Please review authorization fields.'
      );
      return;
    }
    if (!value.hasPreparationAuthority) {
      setErrorMsg(
        isBg
          ? 'Трябва да потвърдите, че имате съответните правомощия да изготвите този ROE документ, преди да преминете към окончателното генериране.'
          : 'You must confirm that you have appropriate authorization to prepare this ROE document before proceeding to final generation.'
      );
      return;
    }
    setErrorMsg(null);
    onNext();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isBg ? '09. Оторизация и одобрение' : '09. Authorization and Approval'}
        </CardTitle>
        <CardDescription>
          {isBg
            ? 'Документирайте текста за одобрение от клиента, упълномощените лица и полетата за подписи.'
            : 'Document client sign-off language, authorized personnel, and signature placeholders.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert variant="warning">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-amber-900 dark:text-amber-200">
                {isBg ? 'Не представлява правно разрешение' : 'Not Legal Authorization'}
              </p>
              <p>
                {isBg
                  ? 'Генерираният документ Правила за ангажимента (ROE) НЕ представлява правно разрешение, рамков договор за услуги или обвързващ контракт. Преди започване на тестване се изисква официален писмен подпис от упълномощен ръководител на клиента.'
                  : 'A generated Rules of Engagement document does NOT constitute legal authorization, a Master Services Agreement, or a legally binding contract. Formal written signature from an authorized client executive is required prior to testing.'}
              </p>
            </div>
          </div>
        </Alert>

        {gov && (
          <div className="rounded-lg border border-[#7E22CE]/35 bg-[#7E22CE]/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                <FileSignature className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                <span>
                  {isBg
                    ? `Синхронизация с Управление на оторизации: ${trGovLifecycle(gov.lifecycleState, lang)}`
                    : `Authorization Governance Sync: ${trGovLifecycle(gov.lifecycleState, lang)}`}
                </span>
              </div>
              <p className="text-zinc-600 dark:text-[#A1A1AA]">
                {isBg
                  ? `Писмо за оторизация v${gov.letter.documentVersion} (${letterDoc ? trGovDocStatus(letterDoc.approvalStatus, lang) : 'Чернова'}) · Период: ${gov.letter.startDate || 'Неопред.'} → ${gov.letter.endDate || 'Неопред.'}`
                  : `Authorization Letter v${gov.letter.documentVersion} (${letterDoc ? trGovDocStatus(letterDoc.approvalStatus, lang) : 'Draft'}) · Window: ${gov.letter.startDate || 'Not Specified'} → ${gov.letter.endDate || 'Not Specified'}`}
              </p>
              {gov.letter.specialRestrictions && (
                <p className="text-zinc-700 dark:text-zinc-300">
                  {isBg ? 'Специални ограничения: ' : 'Special restrictions: '}
                  {gov.letter.specialRestrictions}
                </p>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="shrink-0"
              onClick={() => setActiveSection('authorization-governance')}
            >
              {isBg ? 'Отвори Управление на оторизации' : 'Open Auth Governance'}
            </Button>
          </div>
        )}

        <FormField
          id="clientAuthorizationStatement"
          label={isBg ? 'Декларация за оторизация от клиента' : 'Client Authorization Statement'}
        >
          <Textarea
            id="clientAuthorizationStatement"
            rows={4}
            maxLength={4000}
            value={value.clientAuthorizationStatement}
            onChange={(e) =>
              onChange({ ...value, clientAuthorizationStatement: e.target.value })
            }
            onBlur={(e) =>
              onChange({
                ...value,
                clientAuthorizationStatement: sanitizeText(e.target.value, 4000),
              })
            }
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            id="authorizedTestingOrganization"
            label={isBg ? 'Упълномощена тестваща организация' : 'Authorized Testing Organization'}
          >
            <Input
              id="authorizedTestingOrganization"
              value={value.authorizedTestingOrganization}
              maxLength={160}
              onChange={(e) =>
                onChange({ ...value, authorizedTestingOrganization: e.target.value })
              }
              onBlur={(e) =>
                onChange({
                  ...value,
                  authorizedTestingOrganization: sanitizeSingleLine(e.target.value, 160),
                })
              }
              placeholder={
                defaultTestingOrg ||
                (isBg ? 'Име на тестващата организация' : 'Testing Organization Name')
              }
            />
          </FormField>

          <FormField
            id="approvalDate"
            label={isBg ? 'Целева дата на одобрение' : 'Target Approval Date'}
            hint={isBg ? 'ГГГГ-ММ-ДД' : 'YYYY-MM-DD'}
          >
            <Input
              id="approvalDate"
              type="date"
              className="font-mono tabular-nums"
              value={value.approvalDate}
              onChange={(e) => onChange({ ...value, approvalDate: e.target.value })}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            id="authorizedPersonnel"
            label={isBg ? 'Упълномощен тестващ персонал' : 'Authorized Testing Personnel'}
          >
            <Textarea
              id="authorizedPersonnel"
              rows={3}
              maxLength={2000}
              value={value.authorizedPersonnel}
              onChange={(e) => onChange({ ...value, authorizedPersonnel: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  authorizedPersonnel: sanitizeText(e.target.value, 2000),
                })
              }
              placeholder={
                isBg
                  ? 'Избройте поименно пентестерите и изходящите IP адреси, упълномощени за тестване...'
                  : 'List named penetration testers and source egress IP addresses authorized to test...'
              }
            />
          </FormField>

          <FormField
            id="authorizedAssetsSummary"
            label={isBg ? 'Обобщение на оторизираните активи' : 'Authorized Assets Summary'}
          >
            <Textarea
              id="authorizedAssetsSummary"
              rows={3}
              maxLength={2000}
              value={value.authorizedAssetsSummary}
              onChange={(e) => onChange({ ...value, authorizedAssetsSummary: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  authorizedAssetsSummary: sanitizeText(e.target.value, 2000),
                })
              }
              placeholder={
                isBg
                  ? 'Кратко обобщение с препратка към таблицата за обхвата в Раздел 5...'
                  : 'Concise summary referencing Section 5 scope table...'
              }
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
              {isBg ? 'Блок за подпис от клиента' : 'Client Sign-Off Block'}
            </h4>
            <FormField
              id="clientRepresentativeName"
              label={isBg ? 'Име на представител на клиента' : 'Client Representative Name'}
            >
              <Input
                id="clientRepresentativeName"
                value={value.clientRepresentativeName}
                maxLength={120}
                onChange={(e) =>
                  onChange({ ...value, clientRepresentativeName: e.target.value })
                }
                placeholder={
                  defaultClientRep ||
                  (isBg ? 'Упълномощен одобряващ от клиента' : 'Authorized Client Approver')
                }
              />
            </FormField>
            <FormField id="clientRepresentativeTitle" label={isBg ? 'Длъжност / Роля' : 'Title / Role'}>
              <Input
                id="clientRepresentativeTitle"
                value={value.clientRepresentativeTitle}
                maxLength={120}
                onChange={(e) =>
                  onChange({ ...value, clientRepresentativeTitle: e.target.value })
                }
                placeholder={
                  isBg
                    ? 'напр. Директор информационна сигурност (CISO)'
                    : 'e.g. Chief Information Security Officer'
                }
              />
            </FormField>
            <FormField
              id="clientSignaturePlaceholder"
              label={isBg ? 'Текст на полето за подпис' : 'Signature Placeholder Text'}
            >
              <Input
                id="clientSignaturePlaceholder"
                value={value.clientSignaturePlaceholder}
                maxLength={200}
                onChange={(e) =>
                  onChange({ ...value, clientSignaturePlaceholder: e.target.value })
                }
              />
            </FormField>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
              {isBg ? 'Блок за подпис от водещия тестер' : 'Testing Lead Sign-Off Block'}
            </h4>
            <FormField
              id="penetrationTesterName"
              label={isBg ? 'Име на водещия пентестер' : 'Lead Penetration Tester Name'}
            >
              <Input
                id="penetrationTesterName"
                value={value.penetrationTesterName}
                maxLength={120}
                onChange={(e) =>
                  onChange({ ...value, penetrationTesterName: e.target.value })
                }
                placeholder={
                  defaultLeadTester ||
                  (isBg ? 'Водещ пентестер' : 'Lead Penetration Tester')
                }
              />
            </FormField>
            <FormField id="penetrationTesterTitle" label={isBg ? 'Длъжност / Роля' : 'Title / Role'}>
              <Input
                id="penetrationTesterTitle"
                value={value.penetrationTesterTitle}
                maxLength={120}
                onChange={(e) =>
                  onChange({ ...value, penetrationTesterTitle: e.target.value })
                }
                placeholder={
                  isBg ? 'напр. Главен консултант по сигурност' : 'e.g. Principal Security Consultant'
                }
              />
            </FormField>
            <FormField
              id="penetrationTesterSignaturePlaceholder"
              label={isBg ? 'Текст на полето за подпис' : 'Signature Placeholder Text'}
            >
              <Input
                id="penetrationTesterSignaturePlaceholder"
                value={value.penetrationTesterSignaturePlaceholder}
                maxLength={200}
                onChange={(e) =>
                  onChange({ ...value, penetrationTesterSignaturePlaceholder: e.target.value })
                }
              />
            </FormField>
          </div>
        </div>

        <label
          htmlFor="hasPreparationAuthority"
          className={`flex items-start gap-3 rounded-lg border p-4 cursor-pointer transition-colors ${
            value.hasPreparationAuthority
              ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/20'
              : 'border-red-300 dark:border-[#B91C1C]/40 bg-red-50 dark:bg-red-950/20'
          }`}
        >
          <Checkbox
            id="hasPreparationAuthority"
            checked={value.hasPreparationAuthority}
            onCheckedChange={(s) => {
              setErrorMsg(null);
              onChange({ ...value, hasPreparationAuthority: s === true });
            }}
          />
          <div>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 block">
              {isBg
                ? 'Задължително потвърждение: Правомощия за изготвяне на ROE документа'
                : 'Mandatory Confirmation: Authorization to Prepare ROE Document'}
            </span>
            <span className="text-xs text-zinc-700 dark:text-zinc-300 mt-1 block leading-relaxed">
              {isBg
                ? 'Потвърждавам, че съм упълномощен от участващите организации да изготвя този документ Правила за ангажимента (ROE), и разбирам, че не може да се извършва тестване за сигурност до получаване на изрично писмено одобрение от клиента.'
                : 'I confirm that I am authorized by the participating organization(s) to prepare this Rules of Engagement document, and I understand that no security testing may occur until explicit written client approval is obtained.'}
            </span>
          </div>
        </label>

        {errorMsg && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {errorMsg}
          </p>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="h-4 w-4" />
            {isBg ? 'Назад' : 'Previous'}
          </Button>
          <Button type="button" onClick={handleNext}>
            {isBg ? 'Преглед и генериране на документ' : 'Review & Generate Document'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
