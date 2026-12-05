import type {
  ApprovalCategory,
  ApprovalWorkflowStatus,
  AuthorityAssuranceLevel,
  AuthorizationDocStatus,
  AuthorizationDocumentRequirement,
  AuthorizationDocumentType,
  AuthorizationEvidenceCategory,
  AuthorizationLifecycleState,
  ChangeRequestStatus,
  ChangeRequestType,
  EmergencyEventType,
  ScopeMatrixStatus,
} from '../types/governance';
import type { LanguageCode } from '../types/platform';

const LIFECYCLE_BG: Record<AuthorizationLifecycleState, string> = {
  Draft: 'Чернова',
  'Pending Approval': 'Чака одобрение',
  Approved: 'Одобрен',
  Active: 'Активен',
  Suspended: 'Спрян',
  Completed: 'Завършен',
  Expired: 'Изтекъл',
  Revoked: 'Оттеглен',
};

const DOC_TYPES_BG: Record<AuthorizationDocumentType, string> = {
  'Authorization Letter': 'Писмо за оторизация',
  'Scope Authorization': 'Оторизация на обхвата',
  'Rules of Engagement': 'Правила за ангажимент (ROE)',
  'Statement of Work': 'Задание / Договор (SOW)',
  'Third-Party Authorization': 'Оторизация от трета страна',
  'NDA References': 'Споразумение за поверителност (NDA)',
  'Emergency Contact Plan': 'План за спешни контакти',
  'Data Handling Agreement': 'Споразумение за обработка на данни',
  'Change Authorization': 'Оторизация на промяна',
  'Test Completion Certificate': 'Удостоверение за приключване',
};

const DOC_STATUS_BG: Record<AuthorizationDocStatus, string> = {
  Pending: 'Чакащ',
  Completed: 'Завършен',
  Approved: 'Одобрен',
  Rejected: 'Отхвърлен',
  Expired: 'Изтекъл',
  Revoked: 'Оттеглен',
};

const DOC_REQ_BG: Record<AuthorizationDocumentRequirement, string> = {
  Required: 'Задължителен',
  Optional: 'Незадължителен',
};

const ASSURANCE_BG: Record<AuthorityAssuranceLevel, string> = {
  'Unverified information': 'Непроверена информация',
  'Self-declared information': 'Самодекларирана информация',
  'Documented information': 'Документирана информация',
  'Independently verified information': 'Независимо проверена информация',
};

const MATRIX_STATUS_BG: Record<ScopeMatrixStatus, string> = {
  Pending: 'Чакащо одобрение',
  Authorized: 'Оторизиран',
  Restricted: 'Ограничен',
  'Not Authorized': 'Неоторизиран',
  Expired: 'Изтекъл',
  Revoked: 'Оттеглен',
};

const APPROVAL_CAT_BG: Record<ApprovalCategory, string> = {
  'Client Authorization': 'Клиентска оторизация',
  'Technical Approval': 'Техническо одобрение',
  'Security Approval': 'Одобрение по сигурността',
  'Legal Approval': 'Правно одобрение',
  'Third-Party Approval': 'Одобрение от трета страна',
  'Final Engagement Approval': 'Финално одобрение на ангажимента',
};

const APPROVAL_STATUS_BG: Record<ApprovalWorkflowStatus, string> = {
  'Not Requested': 'Не е заявено',
  Pending: 'Чакащо',
  Approved: 'Одобрено',
  Rejected: 'Отхвърлено',
  Withdrawn: 'Оттеглено',
};

const CHANGE_TYPE_BG: Record<ChangeRequestType, string> = {
  'Adding Assets': 'Добавяне на активи',
  'Removing Assets': 'Премахване на активи',
  'Changing Testing Dates': 'Промяна на датите на тестване',
  'Adding Testing Techniques': 'Добавяне на техники за тестване',
  'Changing Testing Restrictions': 'Промяна на ограниченията',
  'Adding Penetration Testers': 'Добавяне на пентестери',
  'Changing Third-Party Dependencies': 'Промяна на зависимости от трети страни',
};

const CHANGE_STATUS_BG: Record<ChangeRequestStatus, string> = {
  'Pending Approval': 'Чака одобрение',
  Approved: 'Одобрена',
  Rejected: 'Отхвърлена',
  Withdrawn: 'Оттеглена',
};

const EMERGENCY_TYPE_BG: Record<EmergencyEventType, string> = {
  'Emergency Stop': 'Аварийно спиране',
  'Suspension Request': 'Заявка за временно спиране',
  'Authorization Revocation': 'Отнемане на оторизация',
  'Incident Escalation': 'Ескалация на инцидент',
  'Restart Approval': 'Одобрение за възобновяване',
};

const EVIDENCE_CAT_BG: Record<AuthorizationEvidenceCategory, string> = {
  'Signed Authorization Document': 'Подписан документ за оторизация',
  'Scope Approval': 'Одобрение на обхвата',
  'Third-Party Permission': 'Разрешение от трета страна',
  'Correspondence Reference': 'Кореспонденция / Потвърждение',
  'Approval Record': 'Запис за одобрение',
};

export function trGovLifecycle(val: AuthorizationLifecycleState, lang: LanguageCode): string {
  return lang === 'bg' ? LIFECYCLE_BG[val] ?? val : val;
}
export function trGovDocType(val: AuthorizationDocumentType, lang: LanguageCode): string {
  return lang === 'bg' ? DOC_TYPES_BG[val] ?? val : val;
}
export function trGovDocStatus(val: AuthorizationDocStatus, lang: LanguageCode): string {
  return lang === 'bg' ? DOC_STATUS_BG[val] ?? val : val;
}
export function trGovDocReq(val: AuthorizationDocumentRequirement, lang: LanguageCode): string {
  return lang === 'bg' ? DOC_REQ_BG[val] ?? val : val;
}
export function trGovAssurance(val: AuthorityAssuranceLevel, lang: LanguageCode): string {
  return lang === 'bg' ? ASSURANCE_BG[val] ?? val : val;
}
export function trScopeMatrixStatus(val: ScopeMatrixStatus, lang: LanguageCode): string {
  return lang === 'bg' ? MATRIX_STATUS_BG[val] ?? val : val;
}
export function trApprovalCategory(val: ApprovalCategory, lang: LanguageCode): string {
  return lang === 'bg' ? APPROVAL_CAT_BG[val] ?? val : val;
}
export function trApprovalStatus(val: ApprovalWorkflowStatus, lang: LanguageCode): string {
  return lang === 'bg' ? APPROVAL_STATUS_BG[val] ?? val : val;
}
export function trChangeType(val: ChangeRequestType, lang: LanguageCode): string {
  return lang === 'bg' ? CHANGE_TYPE_BG[val] ?? val : val;
}
export function trChangeStatus(val: ChangeRequestStatus, lang: LanguageCode): string {
  return lang === 'bg' ? CHANGE_STATUS_BG[val] ?? val : val;
}
export function trEmergencyType(val: EmergencyEventType, lang: LanguageCode): string {
  return lang === 'bg' ? EMERGENCY_TYPE_BG[val] ?? val : val;
}
export function trAuthEvidenceCategory(
  val: AuthorizationEvidenceCategory,
  lang: LanguageCode
): string {
  return lang === 'bg' ? EVIDENCE_CAT_BG[val] ?? val : val;
}
