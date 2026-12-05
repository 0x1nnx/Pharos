import type { LanguageCode } from '../types/platform';
import {
  HIGH_IMPACT_ACTIVITIES,
  type ReadinessReport,
  type ROEDocumentData,
  type ValidationFinding,
  type WizardStepId,
} from '../types/roe';
import { trTestingActivity } from '../data/i18nEnums';
import { doScopeIdentifiersConflict } from '../utils/networkValidators';
import { sanitizeText } from '../utils/sanitization';

const STEP_IDS: WizardStepId[] = [
  'project-info',
  'scope',
  'methodology',
  'rules',
  'schedule',
  'emergency',
  'communication',
  'data-handling',
  'authorization',
  'review',
];

export function evaluateROEReadiness(
  data: ROEDocumentData,
  language: LanguageCode = 'en'
): ReadinessReport {
  const isBg = language === 'bg';
  const errors: ValidationFinding[] = [];
  const warnings: ValidationFinding[] = [];

  const addError = (id: string, stepId: WizardStepId, title: string, message: string) => {
    errors.push({ id, stepId, severity: 'error', title, message });
  };

  const addWarning = (id: string, stepId: WizardStepId, title: string, message: string) => {
    warnings.push({ id, stepId, severity: 'warning', title, message });
  };

  // 1. Project Info checks
  if (!sanitizeText(data.projectInfo.projectName)) {
    addError(
      'missing-project-name',
      'project-info',
      isBg ? 'Липсва име на проекта' : 'Missing Project Name',
      isBg
        ? 'Въведете име на проекта преди финализиране на ROE.'
        : 'Enter a project name before finalizing the ROE.'
    );
  }
  if (!sanitizeText(data.projectInfo.clientOrganization)) {
    addError(
      'missing-client-org',
      'project-info',
      isBg ? 'Липсва организация на клиента' : 'Missing Client Organization',
      isBg
        ? 'Посочете клиентската или целевата организация.'
        : 'Specify the client or target organization.'
    );
  }
  if (!sanitizeText(data.projectInfo.testingOrganization)) {
    addError(
      'missing-testing-org',
      'project-info',
      isBg ? 'Липсва тестваща организация' : 'Missing Testing Organization',
      isBg
        ? 'Посочете организацията, извършваща оценката.'
        : 'Specify the organization conducting the assessment.'
    );
  }
  if (!sanitizeText(data.projectInfo.leadTester)) {
    addWarning(
      'missing-lead-tester',
      'project-info',
      isBg ? 'Не е посочен водещ тестер' : 'Lead Penetration Tester Unspecified',
      isBg
        ? 'Посочете поименен водещ пентестер за проследимост и отговорност.'
        : 'Identify a named lead penetration tester for accountability.'
    );
  }
  if (!data.projectInfo.projectStartDate || !data.projectInfo.projectEndDate) {
    addWarning(
      'missing-project-dates',
      'project-info',
      isBg ? 'Липсват дати на ангажимента' : 'Missing Project Engagement Dates',
      isBg
        ? 'Определете начална и крайна дата на проекта.'
        : 'Define both project start and end dates.'
    );
  } else if (data.projectInfo.projectEndDate < data.projectInfo.projectStartDate) {
    addError(
      'invalid-project-dates',
      'project-info',
      isBg ? 'Невалиден период на проекта' : 'Invalid Project Date Range',
      isBg
        ? 'Крайната дата на проекта не може да предхожда началната дата.'
        : 'Project end date cannot precede project start date.'
    );
  }

  // 2. Scope checks
  if (data.scope.inScope.length === 0) {
    addError(
      'empty-scope',
      'scope',
      isBg ? 'Празен разрешен обхват' : 'Empty Authorized Scope',
      isBg
        ? 'Добавете поне един актив в обхвата преди издаване на ROE.'
        : 'Add at least one in-scope asset before issuing an ROE.'
    );
  } else {
    const authorizedCount = data.scope.inScope.filter(
      (item) => item.authorizationStatus === 'Authorized'
    ).length;
    if (authorizedCount === 0) {
      addWarning(
        'no-explicit-authorized-assets',
        'scope',
        isBg ? 'Няма изрично оторизирани активи' : 'No Explicitly Authorized Assets',
        isBg
          ? 'Всички записи в обхвата са Условни или Чакат писмено одобрение. Потвърдете изричната оторизация преди тестване.'
          : 'All listed scope entries are Conditional or Pending Written Approval. Confirm explicit authorization before testing.'
      );
    }
  }

  if (data.scope.outOfScope.length === 0) {
    addWarning(
      'no-out-of-scope',
      'scope',
      isBg ? 'Списъкът „Извън обхвата“ е празен' : 'Out-of-Scope List Empty',
      isBg
        ? 'Изричното документиране на системи извън обхвата намалява неяснотите и защитава критичната инфраструктура.'
        : 'Explicitly documenting out-of-scope systems reduces ambiguity and protects critical infrastructure.'
    );
  }

  // Check duplicate in-scope identifiers
  const seenInScope = new Map<string, string>();
  for (const entry of data.scope.inScope) {
    const norm = entry.assetIdentifier.trim().toLowerCase();
    if (!norm) continue;
    if (seenInScope.has(norm)) {
      addWarning(
        `duplicate-scope-${entry.id}`,
        'scope',
        isBg ? 'Дублиран запис в обхвата' : 'Duplicate Scope Entry',
        isBg
          ? `Активът „${entry.assetIdentifier}“ фигурира неколкократно в разрешения обхват.`
          : `Asset "${entry.assetIdentifier}" appears multiple times in the authorized scope.`
      );
    } else {
      seenInScope.set(norm, entry.id);
    }
  }

  // Check In-Scope vs Out-of-Scope conflicts/overlaps
  for (const inItem of data.scope.inScope) {
    for (const outItem of data.scope.outOfScope) {
      if (doScopeIdentifiersConflict(inItem.assetIdentifier, outItem.assetIdentifier)) {
        addError(
          `scope-conflict-${inItem.id}-${outItem.id}`,
          'scope',
          isBg ? 'Конфликт между обхвата и изключенията' : 'Conflicting Scope & Exclusion Entry',
          isBg
            ? `Активът в обхвата „${inItem.assetIdentifier}“ се припокрива с изключения актив „${outItem.assetIdentifier}“. Отстранете това противоречие.`
            : `In-scope asset "${inItem.assetIdentifier}" overlaps or matches out-of-scope asset "${outItem.assetIdentifier}". Resolve this contradiction.`
        );
      }
    }
  }

  // 3. Methodology checks
  if (
    data.methodology.selectedMethodologies.length === 0 &&
    !sanitizeText(data.methodology.customMethodologyDetails)
  ) {
    addWarning(
      'missing-methodology',
      'methodology',
      isBg ? 'Не е избрана методология за тестване' : 'No Testing Methodology Selected',
      isBg
        ? 'Изберете поне една методология или опишете персонализирани детайли за методологията.'
        : 'Select at least one assessment methodology or describe custom methodology details.'
    );
  }

  // 4. Rules & Restrictions checks
  for (const rule of data.rules.activities) {
    if (rule.status === 'Allowed' && HIGH_IMPACT_ACTIVITIES.has(rule.activity)) {
      const restrictions = sanitizeText(rule.restrictions);
      const actLabel = trTestingActivity(rule.activity, language);
      if (restrictions.length < 10) {
        addWarning(
          `unrestricted-high-risk-${rule.activity}`,
          'rules',
          isBg
            ? `Високорисковата дейност „${actLabel}“ е разрешена без предпазни мерки`
            : `High-Impact Activity "${rule.activity}" Allowed Without Safeguards`,
          isBg
            ? `Задайте конкретни ограничения, лимити на честотата или защитни правила за „${actLabel}“.`
            : `Define concrete restrictions, rate limits, or safety guardrails for "${rule.activity}".`
        );
      }
      if (rule.activity === 'Denial of Service Testing' || rule.activity === 'Data Exfiltration') {
        addWarning(
          `critical-activity-allowed-${rule.activity}`,
          'rules',
          isBg
            ? `Активирана критично рискова дейност: ${actLabel}`
            : `Critical Risk Activity Enabled: ${rule.activity}`,
          isBg
            ? `Проверете дали съществува изрично писмено одобрение от ръководството преди активиране на „${actLabel}“.`
            : `Verify explicit executive sign-off exists before enabling ${rule.activity}.`
        );
      }
    }
  }

  // 5. Schedule checks
  if (!data.schedule.startDate || !data.schedule.endDate) {
    addWarning(
      'missing-schedule-dates',
      'schedule',
      isBg ? 'Липсват дати на тестовия прозорец' : 'Missing Testing Window Dates',
      isBg
        ? 'Посочете точни разрешени начална и крайна дата на тестването.'
        : 'Specify exact authorized testing start and end dates.'
    );
  } else if (data.schedule.endDate < data.schedule.startDate) {
    addError(
      'invalid-schedule-dates',
      'schedule',
      isBg ? 'Невалидни дати в графика на тестване' : 'Invalid Testing Schedule Dates',
      isBg
        ? 'Крайната дата на тестването не може да предхожда началната дата.'
        : 'Testing end date cannot precede testing start date.'
    );
  }

  if (
    data.projectInfo.projectStartDate &&
    data.schedule.startDate &&
    data.schedule.startDate < data.projectInfo.projectStartDate
  ) {
    addWarning(
      'schedule-before-project',
      'schedule',
      isBg
        ? 'Тестването започва преди началната дата на проекта'
        : 'Testing Starts Before Project Start Date',
      isBg
        ? 'Началната дата в графика предхожда общата начална дата на проекта.'
        : 'Testing schedule start date precedes the overall project start date.'
    );
  }

  if (
    data.projectInfo.projectEndDate &&
    data.schedule.endDate &&
    data.schedule.endDate > data.projectInfo.projectEndDate
  ) {
    addWarning(
      'schedule-after-project',
      'schedule',
      isBg
        ? 'Тестването продължава след крайната дата на проекта'
        : 'Testing Extends Beyond Project End Date',
      isBg
        ? 'Крайната дата в графика надхвърля общата крайна дата на проекта.'
        : 'Testing schedule end date extends past the overall project end date.'
    );
  }

  if (!sanitizeText(data.schedule.permittedHours) && data.schedule.testingWindows.length === 0) {
    addWarning(
      'missing-testing-hours',
      'schedule',
      isBg ? 'Не са зададени разрешени часове за тестване' : 'No Permitted Testing Hours Defined',
      isBg
        ? 'Посочете разрешени часове за тестване или добавете структурирани прозорци.'
        : 'Specify permitted testing hours or add structured testing windows.'
    );
  }
  if (data.schedule.permittedDays.length === 0 && data.schedule.testingWindows.length === 0) {
    addWarning(
      'missing-permitted-days',
      'schedule',
      isBg ? 'Не са избрани разрешени дни за тестване' : 'No Permitted Testing Days Selected',
      isBg
        ? 'Изберете разрешените дни от седмицата за тестови операции.'
        : 'Select authorized days of the week for testing operations.'
    );
  }

  // 6. Emergency Procedures checks
  if (!sanitizeText(data.emergency.emergencyContactName)) {
    addError(
      'missing-emergency-contact',
      'emergency',
      isBg ? 'Липсва спешен контакт' : 'Missing Emergency Contact',
      isBg
        ? 'Посочете име на основен спешен контакт.'
        : 'Provide a primary emergency contact name.'
    );
  }
  if (
    !sanitizeText(data.emergency.emergencyContactPhone) &&
    !sanitizeText(data.emergency.emergencyContactEmail)
  ) {
    addError(
      'missing-emergency-reachability',
      'emergency',
      isBg ? 'Липсва телефон или имейл за спешен контакт' : 'Missing Emergency Contact Phone or Email',
      isBg
        ? 'Посочете поне един директен телефон или имейл адрес за спешни искания за спиране.'
        : 'Provide at least one direct phone number or email address for urgent stop requests.'
    );
  }
  if (!sanitizeText(data.emergency.emergencyStopConditions)) {
    addWarning(
      'missing-stop-conditions',
      'emergency',
      isBg ? 'Не са посочени условия за спешно спиране' : 'Emergency Stop Conditions Unspecified',
      isBg
        ? 'Документирайте ясни критерии, изискващи незабавно прекратяване на тестването.'
        : 'Document clear criteria that require immediate suspension of all testing.'
    );
  }

  // 7. Communication Plan checks
  if (!sanitizeText(data.communication.primaryChannel)) {
    addWarning(
      'missing-primary-channel',
      'communication',
      isBg ? 'Липсва основен комуникационен канал' : 'Primary Communication Channel Missing',
      isBg
        ? 'Посочете основния одобрен канал за отчети за напредъка и находки.'
        : 'Specify the primary approved channel for status updates and findings.'
    );
  }
  if (data.communication.representatives.length === 0) {
    addWarning(
      'missing-representatives',
      'communication',
      isBg ? 'Няма посочени упълномощени представители' : 'No Authorized Representatives Listed',
      isBg
        ? 'Добавете представители на клиента и екипа за тестване, упълномощени да обменят находки.'
        : 'Add client and testing representatives authorized to exchange findings.'
    );
  }

  // 8. Data Handling checks
  if (!data.dataHandling.dataMinimizationEnabled) {
    addWarning(
      'data-minimization-disabled',
      'data-handling',
      isBg
        ? 'Защитата „Минимизиране на данните“ не е отметната'
        : 'Data Minimization Safeguard Unchecked',
      isBg
        ? 'Минимизирането на данните е силно препоръчително за предотвратяване на ненужно излагане на чувствителни данни.'
        : 'Data minimization is strongly recommended to prevent unnecessary exposure of sensitive data.'
    );
  }
  if (!sanitizeText(data.dataHandling.dataRetentionPeriod)) {
    addWarning(
      'missing-retention-period',
      'data-handling',
      isBg ? 'Не е посочен срок за съхранение на данните' : 'Data Retention Period Unspecified',
      isBg
        ? 'Определете колко време ще се съхраняват артефактите и докладите от оценката.'
        : 'Define how long assessment artifacts and reports will be retained.'
    );
  }

  // 9. Authorization checks
  if (!sanitizeText(data.authorization.clientRepresentativeName)) {
    addWarning(
      'missing-approval-rep',
      'authorization',
      isBg ? 'Липсва име на одобряващия от клиента' : 'Client Approver Name Missing',
      isBg
        ? 'Посочете представителя на клиента, отговорен за подписването на този ROE.'
        : 'Specify the client representative responsible for signing off on this ROE.'
    );
  }
  if (!data.authorization.hasPreparationAuthority) {
    addError(
      'missing-authority-confirmation',
      'authorization',
      isBg
        ? 'Необходимо е потвърждение на правомощията за подготовка'
        : 'Preparation Authority Confirmation Required',
      isBg
        ? 'Потвърдете правомощията за изготвяне на този ROE документ преди експортиране на финалните файлове.'
        : 'Confirm authorization to prepare this ROE document before exporting final deliverables.'
    );
  }

  const stepStatus = {} as ReadinessReport['stepStatus'];
  for (const stepId of STEP_IDS) {
    const stepErrors = errors.filter((e) => e.stepId === stepId).length;
    const stepWarnings = warnings.filter((w) => w.stepId === stepId).length;
    stepStatus[stepId] = {
      complete: isStepPopulated(data, stepId) && stepErrors === 0,
      errorCount: stepErrors,
      warningCount: stepWarnings,
    };
  }

  return {
    errors,
    warnings,
    stepStatus,
    isExportReady: errors.length === 0,
  };
}

function isStepPopulated(data: ROEDocumentData, stepId: WizardStepId): boolean {
  switch (stepId) {
    case 'project-info':
      return Boolean(
        sanitizeText(data.projectInfo.projectName) &&
          sanitizeText(data.projectInfo.clientOrganization) &&
          sanitizeText(data.projectInfo.testingOrganization)
      );
    case 'scope':
      return data.scope.inScope.length > 0;
    case 'methodology':
      return (
        data.methodology.selectedMethodologies.length > 0 ||
        Boolean(sanitizeText(data.methodology.customMethodologyDetails))
      );
    case 'rules':
      return data.rules.activities.length > 0;
    case 'schedule':
      return Boolean(data.schedule.startDate && data.schedule.endDate);
    case 'emergency':
      return Boolean(
        sanitizeText(data.emergency.emergencyContactName) &&
          (sanitizeText(data.emergency.emergencyContactPhone) || sanitizeText(data.emergency.emergencyContactEmail))
      );
    case 'communication':
      return Boolean(sanitizeText(data.communication.primaryChannel));
    case 'data-handling':
      return Boolean(sanitizeText(data.dataHandling.sensitiveDataHandlingRules));
    case 'authorization':
      return data.authorization.hasPreparationAuthority;
    case 'review':
      return data.authorization.hasPreparationAuthority;
    default:
      return false;
  }
}
