import { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { displayLocalized, translateFormError } from '../../data/i18nEnums';
import { representativeSchema } from '../../schemas/communication.schema';
import type { AuthorizedRepresentative, CommunicationData } from '../../types/roe';
import { cryptoRandomSuffix, sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { FormField } from './FormField';

interface CommunicationPlanFormProps {
  value: CommunicationData;
  onChange: (updated: CommunicationData) => void;
  onPrev: () => void;
  onNext: () => void;
}

function makeId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `rep-${Date.now()}-${cryptoRandomSuffix(4)}`;
}

export function CommunicationPlanForm({
  value,
  onChange,
  onPrev,
  onNext,
}: CommunicationPlanFormProps) {
  const { settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [repError, setRepError] = useState<string | null>(null);

  const handleAddRep = () => {
    const candidate: AuthorizedRepresentative = {
      id: makeId(),
      name: sanitizeSingleLine(name, 120),
      role: sanitizeSingleLine(role, 120),
      organization: sanitizeSingleLine(organization, 120),
      email: sanitizeSingleLine(email, 160),
      phone: sanitizeSingleLine(phone, 30),
    };
    const parsed = representativeSchema.safeParse(candidate);
    if (!parsed.success) {
      const rawMsg = parsed.error.issues[0]?.message;
      setRepError(
        rawMsg
          ? translateFormError(rawMsg, lang) ?? rawMsg
          : isBg
          ? 'Невалидни данни за представителя.'
          : 'Invalid representative details.'
      );
      return;
    }
    setRepError(null);
    onChange({
      ...value,
      representatives: [...value.representatives, parsed.data],
    });
    setName('');
    setRole('');
    setOrganization('');
    setEmail('');
    setPhone('');
  };

  const removeRep = (id: string) => {
    onChange({
      ...value,
      representatives: value.representatives.filter((r) => r.id !== id),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isBg ? '07. План за комуникация' : '07. Communication Plan'}</CardTitle>
        <CardDescription>
          {isBg
            ? 'Дефинирайте защитени канали за докладване, честота на актуализациите, ескалация на критични уязвимости и упълномощени лица за контакт.'
            : 'Define secure reporting channels, update cadence, critical finding escalation, and authorized points of contact.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            id="primaryChannel"
            label={isBg ? 'Основен канал за комуникация' : 'Primary Communication Channel'}
          >
            <Input
              id="primaryChannel"
              value={value.primaryChannel}
              maxLength={300}
              onChange={(e) => onChange({ ...value, primaryChannel: e.target.value })}
              onBlur={(e) =>
                onChange({ ...value, primaryChannel: sanitizeSingleLine(e.target.value, 300) })
              }
              placeholder={
                isBg
                  ? 'напр. PGP-криптиран имейл / защитен Slack'
                  : 'e.g. PGP-Encrypted Email / Dedicated Slack'
              }
            />
          </FormField>

          <FormField
            id="secondaryChannel"
            label={isBg ? 'Вторичен канал за комуникация' : 'Secondary Communication Channel'}
          >
            <Input
              id="secondaryChannel"
              value={value.secondaryChannel}
              maxLength={300}
              onChange={(e) => onChange({ ...value, secondaryChannel: e.target.value })}
              onBlur={(e) =>
                onChange({ ...value, secondaryChannel: sanitizeSingleLine(e.target.value, 300) })
              }
              placeholder={isBg ? 'напр. Signal / телефонна връзка' : 'e.g. Signal / Phone Bridge'}
            />
          </FormField>

          <FormField
            id="reportingFrequency"
            label={isBg ? 'Честота на докладване' : 'Reporting Frequency'}
          >
            <Input
              id="reportingFrequency"
              value={value.reportingFrequency}
              maxLength={300}
              onChange={(e) => onChange({ ...value, reportingFrequency: e.target.value })}
              onBlur={(e) =>
                onChange({ ...value, reportingFrequency: sanitizeSingleLine(e.target.value, 300) })
              }
              placeholder={
                isBg
                  ? 'напр. Дневен отчет в края на деня + седмична среща'
                  : 'e.g. Daily EOD summary + weekly sync'
              }
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            id="incidentReportingRequirements"
            label={
              isBg ? 'Изисквания за докладване на инциденти' : 'Incident Reporting Requirements'
            }
          >
            <Textarea
              id="incidentReportingRequirements"
              rows={3}
              maxLength={4000}
              value={value.incidentReportingRequirements}
              onChange={(e) =>
                onChange({ ...value, incidentReportingRequirements: e.target.value })
              }
              onBlur={(e) =>
                onChange({
                  ...value,
                  incidentReportingRequirements: sanitizeText(e.target.value, 4000),
                })
              }
              placeholder={
                isBg
                  ? 'Изисквания за регистриране на тестови дейности, изходящи IP адреси и неочаквани находки...'
                  : 'Requirements for logging testing activities, source IPs, and unexpected findings...'
              }
            />
          </FormField>

          <FormField
            id="severityEscalationRequirements"
            label={
              isBg
                ? 'Изисквания за ескалация по критичност'
                : 'Severity Escalation Requirements'
            }
          >
            <Textarea
              id="severityEscalationRequirements"
              rows={3}
              maxLength={4000}
              value={value.severityEscalationRequirements}
              onChange={(e) =>
                onChange({ ...value, severityEscalationRequirements: e.target.value })
              }
              onBlur={(e) =>
                onChange({
                  ...value,
                  severityEscalationRequirements: sanitizeText(e.target.value, 4000),
                })
              }
              placeholder={
                isBg
                  ? 'напр. Критичните и високите уязвимости се докладват до 2 часа след потвърждаване по криптиран канал...'
                  : 'e.g. Critical/High vulnerabilities reported within 2 hours of verification via encrypted channel...'
              }
            />
          </FormField>
        </div>

        {/* Authorized Representatives */}
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {isBg ? 'Упълномощени представители' : 'Authorized Representatives'}
              </h4>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                {isBg
                  ? 'Служители, упълномощени да получават доклади за уязвимости и да издават оперативни одобрения.'
                  : 'Personnel authorized to receive vulnerability disclosures and issue operational approvals.'}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
              {isBg
                ? `${value.representatives.length} добавени`
                : `${value.representatives.length} listed`}
            </span>
          </div>

          {repError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {repError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <FormField id="repName" label={isBg ? 'Име' : 'Name'} required>
              <Input
                id="repName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isBg ? 'Пълно име' : 'Full Name'}
                maxLength={120}
              />
            </FormField>
            <FormField id="repRole" label={isBg ? 'Роля' : 'Role'} required>
              <Input
                id="repRole"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder={isBg ? 'напр. CISO / Водещ тестер' : 'e.g. CISO / Lead Tester'}
                maxLength={120}
              />
            </FormField>
            <FormField id="repOrg" label={isBg ? 'Организация' : 'Organization'}>
              <Input
                id="repOrg"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder={isBg ? 'Организация' : 'Organization'}
                maxLength={120}
              />
            </FormField>
            <FormField id="repEmail" label={isBg ? 'Имейл' : 'Email'}>
              <Input
                id="repEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@org.example"
                maxLength={160}
              />
            </FormField>
            <FormField id="repPhone" label={isBg ? 'Телефон' : 'Phone'}>
              <Input
                id="repPhone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+359-2-000-0100"
                maxLength={30}
              />
            </FormField>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="secondary" size="sm" onClick={handleAddRep}>
              <Plus className="h-4 w-4" />
              {isBg ? 'Добави представител' : 'Add Representative'}
            </Button>
          </div>

          {value.representatives.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-white dark:bg-[#222226] border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-[#A1A1AA]">
                  <tr>
                    <th className="py-2 px-3 font-medium">{isBg ? 'Име' : 'Name'}</th>
                    <th className="py-2 px-3 font-medium">{isBg ? 'Роля' : 'Role'}</th>
                    <th className="py-2 px-3 font-medium">{isBg ? 'Организация' : 'Organization'}</th>
                    <th className="py-2 px-3 font-medium">{isBg ? 'Имейл' : 'Email'}</th>
                    <th className="py-2 px-3 font-medium">{isBg ? 'Телефон' : 'Phone'}</th>
                    <th className="py-2 px-3 font-medium text-right">
                      {isBg ? 'Действие' : 'Action'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {value.representatives.map((rep) => (
                    <tr key={rep.id}>
                      <td className="py-2 px-3 font-medium text-zinc-900 dark:text-zinc-200">
                        {rep.name}
                      </td>
                      <td className="py-2 px-3 text-zinc-700 dark:text-zinc-300">{rep.role}</td>
                      <td className="py-2 px-3 text-zinc-500 dark:text-[#A1A1AA]">
                        {displayLocalized(rep.organization, lang)}
                      </td>
                      <td className="py-2 px-3 font-mono text-[#7E22CE] dark:text-purple-300">
                        {displayLocalized(rep.email, lang)}
                      </td>
                      <td className="py-2 px-3 font-mono text-zinc-700 dark:text-zinc-300">
                        {displayLocalized(rep.phone, lang)}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
                          aria-label={
                            isBg
                              ? `Премахни представител ${rep.name}`
                              : `Remove representative ${rep.name}`
                          }
                          onClick={() => removeRep(rep.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="h-4 w-4" />
            {isBg ? 'Назад' : 'Previous'}
          </Button>
          <Button type="button" onClick={onNext}>
            {isBg ? 'Продължи към Защита на данните' : 'Continue to Data Handling'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
