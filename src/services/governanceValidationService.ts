import {
  getEffectiveScopeMatrixStatus,
  getEngagementGovernance,
} from '../data/defaultGovernance';
import type {
  ApprovalRecord,
  ApprovalWorkflowStatus,
  AuthorizationLifecycleState,
  GovernanceValidationIssue,
} from '../types/governance';
import type {
  Engagement,
  LanguageCode,
  VulnerabilityFinding,
} from '../types/platform';
import { sanitizeText } from '../utils/sanitization';

export const ALLOWED_LIFECYCLE_TRANSITIONS: Record<
  AuthorizationLifecycleState,
  AuthorizationLifecycleState[]
> = {
  Draft: ['Pending Approval', 'Revoked'],
  'Pending Approval': ['Draft', 'Approved', 'Revoked'],
  Approved: ['Active', 'Suspended', 'Expired', 'Revoked', 'Pending Approval'],
  Active: ['Suspended', 'Completed', 'Expired', 'Revoked'],
  Suspended: ['Active', 'Revoked', 'Expired', 'Pending Approval'],
  Completed: ['Pending Approval'],
  Expired: ['Pending Approval', 'Revoked'],
  Revoked: ['Pending Approval'],
};

export function isLifecycleTransitionAllowed(
  from: AuthorizationLifecycleState,
  to: AuthorizationLifecycleState
): boolean {
  if (from === to) return false;
  return ALLOWED_LIFECYCLE_TRANSITIONS[from]?.includes(to) ?? false;
}

export interface GovernanceValidationSummary {
  issues: GovernanceValidationIssue[];
  blockingErrors: GovernanceValidationIssue[];
  warnings: GovernanceValidationIssue[];
  informational: GovernanceValidationIssue[];
  isReadyForApproval: boolean;
  isReadyForActive: boolean;
  activeBlockers: string[];
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function addIssue(
  issues: GovernanceValidationIssue[],
  issue: GovernanceValidationIssue
): void {
  issues.push(issue);
}

export function validateEngagementGovernance(
  engagement: Engagement,
  language: LanguageCode = 'en',
  referenceDate = getTodayIso()
): GovernanceValidationSummary {
  const isBg = language === 'bg';
  const gov = getEngagementGovernance(engagement);
  const issues: GovernanceValidationIssue[] = [];

  const letterDoc = gov.documents.find((d) => d.docType === 'Authorization Letter');
  const scopeDoc = gov.documents.find((d) => d.docType === 'Scope Authorization');
  const roeDoc = gov.documents.find((d) => d.docType === 'Rules of Engagement');
  const thirdPartyDoc = gov.documents.find((d) => d.docType === 'Third-Party Authorization');
  const emergencyDoc = gov.documents.find((d) => d.docType === 'Emergency Contact Plan');

  // 1. Engagement lifecycle state checks (Expired / Revoked / Suspended)
  if (gov.lifecycleState === 'Revoked') {
    addIssue(issues, {
      id: 'gov-state-revoked',
      severity: 'Blocking Error',
      category: isBg ? 'Жизнен цикъл' : 'Lifecycle State',
      title: isBg ? 'Оторизацията е оттеглена' : 'Authorization Revoked',
      message: isBg
        ? 'Оторизацията за този ангажимент е оттеглена. Не може да се декларира активно тестване или оторизирано повторно тестване.'
        : 'Engagement authorization has been revoked. Active testing or authorized retesting cannot be represented until new authorization is approved.',
      remediation: isBg
        ? 'Потърсете ново писмено одобрение и върнете ангажимента към „Чака одобрение“.'
        : 'Obtain renewed written authorization and transition back to Pending Approval for re-review.',
      targetTab: 'emergency',
    });
  }

  if (gov.lifecycleState === 'Expired') {
    addIssue(issues, {
      id: 'gov-state-expired',
      severity: 'Blocking Error',
      category: isBg ? 'Жизнен цикъл' : 'Lifecycle State',
      title: isBg ? 'Оторизацията е изтекла' : 'Authorization Expired',
      message: isBg
        ? 'Срокът на валидност на оторизацията е изтекъл.'
        : 'Engagement authorization validity period has expired.',
      remediation: isBg
        ? 'Удължете датите чрез Заявка за промяна и одобрете нов срок.'
        : 'Extend validity dates through Change Management and obtain updated approval.',
      targetTab: 'approvals-changes',
    });
  }

  if (gov.lifecycleState === 'Suspended') {
    addIssue(issues, {
      id: 'gov-state-suspended',
      severity: 'Blocking Error',
      category: isBg ? 'Жизнен цикъл' : 'Lifecycle State',
      title: isBg ? 'Оторизацията е спряна' : 'Authorization Suspended',
      message: isBg
        ? 'Ангажиментът е в статус „Спрян“. Възобновяването изисква изрично одобрение за рестартиране и повторна проверка на всички условия.'
        : 'Engagement authorization is Suspended. Resuming Active state requires explicit restart approval and full condition revalidation.',
      remediation: isBg
        ? 'Използвайте панела за спешен контрол, за да документирате одобрение за възобновяване.'
        : 'Use the Emergency & Revocation panel to record explicit Restart Approval after resolving the suspension reason.',
      targetTab: 'emergency',
    });
  }

  // 2. Authorization Letter document & fields check
  if (!letterDoc) {
    addIssue(issues, {
      id: 'gov-letter-doc-missing',
      severity: 'Blocking Error',
      category: isBg ? 'Документи' : 'Documents',
      title: isBg ? 'Липсва запис за писмо за оторизация' : 'Missing Authorization Letter Record',
      message: isBg
        ? 'Няма регистриран документ тип „Писмо за оторизация“.'
        : 'No Authorization Letter record exists in Authorization Management.',
      remediation: isBg
        ? 'Добавете и попълнете документ „Писмо за оторизация“.'
        : 'Add and complete an Authorization Letter document record.',
      targetTab: 'documents',
    });
  } else {
    if (letterDoc.approvalStatus === 'Revoked') {
      addIssue(issues, {
        id: 'gov-letter-doc-revoked',
        severity: 'Blocking Error',
        category: isBg ? 'Документи' : 'Documents',
        title: isBg ? 'Писмото за оторизация е оттеглено' : 'Authorization Letter Revoked',
        message: isBg
          ? 'Писмото за оторизация е маркирано като оттеглено.'
          : 'The Authorization Letter record is marked as Revoked.',
        remediation: isBg
          ? 'Издайте и одобрете ново писмо за оторизация.'
          : 'Issue and approve a replacement Authorization Letter.',
        targetTab: 'documents',
      });
    } else if (
      letterDoc.approvalStatus === 'Expired' ||
      (letterDoc.expirationDate && letterDoc.expirationDate < referenceDate)
    ) {
      addIssue(issues, {
        id: 'gov-letter-doc-expired',
        severity: 'Blocking Error',
        category: isBg ? 'Документи' : 'Documents',
        title: isBg ? 'Писмото за оторизация е изтекло' : 'Authorization Letter Expired',
        message: isBg
          ? `Срокът на писмото за оторизация (${letterDoc.expirationDate || 'N/A'}) е изтекъл спрямо ${referenceDate}.`
          : `Authorization Letter expiration (${letterDoc.expirationDate || 'N/A'}) has passed relative to ${referenceDate}.`,
        remediation: isBg
          ? 'Актуализирайте срока на валидност чрез официално одобрение на промяна.'
          : 'Renew authorization dates via Change Management and re-approve the letter.',
        targetTab: 'documents',
      });
    } else if (
      letterDoc.approvalStatus !== 'Approved' &&
      letterDoc.approvalStatus !== 'Completed'
    ) {
      addIssue(issues, {
        id: 'gov-letter-doc-unapproved',
        severity: 'Blocking Error',
        category: isBg ? 'Документи' : 'Documents',
        title: isBg ? 'Писмото за оторизация не е одобрено' : 'Authorization Letter Not Approved',
        message: isBg
          ? `Текущият статус на писмото за оторизация е „${letterDoc.approvalStatus}“ вместо „Одобрено“.`
          : `Authorization Letter status is "${letterDoc.approvalStatus}" instead of Approved/Completed.`,
        remediation: isBg
          ? 'Прегледайте и отбележете писмото за оторизация като одобрено след получаване на подпис.'
          : 'Review and update the Authorization Letter status to Approved once signed documentation is confirmed.',
        targetTab: 'documents',
      });
    }
  }

  // Required Letter content checks
  const missingLetterFields: string[] = [];
  if (!sanitizeText(gov.letter.clientLegalEntity)) {
    missingLetterFields.push(isBg ? 'Юридическо лице на клиента' : 'Client Legal Entity');
  }
  if (!sanitizeText(gov.letter.authorizedRepresentative)) {
    missingLetterFields.push(isBg ? 'Упълномощен представител' : 'Authorized Representative');
  }
  if (!sanitizeText(gov.letter.testingOrganization)) {
    missingLetterFields.push(isBg ? 'Тестваща организация' : 'Testing Organization');
  }
  if (!sanitizeText(gov.letter.leadPenetrationTester)) {
    missingLetterFields.push(isBg ? 'Водещ пентестер' : 'Lead Penetration Tester');
  }
  if (!sanitizeText(gov.letter.authorizedPersonnel)) {
    missingLetterFields.push(isBg ? 'Упълномощен персонал' : 'Authorized Personnel');
  }
  if (!sanitizeText(gov.letter.authorizedActivities)) {
    missingLetterFields.push(isBg ? 'Оторизирани дейности' : 'Authorized Activities');
  }
  if (!sanitizeText(gov.letter.explicitScopeReference)) {
    missingLetterFields.push(isBg ? 'Изрична препратка към обхвата' : 'Explicit Scope Reference');
  }
  if (!gov.letter.startDate || !gov.letter.endDate) {
    missingLetterFields.push(isBg ? 'Начална и крайна дата' : 'Start & End Dates');
  }

  if (missingLetterFields.length > 0) {
    addIssue(issues, {
      id: 'gov-letter-fields-incomplete',
      severity: 'Blocking Error',
      category: isBg ? 'Писмо за оторизация' : 'Authorization Letter',
      title: isBg ? 'Непълни данни в писмото за оторизация' : 'Incomplete Authorization Letter Fields',
      message: isBg
        ? `Липсват задължителни полета в писмото: ${missingLetterFields.join(', ')}.`
        : `Missing required Authorization Letter fields: ${missingLetterFields.join(', ')}.`,
      remediation: isBg
        ? 'Попълнете всички задължителни полета в Генератора на писмо за оторизация.'
        : 'Complete all mandatory fields in the Authorization Letter Generator.',
      targetTab: 'letter',
    });
  }

  if (gov.letter.endDate && gov.letter.endDate < referenceDate) {
    addIssue(issues, {
      id: 'gov-letter-dates-expired',
      severity: 'Blocking Error',
      category: isBg ? 'Валидност на срока' : 'Validity Period',
      title: isBg ? 'Срокът на писмото за оторизация е изтекъл' : 'Authorization Letter Period Expired',
      message: isBg
        ? `Крайната дата на писмото (${gov.letter.endDate}) е в миналото спрямо ${referenceDate}.`
        : `Authorization Letter end date (${gov.letter.endDate}) has expired relative to ${referenceDate}.`,
      remediation: isBg
        ? 'Подайте заявка за промяна на датите на тестване и актуализирайте одобрението.'
        : 'Submit a Change Request to update testing dates and renew approvals.',
      targetTab: 'letter',
    });
  }

  if (gov.letter.startDate && gov.letter.endDate && gov.letter.endDate < gov.letter.startDate) {
    addIssue(issues, {
      id: 'gov-letter-date-order',
      severity: 'Blocking Error',
      category: isBg ? 'Валидност на срока' : 'Validity Period',
      title: isBg ? 'Невалиден период на писмото' : 'Invalid Authorization Letter Date Range',
      message: isBg
        ? 'Крайната дата на писмото е по-ранна от началната.'
        : 'Authorization Letter end date precedes start date.',
      remediation: isBg
        ? 'Коригирайте началната и крайната дата в писмото.'
        : 'Correct start and end dates in the Authorization Letter.',
      targetTab: 'letter',
    });
  }

  // 3. Required Authorization Documents completeness
  const pendingRequiredDocs = gov.documents.filter(
    (d) =>
      d.requirement === 'Required' &&
      d.approvalStatus !== 'Approved' &&
      d.approvalStatus !== 'Completed'
  );
  if (pendingRequiredDocs.length > 0) {
    addIssue(issues, {
      id: 'gov-required-docs-pending',
      severity: 'Blocking Error',
      category: isBg ? 'Документи' : 'Documents',
      title: isBg
        ? 'Задължителни документи за оторизация не са одобрени'
        : 'Required Authorization Documents Incomplete',
      message: isBg
        ? `Следните задължителни документи все още не са одобрени/завършени: ${pendingRequiredDocs
            .map((d) => `${d.docType} (${d.approvalStatus})`)
            .join(', ')}.`
        : `Required documentation not yet Approved/Completed: ${pendingRequiredDocs
            .map((d) => `${d.docType} (${d.approvalStatus})`)
            .join(', ')}.`,
      remediation: isBg
        ? 'Одобрете или завършете всички задължителни документи в Управление на оторизации.'
        : 'Complete and approve all Required records in Authorization Management.',
      targetTab: 'documents',
    });
  }

  // 4. Testing period vs. Authorization validity alignment
  const testStart = engagement.roe.schedule.startDate || engagement.startDate;
  const testEnd = engagement.roe.schedule.endDate || engagement.endDate;
  if (testStart && gov.letter.startDate && testStart < gov.letter.startDate) {
    addIssue(issues, {
      id: 'gov-period-starts-before-auth',
      severity: 'Blocking Error',
      category: isBg ? 'Съответствие на срокове' : 'Schedule Alignment',
      title: isBg
        ? 'Началото на тестването предхожда оторизацията'
        : 'Testing Starts Before Authorization Effective Date',
      message: isBg
        ? `Началната дата на тестване (${testStart}) е по-ранна от началната дата на писмото за оторизация (${gov.letter.startDate}).`
        : `Testing start date (${testStart}) precedes Authorization Letter start date (${gov.letter.startDate}).`,
      remediation: isBg
        ? 'Съгласувайте датите в графика на ROE с валидността на писмото за оторизация.'
        : 'Align ROE testing schedule start date within Authorization Letter validity.',
      targetTab: 'letter',
    });
  }
  if (testEnd && gov.letter.endDate && testEnd > gov.letter.endDate) {
    addIssue(issues, {
      id: 'gov-period-exceeds-auth',
      severity: 'Blocking Error',
      category: isBg ? 'Съответствие на срокове' : 'Schedule Alignment',
      title: isBg
        ? 'Графикът на тестване надхвърля срока на оторизация'
        : 'Testing Schedule Exceeds Authorization Validity',
      message: isBg
        ? `Крайната дата на тестване (${testEnd}) надвишава крайната дата в писмото за оторизация (${gov.letter.endDate}).`
        : `Testing end date (${testEnd}) exceeds Authorization Letter end date (${gov.letter.endDate}).`,
      remediation: isBg
        ? 'Съкратете графика на тестване или удължете срока на оторизация чрез заявка за промяна.'
        : 'Reduce testing end date or extend authorization validity via Change Management.',
      targetTab: 'letter',
    });
  }

  // 5. Scope Authorization Matrix & Scope Mismatches
  const inScopeAssets = engagement.scopeAssets.filter((a) => a.classification !== 'Out of Scope');
  const outScopeAssets = engagement.scopeAssets.filter((a) => a.classification === 'Out of Scope');

  if (inScopeAssets.length === 0) {
    addIssue(issues, {
      id: 'gov-no-in-scope-assets',
      severity: 'Blocking Error',
      category: isBg ? 'Матрица на обхвата' : 'Scope Matrix',
      title: isBg ? 'Няма документирани активи в обхвата' : 'No In-Scope Assets Defined',
      message: isBg
        ? 'Не е дефиниран нито един целеви актив в обхвата.'
        : 'No target assets are defined in scope for this engagement.',
      remediation: isBg
        ? 'Добавете активи в Управление на обхвата и потвърдете оторизацията им в Матрицата на обхвата.'
        : 'Add target assets in Scope Management and authorize them explicitly in the Scope Matrix.',
      targetTab: 'scope-matrix',
    });
  }

  for (const asset of inScopeAssets) {
    const mStatus = getEffectiveScopeMatrixStatus(asset);
    if (mStatus === 'Expired' || mStatus === 'Revoked' || mStatus === 'Not Authorized') {
      addIssue(issues, {
        id: `gov-asset-blocked-${asset.id}`,
        severity: 'Blocking Error',
        category: isBg ? 'Матрица на обхвата' : 'Scope Matrix',
        title: isBg
          ? `Актив ${asset.assetCode} е ${mStatus}`
          : `In-Scope Asset ${asset.assetCode} Marked ${mStatus}`,
        message: isBg
          ? `Активът „${asset.identifier}“ е в обхвата, но статусът му в матрицата е „${mStatus}“.`
          : `Asset "${asset.identifier}" is listed in scope but its matrix authorization status is "${mStatus}".`,
        remediation: isBg
          ? 'Премахнете актива от обхвата или подновете/потвърдете неговата оторизация.'
          : 'Remove the asset from active scope or renew explicit authorization with a document reference.',
        targetTab: 'scope-matrix',
      });
    } else if (mStatus === 'Pending') {
      addIssue(issues, {
        id: `gov-asset-pending-${asset.id}`,
        severity: 'Blocking Error',
        category: isBg ? 'Матрица на обхвата' : 'Scope Matrix',
        title: isBg
          ? `Актив ${asset.assetCode} чака изрично одобрение`
          : `Asset ${asset.assetCode} Pending Explicit Authorization`,
        message: isBg
          ? `Активът „${asset.identifier}“ няма изричен оторизиран статус в Матрицата на обхвата.`
          : `Asset "${asset.identifier}" is still Pending in the Scope Authorization Matrix and cannot be assumed authorized.`,
        remediation: isBg
          ? 'Посочете документ за оторизация и одобрете актива в Матрицата на обхвата.'
          : 'Attach an authorization document reference and set status to Authorized/Restricted in Scope Matrix.',
        targetTab: 'scope-matrix',
      });
    } else if (!sanitizeText(asset.authorizationDocRef)) {
      addIssue(issues, {
        id: `gov-asset-nodoc-${asset.id}`,
        severity: 'Blocking Error',
        category: isBg ? 'Матрица на обхвата' : 'Scope Matrix',
        title: isBg
          ? `Липсва препратка към документ за актив ${asset.assetCode}`
          : `Missing Authorization Document Reference for ${asset.assetCode}`,
        message: isBg
          ? `Активът „${asset.identifier}“ е маркиран като „${mStatus}“, но няма посочен референтен документ за оторизация.`
          : `Asset "${asset.identifier}" is marked ${mStatus} without an explicit Authorization Document Reference.`,
        remediation: isBg
          ? 'Въведете ID или име на документа за оторизация в Матрицата на обхвата.'
          : 'Enter the explicit Authorization Document Reference in the Scope Authorization Matrix.',
        targetTab: 'scope-matrix',
      });
    }

    if (asset.validityEnd && asset.validityEnd < referenceDate) {
      addIssue(issues, {
        id: `gov-asset-expired-date-${asset.id}`,
        severity: 'Blocking Error',
        category: isBg ? 'Матрица на обхвата' : 'Scope Matrix',
        title: isBg
          ? `Изтекъл срок на оторизация за ${asset.assetCode}`
          : `Scope Asset ${asset.assetCode} Validity Expired`,
        message: isBg
          ? `Валидността за актив „${asset.identifier}“ (${asset.validityEnd}) е изтекла.`
          : `Authorization validity for "${asset.identifier}" ended on ${asset.validityEnd}.`,
        remediation: isBg
          ? 'Актуализирайте срока на валидност или спрете тестването на този актив.'
          : 'Update validity end date with written approval or exclude the asset.',
        targetTab: 'scope-matrix',
      });
    }

    if (sanitizeText(asset.thirdPartyDependency) && !asset.thirdPartyApproved) {
      addIssue(issues, {
        id: `gov-asset-3p-missing-${asset.id}`,
        severity: 'Blocking Error',
        category: isBg ? 'Разрешения от трети страни' : 'Third-Party Permissions',
        title: isBg
          ? `Непотвърдено разрешение от трета страна за ${asset.assetCode}`
          : `Unapproved Third-Party Dependency on ${asset.assetCode}`,
        message: isBg
          ? `Активът „${asset.identifier}“ зависи от трета страна (${asset.thirdPartyDependency}), но разрешението от третата страна не е потвърдено.`
          : `Asset "${asset.identifier}" lists third-party dependency "${asset.thirdPartyDependency}" without confirmed third-party approval.`,
        remediation: isBg
          ? 'Осигурете и документирайте одобрение от третата страна в Матрицата на обхвата и Работния процес за одобрения.'
          : 'Obtain and document explicit third-party permission in Scope Matrix and Approvals.',
        targetTab: 'scope-matrix',
      });
    }
  }

  // Out-of-scope mismatch detection
  for (const outAsset of outScopeAssets) {
    const mStatus = getEffectiveScopeMatrixStatus(outAsset);
    if (mStatus === 'Authorized' || mStatus === 'Restricted') {
      addIssue(issues, {
        id: `gov-oos-mismatch-${outAsset.id}`,
        severity: 'Blocking Error',
        category: isBg ? 'Несъответствие на обхвата' : 'Scope Consistency',
        title: isBg
          ? `Конфликт извън обхвата за ${outAsset.assetCode}`
          : `Out-of-Scope Conflict on ${outAsset.assetCode}`,
        message: isBg
          ? `Активът „${outAsset.identifier}“ е класифициран „Извън обхвата“, но в матрицата е маркиран като „${mStatus}“.`
          : `Asset "${outAsset.identifier}" is classified Out of Scope yet marked "${mStatus}" in the Scope Matrix.`,
        remediation: isBg
          ? 'Променете статуса в матрицата на „Неоторизиран“ или актуализирайте класификацията след изрично одобрение.'
          : 'Set matrix status to Not Authorized or reclassify after explicit written approval.',
        targetTab: 'scope-matrix',
      });
    }
  }

  // 6. Third-party authority check integration
  const thirdPartyFlaggedInChecklist = gov.authorityVerification.some(
    (item) =>
      (item.questionKey === 'thirdPartyAssetsIncluded' ||
        item.questionKey === 'cloudProviderPermissions') &&
      item.checked
  );
  const thirdPartyFlaggedInAssets = engagement.scopeAssets.some(
    (a) => Boolean(sanitizeText(a.thirdPartyDependency))
  );
  const thirdPartyApprovalRecord = gov.approvals.find(
    (a) => a.category === 'Third-Party Approval'
  );
  if (
    (thirdPartyFlaggedInChecklist || thirdPartyFlaggedInAssets) &&
    thirdPartyApprovalRecord?.status !== 'Approved' &&
    thirdPartyDoc?.approvalStatus !== 'Approved' &&
    thirdPartyDoc?.approvalStatus !== 'Completed'
  ) {
    addIssue(issues, {
      id: 'gov-third-party-required',
      severity: 'Blocking Error',
      category: isBg ? 'Разрешения от трети страни' : 'Third-Party Permissions',
      title: isBg
        ? 'Изисква се одобрение от трета страна / облачен доставчик'
        : 'Third-Party / Provider Authorization Required',
      message: isBg
        ? 'Идентифицирани са зависимости от трети страни или облачни доставчици, но липсва одобрен документ/запис за одобрение от трета страна.'
        : 'Third-party or cloud dependencies are indicated, but neither Third-Party Authorization document nor Third-Party Approval workflow is Approved.',
      remediation: isBg
        ? 'Документирайте и одобрете „Разрешение от трета страна“ в Документите или Одобренията.'
        : 'Approve Third-Party Authorization documentation and record Third-Party Approval.',
      targetTab: 'approvals-changes',
    });
  }

  // 7. Approval workflow checks
  const rejectedOrWithdrawn = gov.approvals.filter(
    (a) => a.status === 'Rejected' || a.status === 'Withdrawn'
  );
  if (rejectedOrWithdrawn.length > 0) {
    addIssue(issues, {
      id: 'gov-approvals-rejected',
      severity: 'Blocking Error',
      category: isBg ? 'Одобрения' : 'Approvals',
      title: isBg ? 'Отхвърлени или оттеглени одобрения' : 'Rejected or Withdrawn Approvals',
      message: isBg
        ? `Има отхвърлени или оттеглени одобрения: ${rejectedOrWithdrawn
            .map((a) => `${a.category} (${a.status})`)
            .join(', ')}.`
        : `Approval blockers present: ${rejectedOrWithdrawn
            .map((a) => `${a.category} (${a.status})`)
            .join(', ')}.`,
      remediation: isBg
        ? 'Адресирайте забележките и подновете процеса на одобрение преди активиране.'
        : 'Address reviewer concerns and re-submit affected approval categories.',
      targetTab: 'approvals-changes',
    });
  }

  const clientApproval = gov.approvals.find((a) => a.category === 'Client Authorization');
  if (clientApproval?.status !== 'Approved') {
    addIssue(issues, {
      id: 'gov-client-approval-missing',
      severity: 'Blocking Error',
      category: isBg ? 'Одобрения' : 'Approvals',
      title: isBg ? 'Липсва клиентско одобрение' : 'Client Authorization Approval Pending',
      message: isBg
        ? 'Категорията „Клиентска оторизация“ все още не е маркирана като Одобрена.'
        : 'The "Client Authorization" approval category has not been marked Approved.',
      remediation: isBg
        ? 'Запишете одобрението от упълномощения представител на клиента.'
        : 'Record approval details from the authorized client signatory.',
      targetTab: 'approvals-changes',
    });
  }

  const finalApproval = gov.approvals.find((a) => a.category === 'Final Engagement Approval');
  if (finalApproval?.status !== 'Approved') {
    addIssue(issues, {
      id: 'gov-final-approval-missing',
      severity: 'Blocking Error',
      category: isBg ? 'Одобрения' : 'Approvals',
      title: isBg ? 'Липсва финално одобрение на ангажимента' : 'Final Engagement Approval Pending',
      message: isBg
        ? 'Финалното одобрение на ангажимента трябва да е „Одобрено“ преди преминаване в статус „Активен“.'
        : 'Final Engagement Approval must be Approved before transitioning to Active.',
      remediation: isBg
        ? 'Завършете всички проверки и запишете „Финално одобрение на ангажимента“.'
        : 'Complete prerequisite reviews and record Final Engagement Approval.',
      targetTab: 'approvals-changes',
    });
  }

  // 8. Emergency contacts check
  const hasEmergencyName = Boolean(sanitizeText(engagement.roe.emergency.emergencyContactName));
  const hasEmergencyChannel = Boolean(
    sanitizeText(engagement.roe.emergency.emergencyContactPhone) ||
      sanitizeText(engagement.roe.emergency.emergencyContactEmail)
  );
  if (!hasEmergencyName || !hasEmergencyChannel) {
    addIssue(issues, {
      id: 'gov-emergency-contacts-missing',
      severity: 'Blocking Error',
      category: isBg ? 'Спешни контакти' : 'Emergency Contacts',
      title: isBg ? 'Липсват спешни контакти в ROE' : 'Emergency Contacts Incomplete',
      message: isBg
        ? 'В ROE Стъпка 6 липсва име на спешен контакт и/или телефон/имейл за незабавно спиране.'
        : 'ROE Step 6 requires an emergency contact name and phone or email for rapid stop/escalation.',
      remediation: isBg
        ? 'Попълнете спешните контакти в ROE генератора (Стъпка 6).'
        : 'Populate emergency contact details in ROE Generator (Step 6).',
      targetTab: 'documents',
    });
  }

  // 9. ROE / Letter / Scope cross-document consistency warnings
  const roeClient = sanitizeText(engagement.roe.projectInfo.clientOrganization);
  const letterClient = sanitizeText(gov.letter.clientLegalEntity);
  if (roeClient && letterClient && roeClient.toLowerCase() !== letterClient.toLowerCase()) {
    addIssue(issues, {
      id: 'gov-mismatch-client-org',
      severity: 'Warning',
      category: isBg ? 'Съгласуваност' : 'Consistency',
      title: isBg
        ? 'Разминаване в името на клиента между ROE и Писмото'
        : 'Client Organization Mismatch (ROE vs. Authorization Letter)',
      message: isBg
        ? `ROE посочва „${roeClient}“, докато Писмото за оторизация посочва „${letterClient}“.`
        : `ROE specifies "${roeClient}" whereas Authorization Letter specifies "${letterClient}".`,
      remediation: isBg
        ? 'Уеднаквете официалното юридическо име на клиента в двата документа.'
        : 'Align the client legal entity name across ROE and Authorization Letter.',
      targetTab: 'letter',
    });
  }

  const roeTesterOrg = sanitizeText(engagement.roe.projectInfo.testingOrganization);
  const letterTesterOrg = sanitizeText(gov.letter.testingOrganization);
  if (roeTesterOrg && letterTesterOrg && roeTesterOrg.toLowerCase() !== letterTesterOrg.toLowerCase()) {
    addIssue(issues, {
      id: 'gov-mismatch-testing-org',
      severity: 'Warning',
      category: isBg ? 'Съгласуваност' : 'Consistency',
      title: isBg
        ? 'Разминаване в тестващата организация'
        : 'Testing Organization Mismatch (ROE vs. Authorization Letter)',
      message: isBg
        ? `ROE посочва „${roeTesterOrg}“, докато Писмото посочва „${letterTesterOrg}“.`
        : `ROE specifies "${roeTesterOrg}" whereas Authorization Letter specifies "${letterTesterOrg}".`,
      remediation: isBg
        ? 'Уеднаквете името на тестващата организация.'
        : 'Ensure Testing Organization matches across ROE and Authorization Letter.',
      targetTab: 'letter',
    });
  }

  // Check if ROE vs ScopeAuthorization vs EmergencyDoc look aligned
  if (scopeDoc && scopeDoc.approvalStatus === 'Approved' && inScopeAssets.length === 0) {
    addIssue(issues, {
      id: 'gov-scope-doc-vs-empty-assets',
      severity: 'Warning',
      category: isBg ? 'Съгласуваност' : 'Consistency',
      title: isBg
        ? 'Одобрение на обхвата без въведени активи'
        : 'Scope Authorization Approved Without Listed Assets',
      message: isBg
        ? 'Документът „Оторизация на обхвата“ е одобрен, но няма въведени целеви активи.'
        : 'Scope Authorization document is Approved, yet zero in-scope assets are recorded.',
      remediation: isBg
        ? 'Документирайте всички разрешени активи в Матрицата на обхвата.'
        : 'Record all authorized target identifiers in the Scope Authorization Matrix.',
      targetTab: 'scope-matrix',
    });
  }

  if (roeDoc && roeDoc.approvalStatus === 'Approved' && !engagement.roe.authorization.hasPreparationAuthority) {
    addIssue(issues, {
      id: 'gov-roe-doc-vs-prep-flag',
      severity: 'Warning',
      category: isBg ? 'Съгласуваност' : 'Consistency',
      title: isBg
        ? 'ROE документът е одобрен, но потвърждението в ROE Стъпка 9 е неактивно'
        : 'ROE Document Approved Without ROE Step 9 Preparation Confirmation',
      message: isBg
        ? 'Потвърждението за правомощия в ROE Стъпка 9 не е отметнато.'
        : 'ROE Step 9 preparation authority checkbox is not confirmed.',
      remediation: isBg
        ? 'Отворете ROE Стъпка 9 и потвърдете правомощията за изготвяне.'
        : 'Confirm ROE preparation authority in ROE Generator Step 9.',
      targetTab: 'documents',
    });
  }

  if (emergencyDoc && emergencyDoc.approvalStatus !== 'Approved' && emergencyDoc.approvalStatus !== 'Completed') {
    addIssue(issues, {
      id: 'gov-emergency-doc-info',
      severity: 'Informational',
      category: isBg ? 'Спешни процедури' : 'Emergency Planning',
      title: isBg
        ? 'Планът за спешни контакти все още не е завършен'
        : 'Emergency Contact Plan Awaiting Final Sign-Off',
      message: isBg
        ? 'Маркирайте „План за спешни контакти“ като одобрен след потвърждаване на телефоните за ескалация.'
        : 'Mark Emergency Contact Plan as Approved once escalation channels are verified.',
      remediation: isBg
        ? 'Проверете и одобрете записа в Документи за оторизация.'
        : 'Update Emergency Contact Plan status in Authorization Documents.',
      targetTab: 'documents',
    });
  }

  // 10. Authority verification assurance warnings
  const unverifiedCoreAuthority = gov.authorityVerification.filter(
    (item) =>
      (item.questionKey === 'targetAssetOwner' ||
        item.questionKey === 'approvingAuthority' ||
        item.questionKey === 'representativeAuthority') &&
      (item.assuranceLevel === 'Unverified information' || !item.checked)
  );
  if (unverifiedCoreAuthority.length > 0) {
    addIssue(issues, {
      id: 'gov-authority-unverified',
      severity: 'Warning',
      category: isBg ? 'Проверка на правомощия' : 'Authority Verification',
      title: isBg
        ? 'Собствеността и правомощията не са напълно документирани'
        : 'Ownership & Approving Authority Not Fully Documented',
      message: isBg
        ? `${unverifiedCoreAuthority.length} ключови въпроса за собственост и представителна власт все още са непотвърдени или с ниво „Непроверена информация“.`
        : `${unverifiedCoreAuthority.length} core ownership/authority verification item(s) remain unchecked or marked "Unverified information".`,
      remediation: isBg
        ? 'Попълнете раздела „Проверка на правомощия и собственост“ с препратки към документи.'
        : 'Complete the Authority & Ownership Verification checklist with supporting evidence references.',
      targetTab: 'authority',
    });
  }

  // 11. Pending Change Requests notice
  const pendingChanges = gov.changeRequests.filter((cr) => cr.status === 'Pending Approval');
  if (pendingChanges.length > 0) {
    addIssue(issues, {
      id: 'gov-pending-changes-info',
      severity: 'Informational',
      category: isBg ? 'Управление на промени' : 'Change Management',
      title: isBg
        ? `${pendingChanges.length} заявка(и) за промяна чакат одобрение`
        : `${pendingChanges.length} Pending Change Request(s)`,
      message: isBg
        ? 'Има отворени заявки за промяна на обхвата, датите или техниките, които все още не са одобрени.'
        : 'Open change requests exist and do not apply until explicitly approved.',
      remediation: isBg
        ? 'Прегледайте и одобрете или отхвърлете чакащите заявки за промяна.'
        : 'Review pending change requests in Approvals & Change Management.',
      targetTab: 'approvals-changes',
    });
  }

  const blockingErrors = issues.filter((i) => i.severity === 'Blocking Error');
  const warnings = issues.filter((i) => i.severity === 'Warning');
  const informational = issues.filter((i) => i.severity === 'Informational');

  // Ready for Approved allows Final Engagement Approval to still be pending if all other blockers are resolved,
  // whereas Ready for Active requires zero blocking errors including Final Engagement Approval.
  const blockersExcludingFinal = blockingErrors.filter(
    (b) => b.id !== 'gov-final-approval-missing'
  );

  return {
    issues,
    blockingErrors,
    warnings,
    informational,
    isReadyForApproval: blockersExcludingFinal.length === 0,
    isReadyForActive: blockingErrors.length === 0,
    activeBlockers: blockingErrors.map((b) => b.message),
  };
}

export interface TransitionCheckResult {
  allowed: boolean;
  reasons: string[];
}

export function validateStateTransition(
  engagement: Engagement,
  targetState: AuthorizationLifecycleState,
  options?: {
    reason?: string;
    restartApprovalConfirmed?: boolean;
    revalidatedConditions?: boolean;
    confirmedDestructive?: boolean;
  },
  language: LanguageCode = 'en',
  referenceDate = getTodayIso()
): TransitionCheckResult {
  const isBg = language === 'bg';
  const gov = getEngagementGovernance(engagement);
  const current = gov.lifecycleState;

  if (!isLifecycleTransitionAllowed(current, targetState)) {
    return {
      allowed: false,
      reasons: [
        isBg
          ? `Преходът от „${current}“ към „${targetState}“ не е разрешен от работния процес на състоянията.`
          : `Transition from "${current}" to "${targetState}" is not permitted by the authorization state machine.`,
      ],
    };
  }

  const validation = validateEngagementGovernance(engagement, language, referenceDate);

  if (targetState === 'Pending Approval') {
    const reasons: string[] = [];
    if (!sanitizeText(engagement.clientOrganization) && !sanitizeText(gov.letter.clientLegalEntity)) {
      reasons.push(
        isBg
          ? 'Посочете клиентска организация преди подаване за одобрение.'
          : 'Client organization or legal entity must be specified before submitting for approval.'
      );
    }
    if (!sanitizeText(engagement.testingOrganization) && !sanitizeText(gov.letter.testingOrganization)) {
      reasons.push(
        isBg
          ? 'Посочете тестваща организация преди подаване за одобрение.'
          : 'Testing organization must be specified before submitting for approval.'
      );
    }
    if (engagement.scopeAssets.length === 0) {
      reasons.push(
        isBg
          ? 'Дефинирайте поне един актив в обхвата преди подаване за одобрение.'
          : 'Define at least one scope asset before submitting for approval.'
      );
    }
    return { allowed: reasons.length === 0, reasons };
  }

  if (targetState === 'Approved') {
    const blockers = validation.blockingErrors
      .filter(
        (b) =>
          b.id !== 'gov-final-approval-missing' &&
          b.id !== 'gov-state-revoked' &&
          b.id !== 'gov-state-expired' &&
          b.id !== 'gov-state-suspended'
      )
      .map((b) => b.message);
    return { allowed: blockers.length === 0, reasons: blockers };
  }

  if (targetState === 'Active') {
    const reasons = validation.blockingErrors
      .filter((b) => !(current === 'Suspended' && b.id === 'gov-state-suspended'))
      .map((b) => b.message);

    if (current === 'Suspended') {
      if (!options?.restartApprovalConfirmed || !options?.revalidatedConditions) {
        reasons.push(
          isBg
            ? 'Възобновяването от статус „Спрян“ изисква изрично одобрение за рестарт и потвърдена повторна валидация на всички условия.'
            : 'Resuming from Suspended requires explicit restart approval and revalidation of all authorization conditions.'
        );
      }
      if (!sanitizeText(options?.reason)) {
        reasons.push(
          isBg
            ? 'Посочете причина / препратка към одобрението за възобновяване.'
            : 'Provide documented restart approval reason/reference.'
        );
      }
    }

    return { allowed: reasons.length === 0, reasons };
  }

  if (targetState === 'Suspended' || targetState === 'Revoked') {
    const reasons: string[] = [];
    if (!sanitizeText(options?.reason)) {
      reasons.push(
        isBg
          ? `Посочете документирана причина за преминаване към „${targetState}“.`
          : `A documented reason is required to transition to "${targetState}".`
      );
    }
    if (options?.confirmedDestructive === false) {
      reasons.push(
        isBg
          ? 'Необходимо е изрично потвърждение за това действие.'
          : 'Explicit confirmation is required for this transition.'
      );
    }
    return { allowed: reasons.length === 0, reasons };
  }

  return { allowed: true, reasons: [] };
}

export function validateApprovalTransition(
  currentRecord: ApprovalRecord,
  nextStatus: ApprovalWorkflowStatus,
  nextFields: Partial<ApprovalRecord>,
  language: LanguageCode = 'en'
): TransitionCheckResult {
  const isBg = language === 'bg';
  const merged: ApprovalRecord = { ...currentRecord, ...nextFields };

  // Reject/Withdrawn cannot skip straight to Approved without returning to Pending first
  if (
    (currentRecord.status === 'Rejected' || currentRecord.status === 'Withdrawn') &&
    nextStatus === 'Approved'
  ) {
    return {
      allowed: false,
      reasons: [
        isBg
          ? 'Отхвърлено или оттеглено одобрение трябва първо да бъде върнато в статус „Чакащо“, преди да бъде одобрено отново.'
          : 'A Rejected or Withdrawn approval record must be returned to "Pending" for re-review before it can become "Approved".',
      ],
    };
  }

  if (nextStatus === 'Approved') {
    const reasons: string[] = [];
    if (!sanitizeText(merged.approverName)) {
      reasons.push(isBg ? 'Името на одобряващия е задължително.' : 'Approver name is required.');
    }
    if (!sanitizeText(merged.role)) {
      reasons.push(isBg ? 'Ролята / длъжността е задължителна.' : 'Approver role is required.');
    }
    if (!sanitizeText(merged.documentReference)) {
      reasons.push(
        isBg
          ? 'Необходима е препратка към документ (напр. ID на писмо или SOW).'
          : 'A Document Reference is required when marking an approval Approved.'
      );
    }
    if (!merged.approvalDate) {
      reasons.push(isBg ? 'Датата на одобрение е задължителна.' : 'Approval date is required.');
    }
    return { allowed: reasons.length === 0, reasons };
  }

  return { allowed: true, reasons: [] };
}

export interface RetestingAuthCheck {
  authorized: boolean;
  reason?: string;
}

export function canRepresentRetestingAsAuthorized(
  engagement: Engagement,
  finding?: VulnerabilityFinding | null,
  language: LanguageCode = 'en',
  referenceDate = getTodayIso()
): RetestingAuthCheck {
  const isBg = language === 'bg';
  const gov = getEngagementGovernance(engagement);

  if (
    gov.lifecycleState === 'Expired' ||
    gov.lifecycleState === 'Revoked' ||
    gov.lifecycleState === 'Suspended'
  ) {
    return {
      authorized: false,
      reason: isBg
        ? `Повторното тестване не може да се представя като оторизирано, защото статусът на оторизация на ангажимента е „${gov.lifecycleState}“.`
        : `Retesting cannot be represented as authorized while engagement authorization state is "${gov.lifecycleState}".`,
    };
  }

  if (gov.lifecycleState === 'Draft' || gov.lifecycleState === 'Pending Approval') {
    return {
      authorized: false,
      reason: isBg
        ? `Ангажиментът все още е в статус „${gov.lifecycleState}“ и няма одобрена оторизация за повторно тестване.`
        : `Engagement authorization is "${gov.lifecycleState}" and is not yet Approved or Active for retesting.`,
    };
  }

  const letterDoc = gov.documents.find((d) => d.docType === 'Authorization Letter');
  if (
    letterDoc &&
    (letterDoc.approvalStatus === 'Expired' ||
      letterDoc.approvalStatus === 'Revoked' ||
      (letterDoc.expirationDate && letterDoc.expirationDate < referenceDate))
  ) {
    return {
      authorized: false,
      reason: isBg
        ? 'Писмото за оторизация е изтекло или оттеглено; повторното тестване не е оторизирано.'
        : 'The Authorization Letter is expired or revoked; retesting cannot be represented as authorized.',
    };
  }

  if (gov.letter.endDate && gov.letter.endDate < referenceDate) {
    return {
      authorized: false,
      reason: isBg
        ? `Срокът на писмото за оторизация (${gov.letter.endDate}) е изтекъл.`
        : `Authorization Letter validity ended on ${gov.letter.endDate}; retesting requires renewed authorization.`,
    };
  }

  if (finding && sanitizeText(finding.affectedAsset)) {
    const matchedAsset = engagement.scopeAssets.find(
      (a) => a.identifier.toLowerCase() === finding.affectedAsset.trim().toLowerCase()
    );
    if (matchedAsset) {
      const mStatus = getEffectiveScopeMatrixStatus(matchedAsset);
      if (
        matchedAsset.classification === 'Out of Scope' ||
        mStatus === 'Expired' ||
        mStatus === 'Revoked' ||
        mStatus === 'Not Authorized'
      ) {
        return {
          authorized: false,
          reason: isBg
            ? `Целевият актив „${matchedAsset.identifier}“ има статус „${mStatus}“ и не може да бъде тестван повторно като оторизиран.`
            : `Target asset "${matchedAsset.identifier}" has status "${mStatus}" and cannot be retested as authorized.`,
        };
      }
      if (matchedAsset.validityEnd && matchedAsset.validityEnd < referenceDate) {
        return {
          authorized: false,
          reason: isBg
            ? `Срокът за актив „${matchedAsset.identifier}“ е изтекъл на ${matchedAsset.validityEnd}.`
            : `Authorization validity for asset "${matchedAsset.identifier}" expired on ${matchedAsset.validityEnd}.`,
        };
      }
    }
  }

  return { authorized: true };
}
