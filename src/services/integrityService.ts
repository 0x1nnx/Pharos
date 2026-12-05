import type {
  AppNavSection,
  Engagement,
  LanguageCode,
  ScopeAsset,
  VulnerabilityFinding,
} from '../types/platform';
import {
  getEffectiveScopeMatrixStatus,
  getEngagementGovernance,
} from '../data/defaultGovernance';
import {
  trEngagementAuthStatus,
  trEngagementStatus,
  trFindingSeverity,
  trFindingStatus,
  trRetestOutcome,
  trScopeClassification,
} from '../data/i18nEnums';
import { trGovLifecycle } from '../data/i18nGovernance';
import { doScopeIdentifiersConflict } from '../utils/networkValidators';
import { evaluateAuthorizationReadiness } from './authorizationService';
import { calculateCVSS4FromVector } from './cvss4';
import { validateEngagementGovernance } from './governanceValidationService';

export interface IntegrityFinding {
  id: string;
  severity: 'error' | 'warning';
  module: 'Scope' | 'Findings' | 'Retesting' | 'ROE';
  title: string;
  message: string;
}

export interface EngagementIntegrityReport {
  issues: IntegrityFinding[];
  scopeConflicts: Array<{ assetA: ScopeAsset; assetB: ScopeAsset }>;
  duplicateAssets: ScopeAsset[];
  outOfScopeFindings: VulnerabilityFinding[];
  unscopedFindings: VulnerabilityFinding[];
  unverifiedRemediatedFindings: VulnerabilityFinding[];
}

export type QualityIssueSeverity = 'Blocking Error' | 'Warning' | 'Informational';

export interface DocumentationQualityIssue {
  id: string;
  severity: QualityIssueSeverity;
  category:
    | 'Authorization'
    | 'Scope'
    | 'Findings'
    | 'CVSS & Scoring'
    | 'Evidence'
    | 'Retesting'
    | 'Dates & Status'
    | 'Report Claims';
  title: string;
  description: string;
  resolution: string;
  targetSection: AppNavSection;
}

export interface DocumentationQualityReport {
  issues: DocumentationQualityIssue[];
  blockingCount: number;
  warningCount: number;
  infoCount: number;
  isCleanForSignOff: boolean;
}

export function evaluateEngagementIntegrity(
  engagement: Engagement,
  language: LanguageCode = 'en'
): EngagementIntegrityReport {
  const isBg = language === 'bg';
  const issues: IntegrityFinding[] = [];
  const scopeConflicts: Array<{ assetA: ScopeAsset; assetB: ScopeAsset }> = [];
  const duplicateAssets: ScopeAsset[] = [];

  const inScope = engagement.scopeAssets.filter((a) => a.classification === 'In Scope');
  const outOfScope = engagement.scopeAssets.filter((a) => a.classification === 'Out of Scope');

  // 1. Detect duplicate identifiers within scopeAssets
  const seenIdentifiers = new Map<string, ScopeAsset>();
  for (const asset of engagement.scopeAssets) {
    const key = `${asset.classification}:${asset.identifier.trim().toLowerCase()}`;
    if (seenIdentifiers.has(key)) {
      duplicateAssets.push(asset);
      issues.push({
        id: `dup-asset-${asset.id}`,
        severity: 'warning',
        module: 'Scope',
        title: isBg ? 'Дублиран актив в обхвата' : 'Duplicate Scope Asset',
        message: isBg
          ? `Активът „${asset.identifier}“ (${trScopeClassification(asset.classification, language)}) присъства неколкократно в Управление на обхвата.`
          : `Asset "${asset.identifier}" (${asset.classification}) appears multiple times in Scope Management.`,
      });
    } else {
      seenIdentifiers.set(key, asset);
    }
  }

  // 2. Detect In Scope vs Out of Scope overlaps
  for (const inItem of inScope) {
    for (const outItem of outOfScope) {
      if (doScopeIdentifiersConflict(inItem.identifier, outItem.identifier)) {
        scopeConflicts.push({ assetA: inItem, assetB: outItem });
        issues.push({
          id: `scope-overlap-${inItem.id}-${outItem.id}`,
          severity: 'error',
          module: 'Scope',
          title: isBg ? 'Конфликтна класификация на обхвата' : 'Conflicting Scope Classification',
          message: isBg
            ? `Активът в обхвата „${inItem.identifier}“ се припокрива с изключения актив „${outItem.identifier}“.`
            : `In-scope asset "${inItem.identifier}" overlaps out-of-scope asset "${outItem.identifier}".`,
        });
      }
    }
  }

  // 3. Cross-check Findings against Scope Assets
  const outOfScopeFindings: VulnerabilityFinding[] = [];
  const unscopedFindings: VulnerabilityFinding[] = [];
  const unverifiedRemediatedFindings: VulnerabilityFinding[] = [];

  for (const finding of engagement.findings) {
    const assetRef = finding.affectedAsset.trim();
    if (!assetRef) {
      unscopedFindings.push(finding);
      issues.push({
        id: `finding-no-asset-${finding.id}`,
        severity: 'warning',
        module: 'Findings',
        title: isBg
          ? `${finding.findingId}: Липсва засегнат актив`
          : `${finding.findingId} Missing Affected Asset`,
        message: isBg
          ? `Уязвимостта „${finding.title}“ не посочва засегнат целеви актив.`
          : `Finding "${finding.title}" does not reference an affected target asset.`,
      });
    } else {
      const matchesOut = outOfScope.some((o) => doScopeIdentifiersConflict(assetRef, o.identifier));
      const matchesIn = inScope.some((i) => doScopeIdentifiersConflict(assetRef, i.identifier));
      if (matchesOut) {
        outOfScopeFindings.push(finding);
        issues.push({
          id: `finding-oos-${finding.id}`,
          severity: 'error',
          module: 'Findings',
          title: isBg
            ? `${finding.findingId}: Засяга актив извън обхвата`
            : `${finding.findingId} Targets Out-of-Scope Asset`,
          message: isBg
            ? `Находката „${finding.title}“ сочи към „${assetRef}“, който се припокрива с изключение „Извън обхвата“.`
            : `Finding "${finding.title}" references "${assetRef}", which overlaps an Out-of-Scope exclusion.`,
        });
      } else if (inScope.length > 0 && !matchesIn) {
        unscopedFindings.push(finding);
        issues.push({
          id: `finding-unscoped-${finding.id}`,
          severity: 'warning',
          module: 'Findings',
          title: isBg
            ? `${finding.findingId}: Активът не е в разрешения обхват`
            : `${finding.findingId} Asset Not in Authorized Scope`,
          message: isBg
            ? `Засегнатият актив „${assetRef}“ за „${finding.title}“ не фигурира като „В обхвата“ в Управление на обхвата.`
            : `Affected asset "${assetRef}" for "${finding.title}" is not listed in Scope Management as In Scope.`,
        });
      }
    }

    // 4. Retest verification rule: never claim a vulnerability is fixed without an explicit retest record
    if (finding.status === 'Remediated') {
      const hasSuccessfulRetest = engagement.retests.some(
        (r) => r.findingId === finding.id && r.outcome === 'Successfully Remediated'
      );
      if (!hasSuccessfulRetest) {
        unverifiedRemediatedFindings.push(finding);
        issues.push({
          id: `remediate-no-retest-${finding.id}`,
          severity: 'warning',
          module: 'Retesting',
          title: isBg
            ? `${finding.findingId}: Маркирана като Отстранена без запис за повторен тест`
            : `${finding.findingId} Marked Remediated Without Retest Record`,
          message: isBg
            ? `Находката „${finding.title}“ е отбелязана като Отстранена без изричен лог „Успешно отстранена“ в модула Повторно тестване.`
            : `Finding "${finding.title}" is marked Remediated without an explicit "Successfully Remediated" retest log in the Retesting module.`,
        });
      }
    }

    // 5. Unverified CVE check
    if (finding.cveId.trim() && !finding.cveVerified) {
      issues.push({
        id: `unverified-cve-${finding.id}`,
        severity: 'warning',
        module: 'Findings',
        title: isBg
          ? `${finding.findingId}: Непотвърден CVE номер`
          : `${finding.findingId} Unverified CVE Reference`,
        message: isBg
          ? `CVE „${finding.cveId}“ за „${finding.title}“ не е отбелязан като проверен спрямо версията на целевия продукт.`
          : `CVE "${finding.cveId}" on "${finding.title}" is not marked as verified against the target product/version.`,
      });
    }
  }

  return {
    issues,
    scopeConflicts,
    duplicateAssets,
    outOfScopeFindings,
    unscopedFindings,
    unverifiedRemediatedFindings,
  };
}

export function evaluateDocumentationQuality(
  engagement: Engagement,
  language: LanguageCode = 'en'
): DocumentationQualityReport {
  const isBg = language === 'bg';
  const issues: DocumentationQualityIssue[] = [];
  const integrity = evaluateEngagementIntegrity(engagement, language);
  const authReadiness = evaluateAuthorizationReadiness(engagement, language);

  // 1. Missing authorization information
  if (engagement.authorizationStatus !== 'Authorized' && engagement.authorizationStatus !== 'Completed') {
    const hasActiveWork =
      engagement.status === 'In Progress' ||
      engagement.status === 'Reporting' ||
      engagement.status === 'Completed' ||
      engagement.findings.length > 0;
    issues.push({
      id: 'qc-auth-status',
      severity: hasActiveWork ? 'Blocking Error' : 'Warning',
      category: 'Authorization',
      title: isBg
        ? `Статусът на оторизация е „${trEngagementAuthStatus(engagement.authorizationStatus, language)}“`
        : `Engagement Authorization Status is "${engagement.authorizationStatus}"`,
      description: hasActiveWork
        ? isBg
          ? 'Съществуват находки или активни статуси на жизнения цикъл, докато оторизацията не е отбелязана като Оторизиран.'
          : 'Findings or active testing lifecycle statuses exist while engagement authorization is not marked Authorized.'
        : isBg
          ? 'Ангажиментът все още не е със статус Оторизиран. Завършете правните предпоставки преди всякакво тестване.'
          : 'Engagement has not yet reached Authorized status. Complete legal prerequisites before conducting any testing.',
      resolution: isBg
        ? 'Отворете „Право и оторизация“, попълнете всички задължителни полета за ROE/Обхват/Спешни контакти и попълнете контролния списък.'
        : 'Open Legal & Authorization Guidance, verify all mandatory ROE/Scope/Emergency fields, and complete the Authorization Checklist.',
      targetSection: 'legal-guidance',
    });
  }

  if (!authReadiness.isReadyToAuthorize) {
    issues.push({
      id: 'qc-auth-prereqs',
      severity:
        engagement.authorizationStatus === 'Authorized' || engagement.findings.length > 0
          ? 'Blocking Error'
          : 'Warning',
      category: 'Authorization',
      title: isBg
        ? 'Непълни задължителни предпоставки за оторизация'
        : 'Incomplete Mandatory Authorization Prerequisites',
      description: isBg
        ? `Остават ${authReadiness.missingRequirements.length} непопълнени задължителни изисквания: ${authReadiness.missingRequirements[0]}`
        : `${authReadiness.missingRequirements.length} mandatory authorization item(s) remain incomplete: ${authReadiness.missingRequirements[0]}`,
      resolution: isBg
        ? 'Попълнете всички изисквани полета за клиентска оторизация, спешни контакти и потвърждения в списъка.'
        : 'Complete all required client authorization fields, emergency contact details, and checklist confirmations.',
      targetSection: 'legal-guidance',
    });
  }

  // 1b. Governance Framework checks (expired/revoked/suspended states, matrix/third-party blockers, pending changes)
  const gov = getEngagementGovernance(engagement);
  if (
    gov.lifecycleState === 'Expired' ||
    gov.lifecycleState === 'Revoked' ||
    gov.lifecycleState === 'Suspended'
  ) {
    issues.push({
      id: `qc-gov-state-${gov.lifecycleState.toLowerCase()}`,
      severity: 'Blocking Error',
      category: 'Authorization',
      title: isBg
        ? `Жизнен цикъл на управление на оторизации: ${trGovLifecycle(gov.lifecycleState, language)}`
        : `Authorization Governance State: ${gov.lifecycleState}`,
      description: isBg
        ? `Ангажиментът е със статус „${trGovLifecycle(gov.lifecycleState, language)}“ в Управление на оторизации.`
        : `Engagement governance lifecycle is "${gov.lifecycleState}", preventing active testing or authorized retesting representation.`,
      resolution: isBg
        ? 'Прегледайте Управление на оторизации и уредете спешно спиране/изтичане/оттегляне.'
        : 'Review Authorization Governance to resolve suspension, expiration, or revocation before proceeding.',
      targetSection: 'authorization-governance',
    });
  }

  const letterDoc = gov.documents.find((d) => d.docType === 'Authorization Letter');
  const isActivelyGoverned =
    gov.lifecycleState !== 'Draft' ||
    (letterDoc && letterDoc.approvalStatus !== 'Pending');

  const govSummary = validateEngagementGovernance(engagement, language);
  for (const govIssue of govSummary.blockingErrors) {
    const isMatrixOrThirdParty =
      govIssue.id.startsWith('gov-asset-blocked-') ||
      govIssue.id.startsWith('gov-asset-expired-date-') ||
      govIssue.id.startsWith('gov-asset-3p-missing-') ||
      govIssue.id.startsWith('gov-oos-mismatch-') ||
      govIssue.id === 'gov-third-party-required';

    const isExplicitDocOrExpiry =
      isActivelyGoverned &&
      (govIssue.id === 'gov-letter-doc-expired' ||
        govIssue.id === 'gov-letter-doc-revoked' ||
        govIssue.id === 'gov-letter-dates-expired');

    if (isMatrixOrThirdParty || isExplicitDocOrExpiry) {
      issues.push({
        id: `qc-${govIssue.id}`,
        severity: 'Blocking Error',
        category: 'Authorization',
        title: govIssue.title,
        description: govIssue.message,
        resolution: govIssue.remediation,
        targetSection: 'authorization-governance',
      });
    }
  }

  for (const asset of engagement.scopeAssets) {
    const mStatus = getEffectiveScopeMatrixStatus(asset);
    if (asset.classification === 'Out of Scope' && mStatus === 'Authorized') {
      issues.push({
        id: `qc-gov-oos-matrix-${asset.id}`,
        severity: 'Blocking Error',
        category: 'Scope',
        title: isBg
          ? `Противоречие в матрицата на обхвата: ${asset.assetCode}`
          : `Scope Matrix Contradiction on ${asset.assetCode}`,
        description: isBg
          ? `Активът „${asset.identifier}“ е маркиран Извън обхвата, но е Оторизиран в матрицата.`
          : `Asset "${asset.identifier}" is classified Out of Scope yet marked Authorized in the Scope Matrix.`,
        resolution: isBg
          ? 'Съгласувайте класификацията и матрицата на обхвата в Управление на оторизации.'
          : 'Reconcile Scope classification and Scope Matrix status in Authorization Governance.',
        targetSection: 'authorization-governance',
      });
    }
  }

  if (gov.changeRequests.some((cr) => cr.status === 'Pending Approval')) {
    issues.push({
      id: 'qc-gov-pending-changes',
      severity: 'Warning',
      category: 'Authorization',
      title: isBg
        ? 'Неприключени заявки за промяна на оторизацията'
        : 'Pending Authorization Change Requests',
      description: isBg
        ? 'Има заявки за промяна със статус „Чака одобрение“ в Управление на оторизации.'
        : 'One or more scope/schedule/methodology change requests remain Pending Approval.',
      resolution: isBg
        ? 'Одобрете или отхвърлете чакащите заявки за промяна в Управление на оторизации.'
        : 'Approve or reject pending change requests in Authorization Governance.',
      targetSection: 'authorization-governance',
    });
  }

  // 2. Missing scope definitions
  const inScopeAssets = engagement.scopeAssets.filter((a) => a.classification === 'In Scope');
  const outOfScopeAssets = engagement.scopeAssets.filter((a) => a.classification === 'Out of Scope');

  if (inScopeAssets.length === 0) {
    issues.push({
      id: 'qc-missing-in-scope',
      severity: 'Blocking Error',
      category: 'Scope',
      title: isBg ? 'Няма дефинирани активи „В обхвата“' : 'No In-Scope Assets Defined',
      description: isBg
        ? 'Трябва да бъде документиран поне един изрично оторизиран целеви актив „В обхвата“.'
        : 'At least one explicitly authorized In-Scope target asset must be documented.',
      resolution: isBg
        ? 'Добавете разрешени IP диапазони, домейни или приложения в Управление на обхвата.'
        : 'Add authorized target IP ranges, domains, or applications in Scope Management.',
      targetSection: 'scope-management',
    });
  }

  if (outOfScopeAssets.length === 0) {
    issues.push({
      id: 'qc-no-out-of-scope',
      severity: 'Informational',
      category: 'Scope',
      title: isBg ? 'Няма описани изключения „Извън обхвата“' : 'No Out-of-Scope Exclusions Listed',
      description: isBg
        ? 'Изричното посочване на изключени мрежи, външни SaaS доставчици или продукционни бази изяснява границите на оценката.'
        : 'Explicitly listing excluded networks, third-party SaaS providers, or production databases clarifies assessment boundaries.',
      resolution: isBg
        ? 'Прегледайте Управление на обхвата, за да документирате изключените активи и външните системи.'
        : 'Review Scope Management to document any excluded assets or third-party systems.',
      targetSection: 'scope-management',
    });
  }

  // 3. Conflicting scope definitions & duplicates
  for (const conflict of integrity.scopeConflicts) {
    issues.push({
      id: `qc-scope-conflict-${conflict.assetA.id}-${conflict.assetB.id}`,
      severity: 'Blocking Error',
      category: 'Scope',
      title: isBg ? 'Конфликтна класификация на обхвата' : 'Conflicting Scope Classification',
      description: isBg
        ? `Активът в обхвата „${conflict.assetA.identifier}“ се припокрива с изключението „${conflict.assetB.identifier}“.`
        : `In-scope asset "${conflict.assetA.identifier}" overlaps out-of-scope exclusion "${conflict.assetB.identifier}".`,
      resolution: isBg
        ? 'Премахнете припокриващата се цел или прецизирайте дефинициите на подмрежи/хостове в Управление на обхвата.'
        : 'Remove the overlapping target or refine subnet/host definitions in Scope Management.',
      targetSection: 'scope-management',
    });
  }

  for (const dup of integrity.duplicateAssets) {
    issues.push({
      id: `qc-dup-asset-${dup.id}`,
      severity: 'Warning',
      category: 'Scope',
      title: isBg
        ? `Дублиран актив в обхвата (${dup.identifier})`
        : `Duplicate Scope Asset (${dup.identifier})`,
      description: isBg
        ? `Активът „${dup.identifier}“ се появява многократно в категория „${trScopeClassification(dup.classification, language)}“.`
        : `Asset "${dup.identifier}" appears multiple times under "${dup.classification}".`,
      resolution: isBg
        ? 'Обединете дублиращите се записи в Управление на обхвата.'
        : 'Consolidate duplicate entries in Scope Management.',
      targetSection: 'scope-management',
    });
  }

  // 4. Findings referencing out-of-scope or unscoped assets
  for (const f of integrity.outOfScopeFindings) {
    issues.push({
      id: `qc-finding-oos-${f.id}`,
      severity: 'Blocking Error',
      category: 'Findings',
      title: isBg
        ? `${f.findingId}: Посочва актив извън обхвата`
        : `${f.findingId} References Out-of-Scope Asset`,
      description: isBg
        ? `Находката „${f.title}“ засяга „${f.affectedAsset}“, който се припокрива с актив „Извън обхвата“.`
        : `Finding "${f.title}" targets "${f.affectedAsset}", which overlaps an Out-of-Scope asset.`,
      resolution: isBg
        ? 'Проверете дали активът действително е бил разрешен или отстранете/ескалирайте инцидента по подходящ начин.'
        : 'Verify whether this asset was actually authorized or remove/escalate out-of-scope testing incidents appropriately.',
      targetSection: 'vulnerabilities',
    });
  }

  for (const f of integrity.unscopedFindings) {
    issues.push({
      id: `qc-finding-unscoped-${f.id}`,
      severity: 'Warning',
      category: 'Findings',
      title: isBg
        ? `${f.findingId}: Активът не съвпада с инвентара в обхвата`
        : `${f.findingId} Asset Not Matched to In-Scope Inventory`,
      description: isBg
        ? `Засегнатият актив „${f.affectedAsset || '(празно)'}“ на находка „${f.title}“ не съвпада със запис „В обхвата“.`
        : `Finding "${f.title}" affected asset "${f.affectedAsset || '(blank)'}" does not match an In-Scope entry.`,
      resolution: isBg
        ? 'Свържете уязвимостта с разрешен актив „В обхвата“ в Управление на уязвимости.'
        : 'Link the finding to an authorized In-Scope asset identifier in Vulnerability Management.',
      targetSection: 'vulnerabilities',
    });
  }

  // 5, 6, 7, 8. Per-finding quality checks
  const seenFindingIds = new Map<string, VulnerabilityFinding>();
  const evidenceById = new Set(engagement.evidence.map((e) => e.id));

  for (const f of engagement.findings) {
    const fidNormalized = f.findingId.trim().toUpperCase();
    // 7. Inconsistent finding IDs
    if (!/^FND-\d{3,}$/.test(fidNormalized)) {
      issues.push({
        id: `qc-fid-format-${f.id}`,
        severity: 'Warning',
        category: 'Findings',
        title: isBg
          ? `Нестандартен код на находка „${f.findingId}“`
          : `Non-Standard Finding ID "${f.findingId}"`,
        description: isBg
          ? `Находката „${f.title}“ използва идентификатор „${f.findingId}“ вместо последователен формат „FND-001“.`
          : `Finding "${f.title}" uses identifier "${f.findingId}" instead of sequential "FND-001" format.`,
        resolution: isBg
          ? 'Стандартизирайте кодовете на уязвимостите до FND-### за последователно проследяване.'
          : 'Standardize finding identifiers to FND-### for consistent cross-referencing.',
        targetSection: 'vulnerabilities',
      });
    } else if (seenFindingIds.has(fidNormalized)) {
      issues.push({
        id: `qc-fid-dup-${f.id}`,
        severity: 'Blocking Error',
        category: 'Findings',
        title: isBg
          ? `Дублиран код на находка „${f.findingId}“`
          : `Duplicate Finding ID "${f.findingId}"`,
        description: isBg
          ? `Няколко находки споделят идентификатор „${f.findingId}“.`
          : `Multiple findings share identifier "${f.findingId}".`,
        resolution: isBg
          ? 'Осигурете уникален последователен код на всяка уязвимост.'
          : 'Ensure every finding has a unique sequential Finding ID.',
        targetSection: 'vulnerabilities',
      });
    } else {
      seenFindingIds.set(fidNormalized, f);
    }

    // 5. Missing descriptions or root cause
    if (!f.description.trim() || !f.technicalDetails.trim()) {
      issues.push({
        id: `qc-missing-desc-${f.id}`,
        severity: 'Blocking Error',
        category: 'Findings',
        title: isBg
          ? `${f.findingId}: Липсва техническо описание`
          : `${f.findingId} Missing Technical Description`,
        description: isBg
          ? `Находката „${f.title}“ няма пълно описание на уязвимостта или технически детайли.`
          : `Finding "${f.title}" lacks a complete vulnerability description or technical details.`,
        resolution: isBg
          ? 'Добавете ясно описание на уязвимостта и техническия механизъм в Управление на уязвимости.'
          : 'Add clear vulnerability description and technical mechanism in Vulnerability Management.',
        targetSection: 'vulnerabilities',
      });
    }

    if (!f.rootCause || !f.rootCause.trim()) {
      issues.push({
        id: `qc-missing-rootcause-${f.id}`,
        severity: 'Warning',
        category: 'Findings',
        title: isBg
          ? `${f.findingId}: Липсва анализ на първопричината`
          : `${f.findingId} Missing Root Cause Analysis`,
        description: isBg
          ? `Находката „${f.title}“ не документира основната инженерна първопричина.`
          : `Finding "${f.title}" does not document the underlying engineering root cause.`,
        resolution: isBg
          ? 'Документирайте защо съществува слабостта, за да може екипът да отстрани системната причина, а не само симптома.'
          : 'Document why the weakness exists so engineering teams fix the systemic cause, not just the symptom.',
        targetSection: 'vulnerabilities',
      });
    }

    // 6. Invalid CVSS vectors or severity mismatches
    if (f.cvssVersion === '4.0') {
      const cvss = calculateCVSS4FromVector(f.cvssVector);
      if (!cvss.valid) {
        issues.push({
          id: `qc-invalid-cvss-${f.id}`,
          severity: 'Blocking Error',
          category: 'CVSS & Scoring',
          title: isBg
            ? `${f.findingId}: Невалиден CVSS 4.0 вектор`
            : `${f.findingId} Invalid CVSS 4.0 Vector`,
          description: isBg
            ? `CVSS 4.0 векторът „${f.cvssVector || '(празен)'}“ е невалиден: ${cvss.error ?? 'Проверете синтаксиса.'}`
            : `CVSS 4.0 vector "${f.cvssVector || '(empty)'}" is invalid: ${cvss.error ?? 'Check metric syntax.'}`,
          resolution: isBg
            ? 'Преизчислете CVSS 4.0 метриките в Управление на уязвимости или изрично превключете на Ръчна корекция.'
            : 'Recalculate the CVSS 4.0 metrics in Vulnerability Management or switch explicitly to Manual override.',
          targetSection: 'vulnerabilities',
        });
      } else {
        if (f.cvssScore !== cvss.score) {
          issues.push({
            id: `qc-cvss-score-mismatch-${f.id}`,
            severity: 'Blocking Error',
            category: 'CVSS & Scoring',
            title: isBg
              ? `${f.findingId}: Разминаване в CVSS оценката`
              : `${f.findingId} CVSS Score Mismatch`,
            description: isBg
              ? `Запазената оценка (${f.cvssScore ?? 'няма'}) не съответства на изчислената CVSS 4.0 оценка (${cvss.score}).`
              : `Stored score (${f.cvssScore ?? 'null'}) does not match calculated CVSS 4.0 score (${cvss.score}).`,
            resolution: isBg
              ? 'Приложете отново CVSS 4.0 калкулатора за тази находка, за да съвпаднат оценката и векторът.'
              : 'Re-apply the CVSS 4.0 calculator on this finding so score and vector align.',
            targetSection: 'vulnerabilities',
          });
        }
        if (f.severitySource === 'Calculated (CVSS 4.0)' && f.severity !== cvss.severity) {
          issues.push({
            id: `qc-cvss-sev-mismatch-${f.id}`,
            severity: 'Blocking Error',
            category: 'CVSS & Scoring',
            title: isBg
              ? `${f.findingId}: Критичността не съответства на CVSS 4.0`
              : `${f.findingId} Severity Label Mismatches CVSS 4.0`,
            description: isBg
              ? `Критичността „${trFindingSeverity(f.severity, language)}“ противоречи на CVSS 4.0 нивото „${trFindingSeverity(cvss.severity, language)}“ (${cvss.score}).`
              : `Finding severity "${f.severity}" conflicts with CVSS 4.0 severity "${cvss.severity}" (${cvss.score}).`,
            resolution: isBg
              ? 'Синхронизирайте критичността с CVSS 4.0 или документирайте обосновка за ръчна корекция.'
              : 'Sync severity with CVSS 4.0 or document a Manual Override rationale.',
            targetSection: 'vulnerabilities',
          });
        }
      }
    }

    // 8. Missing remediation recommendations
    if (!f.remediationRecommendations.trim()) {
      issues.push({
        id: `qc-missing-remediation-${f.id}`,
        severity: 'Blocking Error',
        category: 'Findings',
        title: isBg
          ? `${f.findingId}: Липсват препоръки за отстраняване`
          : `${f.findingId} Missing Remediation Recommendations`,
        description: isBg
          ? `Находката „${f.title}“ няма насоки за отстраняване за инженерните екипи.`
          : `Finding "${f.title}" has no remediation guidance for engineering teams.`,
        resolution: isBg
          ? 'Въведете конкретни, приложими инструкции за поправка в Управление на уязвимости.'
          : 'Provide concrete, actionable fix instructions in Vulnerability Management.',
        targetSection: 'vulnerabilities',
      });
    }

    // 9. Evidence cross-references check
    const hasMissingEvRef = f.evidenceIds.some((evId) => !evidenceById.has(evId));
    if (hasMissingEvRef) {
      issues.push({
        id: `qc-broken-ev-ref-${f.id}`,
        severity: 'Warning',
        category: 'Evidence',
        title: isBg
          ? `${f.findingId}: Препратка към липсващо доказателство`
          : `${f.findingId} References Missing Evidence Item`,
        description: isBg
          ? `Находката „${f.title}“ сочи към ID на доказателство, което вече не е налично в ангажимента.`
          : `Finding "${f.title}" links to an evidence ID that is no longer present in the engagement.`,
        resolution: isBg
          ? 'Прикачете отново или проверете свързаните доказателства в Управление на уязвимости.'
          : 'Re-attach or verify linked evidence files in Vulnerability Management.',
        targetSection: 'vulnerabilities',
      });
    }

    if (
      f.severity !== 'Informational' &&
      f.evidenceIds.length === 0 &&
      !f.evidenceReferences.trim() &&
      !f.proofOfConcept.trim()
    ) {
      issues.push({
        id: `qc-finding-no-evidence-${f.id}`,
        severity: 'Warning',
        category: 'Evidence',
        title: isBg
          ? `${f.findingId}: Липсват стъпки за възпроизвеждане или доказателства`
          : `${f.findingId} Lacks Proof-of-Concept or Evidence Reference`,
        description: isBg
          ? `Находката с критичност „${trFindingSeverity(f.severity, language)}“ („${f.title}“) няма PoC стъпки, качени доказателства или препратки.`
          : `${f.severity} finding "${f.title}" has no PoC steps, attached evidence, or evidence reference.`,
        resolution: isBg
          ? 'Добавете редактирани стъпки за възпроизвеждане или прикачете заличени доказателства преди публикуване.'
          : 'Add sanitized reproduction steps or attach redacted evidence before publishing.',
        targetSection: 'vulnerabilities',
      });
    }
  }

  // 9b. Missing evidence descriptions
  for (const ev of engagement.evidence) {
    if (!ev.description.trim()) {
      issues.push({
        id: `qc-ev-no-desc-${ev.id}`,
        severity: 'Warning',
        category: 'Evidence',
        title: isBg
          ? `Файл с доказателство „${ev.filename}“ без описание`
          : `Evidence File "${ev.filename}" Missing Description`,
        description: isBg
          ? 'Доказателствените файлове трябва да обясняват какво показват и да потвърждават, че чувствителните данни са заличени.'
          : 'Evidence artifacts must explain what is depicted and confirm sensitive values were redacted.',
        resolution: isBg
          ? 'Добавете кратко пояснение и бележка за редактиране към файла с доказателство.'
          : 'Add a concise caption and redaction note for the evidence file.',
        targetSection: 'vulnerabilities',
      });
    }
  }

  // 10. Incomplete retesting records
  const findingIds = new Set(engagement.findings.map((f) => f.id));
  for (const f of integrity.unverifiedRemediatedFindings) {
    issues.push({
      id: `qc-retest-unverified-${f.id}`,
      severity: 'Blocking Error',
      category: 'Retesting',
      title: isBg
        ? `${f.findingId}: Маркирана Отстранена без потвърден повторен тест`
        : `${f.findingId} Marked Remediated Without Verified Retest`,
      description: isBg
        ? `Находката „${f.title}“ е отбелязана като „${trFindingStatus('Remediated', language)}“ без съответен запис „${trRetestOutcome('Successfully Remediated', language)}“.`
        : `Finding "${f.title}" is marked "Remediated" without a corresponding "Successfully Remediated" retest record.`,
      resolution: isBg
        ? 'Регистрирайте потвърден запис в модула Повторно тестване преди да декларирате отстраняване.'
        : 'Log a verified retest record in Retesting Management before claiming remediation.',
      targetSection: 'retesting',
    });
  }

  for (const r of engagement.retests) {
    if (!findingIds.has(r.findingId)) {
      issues.push({
        id: `qc-retest-orphan-${r.id}`,
        severity: 'Warning',
        category: 'Retesting',
        title: isBg ? 'Осиротял запис за повторен тест' : 'Orphaned Retest Record',
        description: isBg
          ? 'Запис за повторен тест сочи към идентификатор на находка, който вече не съществува.'
          : 'A retest record references a finding ID that no longer exists.',
        resolution: isBg
          ? 'Прегледайте логовете за повторен тест в модула Повторно тестване.'
          : 'Review retest logs in Retesting Management.',
        targetSection: 'retesting',
      });
    }
    if (!r.retestDate.trim() || !r.retestNotes.trim()) {
      issues.push({
        id: `qc-retest-incomplete-${r.id}`,
        severity: 'Warning',
        category: 'Retesting',
        title: isBg
          ? 'Непълни бележки или дата на повторния тест'
          : 'Incomplete Retest Verification Notes or Date',
        description: isBg
          ? `Записът за повторен тест (${trRetestOutcome(r.outcome, language)}) няма дата или бележки от проверката.`
          : `Retest record (${r.outcome}) is missing either a retest date or verification notes.`,
        resolution: isBg
          ? 'Въведете точната дата и наблюдаваните резултати от проверката в Повторно тестване.'
          : 'Provide exact retest date and observable validation results in Retesting.',
        targetSection: 'retesting',
      });
    }
  }

  // 11. Contradictory dates or statuses
  const startDate = (engagement.startDate || engagement.roe.schedule.startDate).trim();
  const endDate = (engagement.endDate || engagement.roe.schedule.endDate).trim();
  if (startDate && endDate && endDate < startDate) {
    issues.push({
      id: 'qc-date-inverted',
      severity: 'Blocking Error',
      category: 'Dates & Status',
      title: isBg
        ? 'Крайната дата на ангажимента предхожда началната'
        : 'Engagement End Date Precedes Start Date',
      description: isBg
        ? `Началната дата (${startDate}) е по-късна от крайната дата (${endDate}).`
        : `Start date (${startDate}) is later than end date (${endDate}).`,
      resolution: isBg
        ? 'Коригирайте датите на ангажимента в „Ангажименти“ или в ROE График.'
        : 'Correct engagement dates in Engagements or ROE Schedule.',
      targetSection: 'engagements',
    });
  }

  for (const bp of engagement.roe.schedule.blackoutPeriods) {
    if (bp.startDate && bp.endDate && bp.endDate < bp.startDate) {
      issues.push({
        id: `qc-blackout-inverted-${bp.id}`,
        severity: 'Warning',
        category: 'Dates & Status',
        title: isBg
          ? `Забраненият период „${bp.title || 'Без име'}“ има обърнати дати`
          : `Blackout Period "${bp.title || 'Unnamed'}" Has Inverted Dates`,
        description: isBg
          ? `Началото на периода (${bp.startDate}) е след края (${bp.endDate}).`
          : `Blackout start (${bp.startDate}) is after end (${bp.endDate}).`,
        resolution: isBg
          ? 'Коригирайте датите на забранения период в ROE График.'
          : 'Fix blackout period dates in ROE Schedule.',
        targetSection: 'roe-generator',
      });
    }
  }

  if (
    engagement.authorizationStatus === 'Suspended' &&
    engagement.status === 'In Progress'
  ) {
    issues.push({
      id: 'qc-status-suspended-active',
      severity: 'Blocking Error',
      category: 'Dates & Status',
      title: isBg
        ? 'Противоречиви статуси: оторизация „Спрян“ и жизнен цикъл „В процес“'
        : 'Contradictory Authorization ("Suspended") and Lifecycle ("In Progress") Statuses',
      description: isBg
        ? 'Ангажимент със спряна оторизация не може едновременно да бъде в статус „В процес“.'
        : 'An engagement whose authorization is Suspended cannot simultaneously be In Progress.',
      resolution: isBg
        ? 'Спрете тестването или обновете статусите след писмено одобрение.'
        : 'Halt testing or update lifecycle/authorization statuses after written clearance.',
      targetSection: 'legal-guidance',
    });
  }

  if (
    engagement.authorizationStatus === 'Not Authorized' &&
    (engagement.status === 'Authorized' ||
      engagement.status === 'In Progress' ||
      engagement.status === 'Completed')
  ) {
    issues.push({
      id: 'qc-status-unauth-active',
      severity: 'Blocking Error',
      category: 'Dates & Status',
      title: isBg
        ? `Статусът на жизнения цикъл „${trEngagementStatus(engagement.status, language)}“ противоречи на „Неоторизиран“`
        : `Engagement Lifecycle Status "${engagement.status}" Contradicts "Not Authorized"`,
      description: isBg
        ? 'Статусът на жизнения цикъл показва активно/завършено тестване без статус „Оторизиран“.'
        : 'Testing lifecycle status indicates active/completed testing without Authorized status.',
      resolution: isBg
        ? 'Обновете статуса на оторизация в „Право и оторизация“ или върнете жизнения цикъл на Чернова/Подготовка.'
        : 'Update Authorization Status via Legal & Authorization Guidance or revert lifecycle status to Draft/Preparation.',
      targetSection: 'legal-guidance',
    });
  }

  for (const r of engagement.retests) {
    if (startDate && r.retestDate && r.retestDate < startDate) {
      issues.push({
        id: `qc-retest-before-start-${r.id}`,
        severity: 'Warning',
        category: 'Dates & Status',
        title: isBg
          ? 'Датата на повторния тест предхожда началото на ангажимента'
          : 'Retest Date Precedes Engagement Start Date',
        description: isBg
          ? `Повторният тест от ${r.retestDate} е по-ранен от началната дата на ангажимента (${startDate}).`
          : `Retest logged on ${r.retestDate} is earlier than engagement start date (${startDate}).`,
        resolution: isBg
          ? 'Проверете дали има печатна грешка в датата на повторния тест или началната дата.'
          : 'Confirm whether retest date or engagement start date contains a typo.',
        targetSection: 'retesting',
      });
    }
  }

  // 12. Unsupported claims in report sections
  const claimTexts = [
    {
      key: 'Executive Summary',
      label: isBg ? 'Резюме за ръководството' : 'Executive Summary',
      text: engagement.roe.projectInfo.executiveSummary,
    },
    {
      key: 'Report Conclusion',
      label: isBg ? 'Заключение на доклада' : 'Report Conclusion',
      text: engagement.reportConfig.conclusion,
    },
    {
      key: 'Testing Limitations',
      label: isBg ? 'Ограничения при тестването' : 'Testing Limitations',
      text: engagement.reportConfig.testingLimitations,
    },
  ];

  const openOrConfirmedFindings = engagement.findings.filter(
    (f) => f.status === 'Open' || f.status === 'Confirmed' || f.status === 'Needs Retesting'
  );
  const absoluteClaimPattern =
    /\b(100%\s*secure|completely\s*secure|totally\s*secure|zero\s*risk|guaranteed\s*secure|impervious|unhackable)\b|100%\s*сигурн|напълно\s*сигурн|нулев\s*риск/i;
  const zeroFindingsClaimPattern =
    /\b(no\s+vulnerabilities\s+(were\s+)?found|zero\s+vulnerabilities|no\s+issues\s+identified)\b|няма\s+открити\s+уязвимости|нула\s+уязвимости/i;
  const allFixedClaimPattern =
    /\b(all\s+(findings|vulnerabilities|issues)\s+(have\s+been\s+|were\s+|are\s+)?(remediated|fixed|resolved))\b|всички\s+(уязвимости|находки|проблеми)\s+са\s+(отстранени|поправени)/i;

  for (const section of claimTexts) {
    const txt = section.text.trim();
    if (!txt) continue;

    if (absoluteClaimPattern.test(txt)) {
      issues.push({
        id: `qc-claim-absolute-${section.key}`,
        severity: 'Warning',
        category: 'Report Claims',
        title: isBg
          ? `Открита гаранция за абсолютна сигурност в „${section.label}“`
          : `Absolute Security Guarantee Detected in ${section.label}`,
        description: isBg
          ? `Разделът „${section.label}“ използва абсолютни твърдения (напр. „100% сигурно“ или „нулев риск“). Пентестът не може да докаже пълна сигурност.`
          : `${section.label} uses absolute language (e.g., "100% secure" or "zero risk"). Penetration testing cannot prove total security.`,
        resolution: isBg
          ? 'Преформулирайте текста, за да отразява точно наблюдаваните резултати в рамките на разрешения обхват и период.'
          : 'Rephrase to accurately state observed results within the authorized scope and timeframe.',
        targetSection: 'pentest-reports',
      });
    }

    if (engagement.findings.length > 0 && zeroFindingsClaimPattern.test(txt)) {
      issues.push({
        id: `qc-claim-zero-findings-${section.key}`,
        severity: 'Blocking Error',
        category: 'Report Claims',
        title: isBg
          ? `Противоречиво твърдение „Няма уязвимости“ в „${section.label}“`
          : `Contradictory "No Vulnerabilities" Claim in ${section.label}`,
        description: isBg
          ? `Разделът „${section.label}“ твърди, че няма открити уязвимости, но са записани ${engagement.findings.length} находки.`
          : `${section.label} claims no vulnerabilities were found, but ${engagement.findings.length} finding(s) are recorded.`,
        resolution: isBg
          ? 'Съгласувайте текстовото обобщение стриктно с Регистъра на находките.'
          : 'Align narrative summary strictly with the Findings Register.',
        targetSection: 'pentest-reports',
      });
    }

    if (openOrConfirmedFindings.length > 0 && allFixedClaimPattern.test(txt)) {
      issues.push({
        id: `qc-claim-all-fixed-${section.key}`,
        severity: 'Blocking Error',
        category: 'Report Claims',
        title: isBg
          ? `Неподкрепено твърдение „Всички находки отстранени“ в „${section.label}“`
          : `Unsupported "All Findings Remediated" Claim in ${section.label}`,
        description: isBg
          ? `Разделът „${section.label}“ твърди, че всички находки са поправени, докато ${openOrConfirmedFindings.length} находки остават Отворени/Потвърдени/Изискващи повторен тест.`
          : `${section.label} claims all findings are fixed, while ${openOrConfirmedFindings.length} finding(s) remain Open/Confirmed/Needs Retesting.`,
        resolution: isBg
          ? 'Обновете текста на заключението или завършете потвърденото повторно тестване в модула Повторно тестване.'
          : 'Update conclusion narrative or complete verified retesting in Retesting Management.',
        targetSection: 'pentest-reports',
      });
    }
  }

  if (engagement.findings.length === 0) {
    issues.push({
      id: 'qc-info-no-findings',
      severity: 'Informational',
      category: 'Findings',
      title: isBg ? 'Все още няма записани уязвимости' : 'No Findings Recorded Yet',
      description: isBg
        ? 'За този ангажимент все още има нула документирани уязвимости. Уверете се, че ограниченията и покритието на обхвата са ясно описани.'
        : 'Zero vulnerability findings are currently logged for this engagement. Ensure testing limitations and scope coverage are explicitly documented if no issues were identified.',
      resolution: isBg
        ? 'Добавете потвърдени уязвимости в Управление на уязвимости или опишете подробно оценката без находки.'
        : 'Add verified findings in Vulnerability Management or document zero-finding assessment notes carefully.',
      targetSection: 'vulnerabilities',
    });
  }

  const blockingCount = issues.filter((i) => i.severity === 'Blocking Error').length;
  const warningCount = issues.filter((i) => i.severity === 'Warning').length;
  const infoCount = issues.filter((i) => i.severity === 'Informational').length;

  return {
    issues,
    blockingCount,
    warningCount,
    infoCount,
    isCleanForSignOff: blockingCount === 0,
  };
}
