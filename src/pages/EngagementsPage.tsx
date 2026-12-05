import { useState } from 'react';
import { Check, Edit3, Plus, Trash2 } from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { getEngagementGovernance } from '../data/defaultGovernance';
import { getTranslations } from '../data/i18n';
import {
  displayLocalized,
  trEngagementAuthStatus,
  trEngagementStatus,
  trEngagementType,
} from '../data/i18nEnums';
import { trGovLifecycle } from '../data/i18nGovernance';
import { validateEngagementGovernance } from '../services/governanceValidationService';
import {
  ENGAGEMENT_STATUSES,
  ENGAGEMENT_TYPES,
  type Engagement,
  type EngagementStatus,
  type EngagementType,
} from '../types/platform';
import { sanitizeSingleLine, sanitizeText } from '../utils/sanitization';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { FormField } from '../components/forms/FormField';

export function EngagementsPage() {
  const {
    engagements,
    activeEngagementId,
    setActiveEngagementId,
    createEngagement,
    updateEngagement,
    deleteEngagement,
    setActiveSection,
    settings,
  } = useOpenROE();

  const lang = settings.language;
  const isBg = lang === 'bg';
  const t = getTranslations(lang);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState('');
  const [clientOrganization, setClientOrganization] = useState('');
  const [testingOrganization, setTestingOrganization] = useState(
    settings.defaultTestingOrganization
  );
  const [engagementType, setEngagementType] = useState<EngagementType>(
    'Web Application Assessment'
  );
  const [leadTester, setLeadTester] = useState('');
  const [clientRepresentative, setClientRepresentative] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState<EngagementStatus>('Draft');
  const [description, setDescription] = useState('');
  const [projectObjectives, setProjectObjectives] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setProjectName('');
    setClientOrganization('');
    setTestingOrganization(settings.defaultTestingOrganization);
    setEngagementType('Web Application Assessment');
    setLeadTester('');
    setClientRepresentative('');
    setStartDate('');
    setEndDate('');
    setStatus('Draft');
    setDescription('');
    setProjectObjectives('');
    setFormError(null);
  };

  const loadForEdit = (eng: Engagement) => {
    setEditingId(eng.id);
    setProjectName(eng.projectName);
    setClientOrganization(eng.clientOrganization);
    setTestingOrganization(eng.testingOrganization);
    setEngagementType(eng.engagementType);
    setLeadTester(eng.leadTester);
    setClientRepresentative(eng.clientRepresentative);
    setStartDate(eng.startDate);
    setEndDate(eng.endDate);
    setStatus(eng.status);
    setDescription(eng.description);
    setProjectObjectives(eng.projectObjectives);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeSingleLine(projectName, 160);
    if (cleanName.length < 2) {
      setFormError(
        isBg
          ? 'Името на проекта трябва да съдържа поне 2 знака.'
          : 'Project Name must be at least 2 characters.'
      );
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setFormError(
        isBg
          ? 'Крайната дата не може да бъде по-ранна от началната.'
          : 'End Date cannot be earlier than Start Date.'
      );
      return;
    }

    setFormError(null);
    const payload = {
      projectName: cleanName,
      clientOrganization: sanitizeSingleLine(clientOrganization, 160),
      testingOrganization: sanitizeSingleLine(testingOrganization, 160),
      engagementType,
      leadTester: sanitizeSingleLine(leadTester, 120),
      clientRepresentative: sanitizeSingleLine(clientRepresentative, 120),
      startDate,
      endDate,
      status,
      description: sanitizeText(description, 4000),
      projectObjectives: sanitizeText(projectObjectives, 4000),
    };

    if (editingId) {
      updateEngagement(editingId, payload);
      setActiveEngagementId(editingId);
    } else {
      createEngagement(payload);
    }
    resetForm();
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-zinc-900 dark:text-[#F4F4F5]">
          {t.modules.engagementsTitle}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
          {t.modules.engagementsDesc}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {editingId ? t.modules.editEngTitle : t.modules.createEngTitle}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Локалните идентификатори на ангажименти се генерират автоматично. Промените се синхронизират директно с ROE и метаданните на доклада.'
              : 'Local engagement IDs are generated automatically. Changes sync directly with the engagement’s ROE and report metadata.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <p
                role="alert"
                className="rounded-lg border border-[#EF4444]/40 bg-[#B91C1C]/10 px-3 py-2 text-xs text-[#B91C1C] dark:text-red-200"
              >
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                id="eng-name"
                label={isBg ? 'Име на проекта' : 'Project Name'}
                required
              >
                <Input
                  id="eng-name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder={
                    isBg
                      ? 'напр. Оценка на API и уеб сигурност Q4'
                      : 'e.g. Q4 API & Web Security Assessment'
                  }
                  maxLength={160}
                />
              </FormField>

              <FormField
                id="eng-client"
                label={isBg ? 'Клиентска организация' : 'Client Organization'}
              >
                <Input
                  id="eng-client"
                  value={clientOrganization}
                  onChange={(e) => setClientOrganization(e.target.value)}
                  placeholder={
                    isBg ? 'напр. Нортстар Финанс АД' : 'e.g. Northstar Financial'
                  }
                  maxLength={160}
                />
              </FormField>

              <FormField
                id="eng-testing-org"
                label={isBg ? 'Тестваща организация' : 'Testing Organization'}
              >
                <Input
                  id="eng-testing-org"
                  value={testingOrganization}
                  onChange={(e) => setTestingOrganization(e.target.value)}
                  placeholder={isBg ? 'напр. Еджис Секюрити ЕООД' : 'e.g. Aegis Advisory'}
                  maxLength={160}
                />
              </FormField>

              <FormField
                id="eng-type"
                label={isBg ? 'Тип ангажимент' : 'Engagement Type'}
                required
              >
                <Select
                  id="eng-type"
                  value={engagementType}
                  onChange={(e) => setEngagementType(e.target.value as EngagementType)}
                >
                  {ENGAGEMENT_TYPES.map((et) => (
                    <option key={et} value={et}>
                      {trEngagementType(et, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="eng-status"
                label={isBg ? 'Статус на ангажимента' : 'Engagement Status'}
                required
              >
                <Select
                  id="eng-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EngagementStatus)}
                >
                  {ENGAGEMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {trEngagementStatus(s, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="eng-lead"
                label={isBg ? 'Водещ пентестер' : 'Lead Penetration Tester'}
              >
                <Input
                  id="eng-lead"
                  value={leadTester}
                  onChange={(e) => setLeadTester(e.target.value)}
                  placeholder={isBg ? 'напр. Иван Петров' : 'e.g. Jordan Mercer'}
                  maxLength={120}
                />
              </FormField>

              <FormField
                id="eng-rep"
                label={isBg ? 'Представител на клиента' : 'Client Representative'}
              >
                <Input
                  id="eng-rep"
                  value={clientRepresentative}
                  onChange={(e) => setClientRepresentative(e.target.value)}
                  placeholder={isBg ? 'напр. Елена Георгиева' : 'e.g. Elena Vance'}
                  maxLength={120}
                />
              </FormField>

              <FormField id="eng-start" label={isBg ? 'Начална дата' : 'Start Date'}>
                <Input
                  id="eng-start"
                  type="date"
                  className="font-mono tabular-nums"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </FormField>

              <FormField id="eng-end" label={isBg ? 'Крайна дата' : 'End Date'}>
                <Input
                  id="eng-end"
                  type="date"
                  className="font-mono tabular-nums"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField id="eng-desc" label={isBg ? 'Описание' : 'Description'}>
                <Textarea
                  id="eng-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isBg
                      ? 'Общ преглед на целевата среда и контекста на ангажимента...'
                      : 'Overview of target environment and engagement context...'
                  }
                  maxLength={4000}
                />
              </FormField>
              <FormField
                id="eng-obj"
                label={isBg ? 'Цели на проекта' : 'Project Objectives'}
              >
                <Textarea
                  id="eng-obj"
                  rows={2}
                  value={projectObjectives}
                  onChange={(e) => setProjectObjectives(e.target.value)}
                  placeholder={
                    isBg
                      ? 'Ключови цели за проверка на сигурността...'
                      : 'Key security validation goals...'
                  }
                  maxLength={4000}
                />
              </FormField>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  {isBg ? 'Отказ от редакция' : 'Cancel Edit'}
                </Button>
              )}
              <Button type="submit">
                <Plus className="h-4 w-4" />
                {editingId ? t.common.saveChanges : t.common.createEngagement}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {isBg
              ? `Ангажименти в сесията (${engagements.length})`
              : `Session Engagements (${engagements.length})`}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Превключвайте между ангажименти или отворете тяхната Правна оторизация, ROE, Обхват, Уязвимости или Доклади.'
              : 'Switch between engagements or open their Legal Authorization, ROE, Scope, Findings, or Reports.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {engagements.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-[#A1A1AA] py-6 text-center">
              {isBg
                ? 'Все още няма създадени ангажименти. Използвайте формата по-горе, за да създадете първия си ангажимент.'
                : 'No engagements created yet. Use the form above to initialize your first engagement.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-[#A1A1AA]">
                  <tr>
                    <th className="py-2.5 pr-3 font-medium">
                      {isBg ? 'Код' : 'Engagement ID'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Име на проекта' : 'Project Name'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Клиент' : 'Client'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Оторизация' : 'Authorization'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Жизнен цикъл' : 'Lifecycle'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Период' : 'Timeline'}
                    </th>
                    <th className="py-2.5 pl-3 font-medium text-right">
                      {isBg ? 'Действия' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {engagements.map((eng) => {
                    const isActive = eng.id === activeEngagementId;
                    const tbd = isBg ? 'Неопред.' : 'TBD';
                    const gov = getEngagementGovernance(eng);
                    const govValidation = validateEngagementGovernance(eng, lang);
                    return (
                      <tr key={eng.id} className="hover:bg-zinc-50 dark:hover:bg-[#1B1B1F]">
                        <td className="py-3 pr-3 font-mono text-[#7E22CE] dark:text-[#C084FC] whitespace-nowrap">
                          {eng.engagementCode}
                        </td>
                        <td className="py-3 px-3 font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                          {eng.projectName}
                          <span className="block text-[11px] font-normal text-zinc-500 dark:text-[#A1A1AA]">
                            {trEngagementType(eng.engagementType, lang)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300">
                          {displayLocalized(eng.clientOrganization, lang)}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap font-medium text-zinc-800 dark:text-zinc-200">
                          <span className="block">
                            {trGovLifecycle(gov.lifecycleState, lang)}
                          </span>
                          <span className="block text-[11px] font-normal text-zinc-500 dark:text-[#A1A1AA]">
                            {trEngagementAuthStatus(eng.authorizationStatus, lang)} ·{' '}
                            {govValidation.blockingErrors.length}{' '}
                            {isBg ? 'блокиращи' : 'blockers'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                          {trEngagementStatus(eng.status, lang)}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-zinc-500 dark:text-[#A1A1AA] whitespace-nowrap">
                          {eng.startDate || tbd} → {eng.endDate || tbd}
                        </td>
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant={isActive ? 'secondary' : 'outline'}
                              className="h-7 text-xs"
                              onClick={() => setActiveEngagementId(eng.id)}
                            >
                              {isActive && <Check className="h-3.5 w-3.5 text-emerald-500" />}
                              {isActive
                                ? isBg
                                  ? 'Активен'
                                  : 'Active'
                                : isBg
                                  ? 'Избери'
                                  : 'Select'}
                            </Button>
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
                              {isBg ? 'Управление' : 'Governance'}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => {
                                setActiveEngagementId(eng.id);
                                setActiveSection('legal-guidance');
                              }}
                            >
                              {isBg ? 'Оторизация' : 'Auth Gate'}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => {
                                setActiveEngagementId(eng.id);
                                setActiveSection('roe-generator');
                              }}
                            >
                              {isBg ? 'Отвори ROE' : 'Open ROE'}
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                              aria-label={
                                isBg
                                  ? `Редактирай ${eng.projectName}`
                                  : `Edit ${eng.projectName}`
                              }
                              onClick={() => loadForEdit(eng)}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-zinc-500 dark:text-zinc-400 hover:text-[#EF4444]"
                              aria-label={
                                isBg
                                  ? `Изтрий ${eng.projectName}`
                                  : `Delete ${eng.projectName}`
                              }
                              onClick={() => deleteEngagement(eng.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
    </div>
  );
}
