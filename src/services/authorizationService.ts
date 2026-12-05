import {
  AUTHORIZATION_CHECKLIST_ITEMS,
  type AuthorizationChecklistKey,
  type Engagement,
  type EngagementAuthorizationStatus,
  type LanguageCode,
} from '../types/platform';
import { getTranslations } from '../data/i18n';
import { doScopeIdentifiersConflict } from '../utils/networkValidators';

export interface AuthorizationRequirementCheck {
  id: string;
  label: string;
  met: boolean;
  detail: string;
  targetSection: 'engagements' | 'roe-generator' | 'scope-management' | 'legal-guidance';
}

export interface AuthorizationReadinessReport {
  isReadyToAuthorize: boolean;
  fieldChecks: AuthorizationRequirementCheck[];
  checklistChecks: Array<{
    key: AuthorizationChecklistKey;
    label: string;
    checked: boolean;
  }>;
  missingRequirements: string[];
  completedCount: number;
  totalCount: number;
}

export function evaluateAuthorizationReadiness(
  engagement: Engagement,
  language: LanguageCode = 'en'
): AuthorizationReadinessReport {
  const isBg = language === 'bg';
  const t = getTranslations(language);

  const clientOrg = engagement.clientOrganization.trim();
  const testingOrg = engagement.testingOrganization.trim();
  const clientRep = (
    engagement.clientRepresentative || engagement.roe.authorization.clientRepresentativeName
  ).trim();
  const leadTester = (
    engagement.leadTester || engagement.roe.authorization.penetrationTesterName
  ).trim();
  const authStatement = engagement.roe.authorization.clientAuthorizationStatement.trim();
  const hasPrepAuthority = engagement.roe.authorization.hasPreparationAuthority === true;

  const startDate = (engagement.startDate || engagement.roe.schedule.startDate).trim();
  const endDate = (engagement.endDate || engagement.roe.schedule.endDate).trim();
  const datesValid = Boolean(startDate && endDate && endDate >= startDate);

  const inScope = engagement.scopeAssets.filter((a) => a.classification === 'In Scope');
  const outOfScope = engagement.scopeAssets.filter((a) => a.classification === 'Out of Scope');
  const hasAuthorizedInScope = inScope.some((a) => a.authorizationStatus === 'Authorized');

  let hasScopeConflict = false;
  for (const inc of inScope) {
    for (const out of outOfScope) {
      if (doScopeIdentifiersConflict(inc.identifier, out.identifier)) {
        hasScopeConflict = true;
        break;
      }
    }
    if (hasScopeConflict) break;
  }

  const emergencyName = engagement.roe.emergency.emergencyContactName.trim();
  const emergencyChannel = (
    engagement.roe.emergency.emergencyContactPhone ||
    engagement.roe.emergency.emergencyContactEmail
  ).trim();

  const fieldChecks: AuthorizationRequirementCheck[] = [
    {
      id: 'auth-orgs',
      label: isBg
        ? 'Дефинирани клиентска и тестваща организация'
        : 'Client and Testing Organizations Defined',
      met: Boolean(clientOrg && testingOrg),
      detail:
        clientOrg && testingOrg
          ? `${clientOrg} / ${testingOrg}`
          : isBg
            ? 'Необходими са както клиентската, така и тестващата организация.'
            : 'Both client organization and testing organization are required.',
      targetSection: 'engagements',
    },
    {
      id: 'auth-leads',
      label: isBg
        ? 'Посочени упълномощен представител и водещ тестер'
        : 'Authorized Client Representative & Lead Tester Named',
      met: Boolean(clientRep && leadTester),
      detail:
        clientRep && leadTester
          ? isBg
            ? `Представител: ${clientRep} | Водещ тестер: ${leadTester}`
            : `Client Rep: ${clientRep} | Lead Tester: ${leadTester}`
          : isBg
            ? 'Необходими са имената на упълномощения представител на клиента и водещия тестер.'
            : 'Named client authorizing representative and lead tester are required.',
      targetSection: 'engagements',
    },
    {
      id: 'auth-statement',
      label: isBg
        ? 'Записана писмена декларация за клиентска оторизация'
        : 'Written Client Authorization Statement Recorded',
      met: authStatement.length >= 10 && hasPrepAuthority,
      detail:
        authStatement.length >= 10 && hasPrepAuthority
          ? isBg
            ? 'Предоставени са писмена декларация и потвърждение за подготовка.'
            : 'Written authorization statement and preparation confirmation provided.'
          : isBg
            ? 'Въведете писмена декларация за оторизация (10+ знака) и потвърдете отметката в ROE Оторизация.'
            : 'Provide a written authorization statement (10+ characters) and confirm authorization checkbox in ROE Authorization.',
      targetSection: 'roe-generator',
    },
    {
      id: 'auth-scope',
      label: isBg
        ? 'Дефинирани изрични активи „В обхвата“ без конфликти'
        : 'Explicit In-Scope Assets Defined Without Conflicts',
      met: inScope.length > 0 && hasAuthorizedInScope && !hasScopeConflict,
      detail:
        inScope.length === 0
          ? isBg
            ? 'Необходим е поне един актив „В обхвата“ преди оторизиране на тестването.'
            : 'At least one In-Scope asset is required before testing can be authorized.'
          : !hasAuthorizedInScope
            ? isBg
              ? 'Поне един актив „В обхвата“ трябва да има статус „Оторизиран“.'
              : 'At least one In-Scope asset must carry "Authorized" status.'
            : hasScopeConflict
              ? isBg
                ? 'Отстранете припокриванията между активи „В обхвата“ и „Извън обхвата“.'
                : 'Resolve overlapping In-Scope and Out-of-Scope asset conflicts.'
              : isBg
                ? `${inScope.length} актив(а) „В обхвата“ дефинирани чисто.`
                : `${inScope.length} In-Scope asset(s) defined cleanly.`,
      targetSection: 'scope-management',
    },
    {
      id: 'auth-dates',
      label: isBg
        ? 'Одобрени начална и крайна дата на ангажимента'
        : 'Approved Engagement Start and End Dates',
      met: datesValid,
      detail: datesValid
        ? isBg
          ? `${startDate} до ${endDate}`
          : `${startDate} to ${endDate}`
        : isBg
          ? 'Необходими са валидни начална и крайна дата (крайната да не предхожда началната).'
          : 'Valid start and end dates (with end date on or after start date) are required.',
      targetSection: 'roe-generator',
    },
    {
      id: 'auth-emergency',
      label: isBg
        ? 'Спешен контакт и канал за незабавно спиране'
        : 'Emergency Contact & Stop Escalation Channel',
      met: Boolean(emergencyName && emergencyChannel),
      detail:
        emergencyName && emergencyChannel
          ? `${emergencyName} (${emergencyChannel})`
          : isBg
            ? 'Необходими са име на спешен контакт и телефон/имейл в ROE Спешни процедури.'
            : 'Emergency contact name and phone/email are required in ROE Emergency Procedures.',
      targetSection: 'roe-generator',
    },
  ];

  const checklistChecks = AUTHORIZATION_CHECKLIST_ITEMS.map((item) => ({
    key: item.key,
    label: isBg ? t.legalGuidance.authChecklistBg[item.key] ?? item.label : item.label,
    checked: Boolean(engagement.authorizationChecklist?.[item.key]),
  }));

  const missingRequirements = [
    ...fieldChecks.filter((c) => !c.met).map((c) => `${c.label}: ${c.detail}`),
    ...checklistChecks
      .filter((c) => !c.checked)
      .map((c) =>
        isBg
          ? `Непопълнена точка от задължителния списък за оторизация: ${c.label}`
          : `Mandatory Authorization Checklist incomplete: ${c.label}`
      ),
  ];

  const totalCount = fieldChecks.length + checklistChecks.length;
  const completedCount =
    fieldChecks.filter((c) => c.met).length + checklistChecks.filter((c) => c.checked).length;

  return {
    isReadyToAuthorize: missingRequirements.length === 0,
    fieldChecks,
    checklistChecks,
    missingRequirements,
    completedCount,
    totalCount,
  };
}

export function canSetAuthorizationStatus(
  engagement: Engagement,
  nextStatus: EngagementAuthorizationStatus,
  language: LanguageCode = 'en'
): { allowed: boolean; missingRequirements: string[] } {
  if (nextStatus !== 'Authorized') {
    return { allowed: true, missingRequirements: [] };
  }
  const readiness = evaluateAuthorizationReadiness(engagement, language);
  return {
    allowed: readiness.isReadyToAuthorize,
    missingRequirements: readiness.missingRequirements,
  };
}
