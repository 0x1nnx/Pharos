import { format } from 'date-fns';
import { useOpenROE } from '../../context/OpenROEContext';
import {
  displayLocalized,
  notSpecifiedLabel,
  trAssetAuthStatus,
  trClassification,
  trDayOfWeek,
  trMethodology,
  trRoeAssetType,
  trRuleStatus,
  trTestingActivity,
} from '../../data/i18nEnums';
import type { ReadinessReport, ROEDocumentData, RuleStatus } from '../../types/roe';

interface DocumentPreviewProps {
  data: ROEDocumentData;
  readiness?: ReadinessReport;
}

function statusTextClass(status: RuleStatus): string {
  switch (status) {
    case 'Allowed':
      return 'text-emerald-700 bg-emerald-50 font-semibold';
    case 'Prohibited':
      return 'text-red-700 bg-red-50 font-semibold';
    case 'Requires Prior Written Approval':
      return 'text-amber-700 bg-amber-50 font-semibold';
  }
}

export function DocumentPreview({ data, readiness }: DocumentPreviewProps) {
  const { settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';

  const generatedTimestamp = format(new Date(), 'yyyy-MM-dd HH:mm:ss zzz');
  const rawClassification = data.projectInfo.documentClassification || 'Confidential';
  const classification = trClassification(rawClassification, lang);
  const version = displayLocalized(data.projectInfo.documentVersion, lang);
  const projectName = displayLocalized(data.projectInfo.projectName, lang);
  const toWord = isBg ? 'до' : 'to';

  return (
    <div
      aria-label={isBg ? 'Преглед на ROE документ' : 'ROE Document Preview'}
      className="rounded-xl border border-zinc-700 bg-white text-zinc-900 shadow-lg overflow-hidden"
    >
      {/* 1. Cover Header */}
      <div className="bg-[#140B24] text-white px-8 py-10 border-b-4 border-purple-600">
        <p className="text-xs font-mono tracking-wider text-purple-300 uppercase">
          {isBg ? 'Класификация' : 'Classification'}: {classification}
        </p>
        <h1 className="text-3xl font-bold tracking-tight mt-2">
          {isBg ? 'ПРАВИЛА ЗА АНГАЖИМЕНТ (ROE)' : 'RULES OF ENGAGEMENT'}
        </h1>
        <p className="text-sm text-zinc-300 mt-1">
          {isBg
            ? 'Управленски документ за оторизиран тест за проникване и оценка на сигурността'
            : 'Authorized Penetration Testing & Security Assessment Governance Document'}
        </p>
        <p className="text-base font-semibold text-zinc-100 mt-5 break-words">
          {isBg ? 'Ангажимент' : 'Engagement'}: {projectName}
        </p>
      </div>

      <div className="p-6 sm:p-10 space-y-8 text-sm leading-relaxed">
        {/* Table of Contents Overview */}
        <section className="rounded-lg border border-zinc-200 bg-zinc-50 p-5">
          <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wide mb-3">
            {isBg ? 'Преглед на разделите в документа' : 'Document Sections Overview'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-xs text-zinc-700">
            <span>{isBg ? '01. Титулна страница' : '01. Cover Page'}</span>
            <span>{isBg ? '08. Правила и ограничения' : '08. Rules and Restrictions'}</span>
            <span>{isBg ? '02. Информация за документа' : '02. Document Information'}</span>
            <span>{isBg ? '09. График на тестване' : '09. Testing Schedule'}</span>
            <span>{isBg ? '03. Резюме за ръководството' : '03. Executive Summary'}</span>
            <span>{isBg ? '10. Спешни процедури' : '10. Emergency Procedures'}</span>
            <span>{isBg ? '04. Цели на проекта' : '04. Project Objectives'}</span>
            <span>{isBg ? '11. Комуникационен план' : '11. Communication Plan'}</span>
            <span>{isBg ? '05. Обхват на ангажимента' : '05. Scope of Engagement'}</span>
            <span>{isBg ? '12. Изисквания за обработка на данни' : '12. Data Handling Requirements'}</span>
            <span>{isBg ? '06. Активи извън обхвата' : '06. Out of Scope Assets'}</span>
            <span>{isBg ? '13. Оторизация и одобрение' : '13. Authorization and Approval'}</span>
            <span>{isBg ? '07. Методология на тестване' : '07. Testing Methodology'}</span>
            <span>{isBg ? '14. Приложения' : '14. Appendices'}</span>
          </div>
        </section>

        {/* 2. Document Information */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '2. Информация за документа' : '2. Document Information'}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-zinc-300 text-xs">
              <tbody>
                {[
                  [isBg ? 'Име на проекта' : 'Project Name', projectName],
                  [
                    isBg ? 'Клиент / Организация' : 'Client / Organization',
                    displayLocalized(data.projectInfo.clientOrganization, lang),
                  ],
                  [
                    isBg ? 'Тестваща организация' : 'Testing Organization',
                    displayLocalized(data.projectInfo.testingOrganization, lang),
                  ],
                  [
                    isBg ? 'Водещ пентестер' : 'Lead Penetration Tester',
                    displayLocalized(data.projectInfo.leadTester, lang),
                  ],
                  [
                    isBg ? 'Представител на клиента' : 'Client Representative',
                    displayLocalized(data.projectInfo.clientRepresentative, lang),
                  ],
                  [
                    isBg ? 'Период на ангажимента' : 'Engagement Window',
                    `${displayLocalized(data.projectInfo.projectStartDate, lang)} ${toWord} ${displayLocalized(data.projectInfo.projectEndDate, lang)}`,
                  ],
                  [isBg ? 'Версия на документа' : 'Document Version', version],
                  [isBg ? 'Класификация на документа' : 'Document Classification', classification],
                  [isBg ? 'Времеви отпечатък на прегледа' : 'Preview Timestamp', generatedTimestamp],
                  [
                    isBg ? 'Описание на проекта' : 'Project Description',
                    displayLocalized(data.projectInfo.projectDescription, lang),
                  ],
                ].map(([label, val]) => (
                  <tr key={label} className="border-b border-zinc-300">
                    <th className="w-1/3 bg-zinc-100 text-left font-semibold text-zinc-800 px-3 py-2 border-r border-zinc-300">
                      {label}
                    </th>
                    <td className="px-3 py-2 text-zinc-800 whitespace-pre-wrap break-words">{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Executive Summary */}
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '3. Резюме за ръководството' : '3. Executive Summary'}
          </h2>
          <p className="text-zinc-800 whitespace-pre-wrap break-words">
            {displayLocalized(
              data.projectInfo.executiveSummary || data.projectInfo.projectDescription,
              lang
            )}
          </p>
        </section>

        {/* 4. Project Objectives */}
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '4. Цели на проекта' : '4. Project Objectives'}
          </h2>
          <p className="text-zinc-800 whitespace-pre-wrap break-words">
            {displayLocalized(data.methodology.projectObjectives, lang)}
          </p>
        </section>

        {/* 5. Scope of Engagement */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '5. Обхват на ангажимента' : '5. Scope of Engagement'}
          </h2>
          {data.scope.inScope.length === 0 ? (
            <p className="text-zinc-600 italic">
              {isBg
                ? 'Няма посочени активи в обхвата. Тестването НЕ трябва да започва без изрично одобрен целеви обхват.'
                : 'No in-scope assets have been specified. Testing must NOT commence without an explicitly approved target scope.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-zinc-300 text-xs">
                <thead>
                  <tr className="bg-zinc-900 text-white">
                    <th className="px-3 py-2 text-left">{isBg ? 'Тип актив' : 'Asset Type'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Идентификатор' : 'Identifier'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Оторизация' : 'Authorization'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Описание' : 'Description'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Бележки' : 'Notes'}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.scope.inScope.map((entry) => (
                    <tr key={entry.id} className="border-b border-zinc-300">
                      <td className="px-3 py-2 border-r border-zinc-300">
                        {trRoeAssetType(entry.assetType, lang)}
                      </td>
                      <td className="px-3 py-2 border-r border-zinc-300 font-mono break-all">
                        {entry.assetIdentifier}
                      </td>
                      <td className="px-3 py-2 border-r border-zinc-300 font-semibold">
                        {trAssetAuthStatus(entry.authorizationStatus, lang)}
                      </td>
                      <td className="px-3 py-2 border-r border-zinc-300 break-words">
                        {displayLocalized(entry.description, lang)}
                      </td>
                      <td className="px-3 py-2 break-words">{displayLocalized(entry.notes, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 6. Out of Scope Assets */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '6. Активи извън обхвата' : '6. Out of Scope Assets'}
          </h2>
          {data.scope.outOfScope.length === 0 ? (
            <p className="text-zinc-600 italic">
              {isBg
                ? 'Няма посочени изрични изключения извън обхвата. Всеки актив, който не е изрично изброен в Раздел 5, остава строго извън обхвата.'
                : 'No explicit out-of-scope exclusions specified. Any asset not explicitly listed in Section 5 remains strictly out of scope.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-zinc-300 text-xs">
                <thead>
                  <tr className="bg-red-900 text-white">
                    <th className="px-3 py-2 text-left">{isBg ? 'Тип актив' : 'Asset Type'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Изключен идентификатор' : 'Excluded Identifier'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Причина' : 'Reason'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Бележки' : 'Notes'}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.scope.outOfScope.map((entry) => (
                    <tr key={entry.id} className="border-b border-zinc-300">
                      <td className="px-3 py-2 border-r border-zinc-300">
                        {trRoeAssetType(entry.assetType, lang)}
                      </td>
                      <td className="px-3 py-2 border-r border-zinc-300 font-mono break-all">
                        {entry.assetIdentifier}
                      </td>
                      <td className="px-3 py-2 border-r border-zinc-300 break-words">
                        {displayLocalized(entry.reason, lang)}
                      </td>
                      <td className="px-3 py-2 break-words">{displayLocalized(entry.notes, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 7. Testing Methodology */}
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '7. Методология на тестване' : '7. Testing Methodology'}
          </h2>
          {data.methodology.selectedMethodologies.length === 0 ? (
            <p className="text-zinc-700">
              {isBg ? 'Избрани методологии' : 'Selected Methodologies'}: {notSpecifiedLabel(lang)}
            </p>
          ) : (
            <ul className="list-disc pl-5 space-y-1 text-zinc-800">
              {data.methodology.selectedMethodologies.map((m) => (
                <li key={m}>{trMethodology(m, lang)}</li>
              ))}
            </ul>
          )}
          <p className="text-xs font-semibold text-zinc-700 pt-2">
            {isBg ? 'Допълнителни детайли за методологията' : 'Custom Methodology Details'}
          </p>
          <p className="text-zinc-800 whitespace-pre-wrap break-words">
            {displayLocalized(data.methodology.customMethodologyDetails, lang)}
          </p>
        </section>

        {/* 8. Rules and Restrictions */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '8. Правила и ограничения' : '8. Rules and Restrictions'}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-zinc-300 text-xs">
              <thead>
                <tr className="bg-zinc-900 text-white">
                  <th className="px-3 py-2 text-left">{isBg ? 'Тестова дейност' : 'Testing Activity'}</th>
                  <th className="px-3 py-2 text-left">{isBg ? 'Статус на разрешение' : 'Authorization Status'}</th>
                  <th className="px-3 py-2 text-left">{isBg ? 'Описание' : 'Description'}</th>
                  <th className="px-3 py-2 text-left">{isBg ? 'Ограничения и защитни мерки' : 'Restrictions & Safeguards'}</th>
                </tr>
              </thead>
              <tbody>
                {data.rules.activities.map((rule) => (
                  <tr key={rule.activity} className="border-b border-zinc-300">
                    <td className="px-3 py-2 border-r border-zinc-300 font-semibold">
                      {trTestingActivity(rule.activity, lang)}
                    </td>
                    <td
                      className={`px-3 py-2 border-r border-zinc-300 ${statusTextClass(rule.status)}`}
                    >
                      {trRuleStatus(rule.status, lang)}
                    </td>
                    <td className="px-3 py-2 border-r border-zinc-300 break-words">
                      {displayLocalized(rule.description, lang)}
                    </td>
                    <td className="px-3 py-2 break-words">
                      {displayLocalized(rule.restrictions, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs font-semibold text-zinc-700 pt-1">
            {isBg ? 'Общи оперативни ограничения' : 'General Operational Restrictions'}
          </p>
          <p className="text-zinc-800 whitespace-pre-wrap break-words">
            {displayLocalized(data.rules.generalRestrictions, lang)}
          </p>
        </section>

        {/* 9. Testing Schedule */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '9. График на тестване' : '9. Testing Schedule'}
          </h2>
          <table className="w-full border-collapse border border-zinc-300 text-xs">
            <tbody>
              {[
                [
                  isBg ? 'Дати по график' : 'Schedule Dates',
                  `${displayLocalized(data.schedule.startDate, lang)} ${toWord} ${displayLocalized(data.schedule.endDate, lang)}`,
                ],
                [isBg ? 'Часова зона' : 'Time Zone', displayLocalized(data.schedule.timeZone, lang)],
                [
                  isBg ? 'Разрешени дни' : 'Permitted Days',
                  data.schedule.permittedDays.map((d) => trDayOfWeek(d, lang)).join(', ') ||
                    notSpecifiedLabel(lang),
                ],
                [isBg ? 'Разрешени часове' : 'Permitted Hours', displayLocalized(data.schedule.permittedHours, lang)],
                [
                  isBg ? 'Прозорци за поддръжка' : 'Maintenance Windows',
                  displayLocalized(data.schedule.maintenanceWindows, lang),
                ],
                [
                  isBg ? 'Планирани прекъсвания' : 'Scheduled Interruptions',
                  displayLocalized(data.schedule.scheduledInterruptions, lang),
                ],
              ].map(([label, val]) => (
                <tr key={label} className="border-b border-zinc-300">
                  <th className="w-1/3 bg-zinc-100 text-left font-semibold px-3 py-2 border-r border-zinc-300">
                    {label}
                  </th>
                  <td className="px-3 py-2 whitespace-pre-wrap break-words">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.schedule.testingWindows.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-zinc-700">
                {isBg ? 'Допълнителни тестови прозорци' : 'Additional Testing Windows'}
              </p>
              <ul className="list-disc pl-5 text-xs space-y-1">
                {data.schedule.testingWindows.map((w) => (
                  <li key={w.id}>
                    <strong>{w.label}</strong> ({w.startTime}–{w.endTime}) ·{' '}
                    {w.days.map((d) => trDayOfWeek(d, lang)).join(', ')}
                    {w.notes ? ` — ${w.notes}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.schedule.blackoutPeriods.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-red-700">
                {isBg ? 'Периоди на забрана (Blackout)' : 'Blackout Periods'}
              </p>
              <ul className="list-disc pl-5 text-xs space-y-1">
                {data.schedule.blackoutPeriods.map((b) => (
                  <li key={b.id}>
                    <strong>{b.title}</strong> ({b.startDate} {toWord} {b.endDate})
                    {b.reason ? ` — ${b.reason}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 10. Emergency Procedures */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '10. Спешни процедури' : '10. Emergency Procedures'}
          </h2>
          <table className="w-full border-collapse border border-zinc-300 text-xs">
            <tbody>
              {[
                [isBg ? 'Спешен контакт' : 'Emergency Contact', displayLocalized(data.emergency.emergencyContactName, lang)],
                [isBg ? 'Спешен имейл' : 'Emergency Email', displayLocalized(data.emergency.emergencyContactEmail, lang)],
                [isBg ? 'Спешен телефон' : 'Emergency Phone', displayLocalized(data.emergency.emergencyContactPhone, lang)],
                [isBg ? 'Резервен контакт' : 'Secondary Contact', displayLocalized(data.emergency.secondaryEmergencyContact, lang)],
                [isBg ? 'Условия за спешно спиране' : 'Emergency Stop Conditions', displayLocalized(data.emergency.emergencyStopConditions, lang)],
                [
                  isBg ? 'Процедура за ескалация на инцидент' : 'Incident Escalation Procedure',
                  displayLocalized(data.emergency.incidentEscalationProcedure, lang),
                ],
                [
                  isBg ? 'Процедура за прекратяване на теста' : 'Test Termination Procedure',
                  displayLocalized(data.emergency.testTerminationProcedure, lang),
                ],
                [
                  isBg ? 'Изисквания за комуникация' : 'Communication Requirements',
                  displayLocalized(data.emergency.communicationRequirements, lang),
                ],
                [isBg ? 'Процес на докладване' : 'Reporting Process', displayLocalized(data.emergency.reportingProcess, lang)],
              ].map(([label, val]) => (
                <tr key={label} className="border-b border-zinc-300">
                  <th className="w-1/3 bg-zinc-100 text-left font-semibold px-3 py-2 border-r border-zinc-300">
                    {label}
                  </th>
                  <td className="px-3 py-2 whitespace-pre-wrap break-words">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* 11. Communication Plan */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '11. Комуникационен план' : '11. Communication Plan'}
          </h2>
          <table className="w-full border-collapse border border-zinc-300 text-xs">
            <tbody>
              {[
                [isBg ? 'Основен канал' : 'Primary Channel', displayLocalized(data.communication.primaryChannel, lang)],
                [isBg ? 'Резервен канал' : 'Secondary Channel', displayLocalized(data.communication.secondaryChannel, lang)],
                [isBg ? 'Честота на докладване' : 'Reporting Frequency', displayLocalized(data.communication.reportingFrequency, lang)],
                [
                  isBg ? 'Изисквания за докладване на инциденти' : 'Incident Reporting Requirements',
                  displayLocalized(data.communication.incidentReportingRequirements, lang),
                ],
                [
                  isBg ? 'Изисквания за ескалация по критичност' : 'Severity Escalation Requirements',
                  displayLocalized(data.communication.severityEscalationRequirements, lang),
                ],
              ].map(([label, val]) => (
                <tr key={label} className="border-b border-zinc-300">
                  <th className="w-1/3 bg-zinc-100 text-left font-semibold px-3 py-2 border-r border-zinc-300">
                    {label}
                  </th>
                  <td className="px-3 py-2 whitespace-pre-wrap break-words">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.communication.representatives.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-zinc-300 text-xs mt-2">
                <thead>
                  <tr className="bg-zinc-900 text-white">
                    <th className="px-3 py-2 text-left">{isBg ? 'Име' : 'Name'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Роля' : 'Role'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Организация' : 'Organization'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Имейл' : 'Email'}</th>
                    <th className="px-3 py-2 text-left">{isBg ? 'Телефон' : 'Phone'}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.communication.representatives.map((rep) => (
                    <tr key={rep.id} className="border-b border-zinc-300">
                      <td className="px-3 py-2 border-r border-zinc-300">{rep.name}</td>
                      <td className="px-3 py-2 border-r border-zinc-300">{rep.role}</td>
                      <td className="px-3 py-2 border-r border-zinc-300">
                        {displayLocalized(rep.organization, lang)}
                      </td>
                      <td className="px-3 py-2 border-r border-zinc-300 font-mono">
                        {displayLocalized(rep.email, lang)}
                      </td>
                      <td className="px-3 py-2 font-mono">{displayLocalized(rep.phone, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 12. Data Handling Requirements */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '12. Изисквания за обработка на данни' : '12. Data Handling Requirements'}
          </h2>
          <table className="w-full border-collapse border border-zinc-300 text-xs">
            <tbody>
              {[
                [
                  isBg ? 'Приложено минимизиране на данни' : 'Data Minimization Enforced',
                  data.dataHandling.dataMinimizationEnabled
                    ? isBg
                      ? 'Да (Активирано)'
                      : 'Yes (Enabled)'
                    : isBg
                    ? 'Не (Деактивирано)'
                    : 'No (Disabled)',
                ],
                [
                  isBg ? 'Правила за работа с чувствителни данни' : 'Sensitive Data Handling Rules',
                  displayLocalized(data.dataHandling.sensitiveDataHandlingRules, lang),
                ],
                [
                  isBg ? 'Срок за съхранение на данни' : 'Data Retention Period',
                  displayLocalized(data.dataHandling.dataRetentionPeriod, lang),
                ],
                [
                  isBg ? 'Изисквания за съхранение на доказателства' : 'Evidence Storage Requirements',
                  displayLocalized(data.dataHandling.evidenceStorageRequirements, lang),
                ],
                [
                  isBg ? 'Изисквания за криптиране' : 'Encryption Requirements',
                  displayLocalized(data.dataHandling.encryptionRequirements, lang),
                ],
                [
                  isBg ? 'Процедура за унищожаване на данни' : 'Data Destruction Procedure',
                  displayLocalized(data.dataHandling.dataDestructionProcedure, lang),
                ],
                [
                  isBg ? 'Изисквания за поверителност' : 'Confidentiality Requirements',
                  displayLocalized(data.dataHandling.confidentialityRequirements, lang),
                ],
                [
                  isBg ? 'Ограничения за прехвърляне' : 'Transfer Restrictions',
                  displayLocalized(data.dataHandling.transferRestrictions, lang),
                ],
              ].map(([label, val]) => (
                <tr key={label} className="border-b border-zinc-300">
                  <th className="w-1/3 bg-zinc-100 text-left font-semibold px-3 py-2 border-r border-zinc-300">
                    {label}
                  </th>
                  <td className="px-3 py-2 whitespace-pre-wrap break-words">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* 13. Authorization and Approval */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '13. Оторизация и одобрение' : '13. Authorization and Approval'}
          </h2>
          <p className="text-zinc-800 whitespace-pre-wrap break-words">
            {displayLocalized(data.authorization.clientAuthorizationStatement, lang)}
          </p>
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
            <strong>{isBg ? 'Известие:' : 'Notice:'}</strong>{' '}
            {isBg
              ? 'Генерирането на този документ не представлява правна оторизация или правно обвързващо споразумение. Необходими са изрични писмени подписи от упълномощени представители преди започване на тестването.'
              : 'Generating this document does not constitute legal authorization or a legally binding agreement. Explicit written signatures from authorized representatives are required before testing commences.'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-zinc-300 p-4 space-y-2 text-xs">
              <p className="font-bold text-zinc-900">
                {isBg ? 'Подпис на представителя на клиента' : 'Client Representative Sign-Off'}
              </p>
              <p>
                {isBg ? 'Име:' : 'Name:'}{' '}
                {displayLocalized(
                  data.authorization.clientRepresentativeName || data.projectInfo.clientRepresentative,
                  lang
                )}
              </p>
              <p>
                {isBg ? 'Длъжност:' : 'Title:'}{' '}
                {displayLocalized(data.authorization.clientRepresentativeTitle, lang)}
              </p>
              <div className="pt-8 border-b border-zinc-400" />
              <p className="text-zinc-600">
                {displayLocalized(data.authorization.clientSignaturePlaceholder, lang)}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-300 p-4 space-y-2 text-xs">
              <p className="font-bold text-zinc-900">
                {isBg ? 'Подпис на водещия пентестер' : 'Lead Penetration Tester Sign-Off'}
              </p>
              <p>
                {isBg ? 'Име:' : 'Name:'}{' '}
                {displayLocalized(
                  data.authorization.penetrationTesterName || data.projectInfo.leadTester,
                  lang
                )}
              </p>
              <p>
                {isBg ? 'Длъжност:' : 'Title:'}{' '}
                {displayLocalized(data.authorization.penetrationTesterTitle, lang)}
              </p>
              <div className="pt-8 border-b border-zinc-400" />
              <p className="text-zinc-600">
                {displayLocalized(data.authorization.penetrationTesterSignaturePlaceholder, lang)}
              </p>
            </div>
          </div>
        </section>

        {/* 14. Appendices */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900 border-b border-purple-600 pb-1">
            {isBg ? '14. Приложения' : '14. Appendices'}
          </h2>
          <ul className="list-disc pl-5 text-xs text-zinc-700 space-y-1">
            <li>
              {isBg
                ? 'Тестването трябва да обхваща единствено изрично оторизираните активи в Раздел 5.'
                : 'Testing must strictly target explicitly authorized assets in Section 5.'}
            </li>
            <li>
              {isBg
                ? 'Активите извън обхвата в Раздел 6 никога не трябва да бъдат сканирани или достъпвани.'
                : 'Out-of-scope assets in Section 6 must never be scanned or accessed.'}
            </li>
            <li>
              {isBg
                ? 'Дейностите с високо въздействие изискват изрично писмено одобрение и определени предпазни мерки.'
                : 'High-impact activities require explicit written approval and defined safeguards.'}
            </li>
            <li>
              {isBg
                ? 'Тестването трябва да спре незабавно при настъпване на някое условие за спешно спиране.'
                : 'Testing must stop immediately when any emergency stop condition occurs.'}
            </li>
          </ul>
          {readiness && (readiness.errors.length > 0 || readiness.warnings.length > 0) && (
            <div className="rounded-lg border border-zinc-300 bg-zinc-50 p-3 text-xs">
              <p className="font-semibold text-zinc-900 mb-1">
                {isBg
                  ? `Отбелязани бележки за готовност (${readiness.errors.length} грешки, ${readiness.warnings.length} предупреждения)`
                  : `Readiness Findings Noted (${readiness.errors.length} errors, ${readiness.warnings.length} warnings)`}
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-zinc-700">
                {[...readiness.errors, ...readiness.warnings].map((f) => {
                  const sevLabel =
                    f.severity === 'error'
                      ? isBg
                        ? 'ГРЕШКА'
                        : 'ERROR'
                      : isBg
                      ? 'ПРЕДУПРЕЖДЕНИЕ'
                      : 'WARNING';
                  return (
                    <li key={f.id}>
                      <strong>[{sevLabel}]</strong> {f.title}: {f.message}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Classification Footer */}
      <div className="bg-zinc-100 border-t border-zinc-300 px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
        <span>
          {isBg ? 'Класификация' : 'Classification'}: {classification}
        </span>
        <span>
          {isBg ? 'Версия' : 'Version'} {version}
        </span>
      </div>
    </div>
  );
}
