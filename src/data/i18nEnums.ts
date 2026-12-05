import type {
  EngagementAuthorizationStatus,
  EngagementStatus,
  EngagementType,
  FindingSeverity,
  FindingStatus,
  ImpactLevel,
  LanguageCode,
  LikelihoodLevel,
  PlatformAssetType,
  ReportSectionKey,
  ReportTemplateType,
  ReportVariant,
  RetestOutcome,
  ScopeClassification,
} from '../types/platform';
import type {
  AssetType,
  AuthorizationStatus,
  DayOfWeek,
  DocumentClassification,
  MethodologyOption,
  RuleStatus,
  TestingActivityName,
  WizardStepId,
} from '../types/roe';
import type { WorkflowRequirementLevel } from './beginnerCurriculum';
import type { QualityIssueSeverity } from '../services/integrityService';
import { sanitizeText } from '../utils/sanitization';

export function notSpecifiedLabel(language: LanguageCode): string {
  return language === 'bg' ? 'Не е посочено' : 'Not Specified';
}

export function displayLocalized(
  input: string | undefined | null,
  language: LanguageCode
): string {
  const cleaned = sanitizeText(input ?? '');
  return cleaned.length > 0 ? cleaned : notSpecifiedLabel(language);
}

const ENGAGEMENT_TYPES_BG: Record<EngagementType, string> = {
  'External Penetration Test': 'Външен тест за проникване',
  'Internal Penetration Test': 'Вътрешен тест за проникване',
  'Web Application Assessment': 'Оценка на уеб приложение',
  'API Security Assessment': 'Оценка на сигурността на API',
  'Active Directory Assessment': 'Оценка на Active Directory',
  'Cloud Security Assessment': 'Оценка на облачна сигурност',
  'Mobile Application Assessment': 'Оценка на мобилно приложение',
  'Wireless Security Assessment': 'Оценка на безжична сигурност',
  'Vulnerability Assessment': 'Оценка на уязвимости',
  'Custom Assessment': 'Персонализирана оценка',
};

const ENGAGEMENT_STATUSES_BG: Record<EngagementStatus, string> = {
  Draft: 'Чернова',
  Preparation: 'Подготовка',
  Authorized: 'Оторизиран',
  'In Progress': 'В процес',
  Reporting: 'Докладване',
  Completed: 'Завършен',
  'Archived (session-only)': 'Архивиран (само за сесията)',
};

const PLATFORM_ASSET_TYPES_BG: Record<PlatformAssetType, string> = {
  'IPv4 Address': 'IPv4 адрес',
  'IPv6 Address': 'IPv6 адрес',
  'CIDR Range': 'CIDR диапазон',
  Domain: 'Домейн',
  Subdomain: 'Поддомейн',
  URL: 'URL адрес',
  'Web Application': 'Уеб приложение',
  API: 'API интерфейс',
  'Internal Network': 'Вътрешна мрежа',
  'External Asset': 'Външен актив',
  'Cloud Resource': 'Облачен ресурс',
  'Mobile Application': 'Мобилно приложение',
  'Other Explicitly Authorized Asset': 'Друг изрично оторизиран актив',
};

const ROE_ASSET_TYPES_BG: Record<AssetType, string> = {
  'IP Address': 'IP адрес',
  'IP Range': 'IP диапазон',
  'CIDR Network': 'CIDR мрежа',
  Domain: 'Домейн',
  Subdomain: 'Поддомейн',
  URL: 'URL адрес',
  'Web Application': 'Уеб приложение',
  'Internal Network': 'Вътрешна мрежа',
  'External Network': 'Външна мрежа',
  'Cloud Asset': 'Облачен актив',
  'Other Authorized Asset': 'Друг оторизиран актив',
};

const SCOPE_CLASSIFICATIONS_BG: Record<ScopeClassification, string> = {
  'In Scope': 'В обхвата',
  'Out of Scope': 'Извън обхвата',
  'Pending Authorization': 'Чакаща оторизация',
};

const ASSET_AUTH_STATUSES_BG: Record<AuthorizationStatus, string> = {
  Authorized: 'Оторизиран',
  Conditional: 'Условен',
  'Pending Written Approval': 'Чака писмено одобрение',
};

const ENGAGEMENT_AUTH_STATUSES_BG: Record<EngagementAuthorizationStatus, string> = {
  'Not Authorized': 'Неоторизиран',
  'Authorization Pending': 'Чакаща оторизация',
  Authorized: 'Оторизиран',
  Suspended: 'Спрян',
  Completed: 'Завършен',
};

const FINDING_SEVERITIES_BG: Record<FindingSeverity, string> = {
  Critical: 'Критична',
  High: 'Висока',
  Medium: 'Средна',
  Low: 'Ниска',
  Informational: 'Информационна',
};

const FINDING_STATUSES_BG: Record<FindingStatus, string> = {
  Open: 'Отворена',
  Confirmed: 'Потвърдена',
  Remediated: 'Отстранена',
  'Accepted Risk': 'Приет риск',
  'False Positive': 'Фалшиво положителна',
  'Needs Retesting': 'Изисква повторен тест',
};

const SEVERITY_SOURCES_BG: Record<'Calculated (CVSS 4.0)' | 'Manual Override', string> = {
  'Calculated (CVSS 4.0)': 'Изчислена (CVSS 4.0)',
  'Manual Override': 'Ръчно зададена',
};

const LIKELIHOOD_LEVELS_BG: Record<LikelihoodLevel, string> = {
  'Very Low': 'Много ниска',
  Low: 'Ниска',
  Medium: 'Средна',
  High: 'Висока',
  'Very High': 'Много висока',
};

const IMPACT_LEVELS_BG: Record<ImpactLevel, string> = {
  Negligible: 'Незначително',
  Minor: 'Малко',
  Moderate: 'Умерено',
  Major: 'Голямо',
  Severe: 'Тежко',
};

const RETEST_OUTCOMES_BG: Record<RetestOutcome, string> = {
  'Successfully Remediated': 'Успешно отстранена',
  'Partially Remediated': 'Частично отстранена',
  'Not Remediated': 'Неотстранена',
  'Unable to Verify': 'Невъзможно да се провери',
  'Risk Accepted': 'Рискът е приет',
};

const STATUS_HISTORY_SOURCES_BG: Record<'Finding Editor' | 'Retesting Module', string> = {
  'Finding Editor': 'Редактор на уязвимости',
  'Retesting Module': 'Модул за повторно тестване',
};

const DOCUMENT_CLASSIFICATIONS_BG: Record<DocumentClassification, string> = {
  Confidential: 'Поверително',
  Restricted: 'Ограничен достъп',
  'Internal Use Only': 'Само за вътрешна употреба',
  'Client Confidential': 'Поверително за клиента',
  'TLP:RED': 'TLP:RED (Червено)',
  'TLP:AMBER': 'TLP:AMBER (Кехлибарено)',
  'TLP:GREEN': 'TLP:GREEN (Зелено)',
};

const DAYS_OF_WEEK_BG: Record<DayOfWeek, string> = {
  Monday: 'Понеделник',
  Tuesday: 'Вторник',
  Wednesday: 'Сряда',
  Thursday: 'Четвъртък',
  Friday: 'Петък',
  Saturday: 'Събота',
  Sunday: 'Неделя',
};

const DAYS_SHORT_BG: Record<DayOfWeek, string> = {
  Monday: 'Пон',
  Tuesday: 'Вто',
  Wednesday: 'Сря',
  Thursday: 'Чет',
  Friday: 'Пет',
  Saturday: 'Съб',
  Sunday: 'Нед',
};

const METHODOLOGIES_BG: Record<MethodologyOption, string> = {
  'Black Box Testing': 'Тестване тип „Черна кутия“ (Black Box)',
  'Grey Box Testing': 'Тестване тип „Сива кутия“ (Grey Box)',
  'White Box Testing': 'Тестване тип „Бяла кутия“ (White Box)',
  'Vulnerability Assessment': 'Оценка на уязвимости',
  'External Penetration Testing': 'Външен тест за проникване',
  'Internal Penetration Testing': 'Вътрешен тест за проникване',
  'Web Application Penetration Testing': 'Тест за проникване на уеб приложения',
  'Network Penetration Testing': 'Мрежов тест за проникване',
  'Cloud Security Assessment': 'Оценка на облачна сигурност',
  'Mobile Application Security Testing': 'Тест за сигурност на мобилни приложения',
  'Wireless Security Assessment': 'Оценка на безжична сигурност',
};

const TESTING_ACTIVITIES_BG: Record<TestingActivityName, string> = {
  'Port Scanning': 'Сканиране на портове',
  'Vulnerability Scanning': 'Сканиране за уязвимости',
  Exploitation: 'Експлоатация',
  'Privilege Escalation': 'Ескалация на привилегии',
  'Password Testing': 'Тестване на пароли',
  'Social Engineering': 'Социално инженерство',
  'Phishing Simulations': 'Фишинг симулации',
  'Denial of Service Testing': 'Тестване за отказ на услуга (DoS)',
  'Data Access': 'Достъп до данни',
  'Data Exfiltration': 'Ексфилтрация на данни',
  'Persistence Testing': 'Тестване за устойчивост (Persistence)',
  'Lateral Movement': 'Странично движение (Lateral Movement)',
  'Physical Security Testing': 'Тестване на физическа сигурност',
  'Wireless Testing': 'Тестване на безжични мрежи',
};

const RULE_STATUSES_BG: Record<RuleStatus, string> = {
  Allowed: 'Разрешено',
  Prohibited: 'Забранено',
  'Requires Prior Written Approval': 'Изисква предварително писмено одобрение',
};

const REPORT_TEMPLATES_BG: Record<ReportTemplateType, string> = {
  'Web Application Penetration Test': 'Тест за проникване на уеб приложение',
  'External Network Penetration Test': 'Външен мрежов тест за проникване',
  'Internal Network Penetration Test': 'Вътрешен мрежов тест за проникване',
  'API Security Assessment': 'Оценка на сигурността на API',
  'Active Directory Assessment': 'Оценка на Active Directory',
  'Cloud Security Assessment': 'Оценка на облачна сигурност',
  'Mobile Application Security Assessment': 'Оценка на сигурността на мобилни приложения',
  'General Vulnerability Assessment': 'Обща оценка на уязвимости',
};

export const REPORT_TEMPLATES_META_BG: Record<
  ReportTemplateType,
  {
    subtitle: string;
    methodologyGuidance: string;
    defaultLimitations: string;
    defaultConclusion: string;
  }
> = {
  'Web Application Penetration Test': {
    subtitle: 'Доклад за оценка на сигурността по OWASP WSTG и бизнес логика',
    methodologyGuidance:
      'Оценени са автентикация, управление на сесии, контрол на достъпа, валидация на входа, бизнес логика и клиентски защити в съответствие с OWASP WSTG.',
    defaultLimitations:
      'Оценката беше проведена стриктно в рамките на разрешените часови прозорци, тестовите потребителски роли и изричния URL/приложен обхват в одобрените Rules of Engagement.',
    defaultConclusion:
      'Приоритизирайте отстраняването на критичните и високите находки за контрол на достъпа и инжекции, последвано от потвърждаващ повторен тест преди пускане в продукция.',
  },
  'External Network Penetration Test': {
    subtitle: 'Доклад за оценка на външния периметър и гранична инфраструктура',
    methodologyGuidance:
      'Оценени са външни IP диапазони, периметърни услуги, изложени TLS/VPN шлюзове и публични уеб входни точки съгласно PTES и NIST SP 800-115.',
    defaultLimitations:
      'Тестовете за отказ на услуга (DoS) и инфраструктура на трети страни (CDN/SaaS) бяха изключени, освен ако не са изрично разрешени в ROE.',
    defaultConclusion:
      'Намалете външната повърхност за атака чрез ограничаване на административни услуги, актуализация на гранични устройства и проверка на мрежовата сегментация.',
  },
  'Internal Network Penetration Test': {
    subtitle: 'Доклад за оценка на вътрешната мрежа и страничното движение',
    methodologyGuidance:
      'Оценени са сегментацията на вътрешни подмрежи, защитата на хостове, хигиената на удостоверителни данни, вътрешни услуги и пътища за странично движение.',
    defaultLimitations:
      'Тестването се извърши строго от одобрени вътрешни jump хостове/подмрежи в рамките на разрешените прозорци за поддръжка и тестване.',
    defaultConclusion:
      'Укрепете мрежовата сегментация, премахнете остарели протоколи и въведете многослоен контрол на административния достъп.',
  },
  'API Security Assessment': {
    subtitle: 'Доклад за сигурност на API по OWASP API Top 10 и оторизация',
    methodologyGuidance:
      'Оценени са API токени за автентикация, обектна/функционална оторизация (BOLA/BFLA), ограничаване на честотата, валидация на схеми и разкриване на данни.',
    defaultLimitations:
      'Тестването обхвана документираните API маршрути и тестови клиентски данни, предоставени в рамките на одобрения обхват.',
    defaultConclusion:
      'Наложете последователни проверки за обектна оторизация, стриктна валидация на входните данни и управление на жизнения цикъл на токените във всички API шлюзове.',
  },
  'Active Directory Assessment': {
    subtitle: 'Доклад за оценка на инфраструктура за идентичност, Kerberos и привилегии',
    methodologyGuidance:
      'Прегледани са делегиране в Active Directory, сигурност на групови политики (GPO), Kerberos/LDAP конфигурации, шаблони за сертификати и граници на Tier-0 привилегии.',
    defaultLimitations:
      'Деструктивните промени в директорията и заключването на акаунти бяха избегнати съгласно защитите в ROE; анализът се фокусира върху доказуеми неправилни конфигурации.',
    defaultConclusion:
      'Въведете изолация на Tier-0, отстранете рискови пътища за делегиране и ADCS и осигурете ротация на паролите на сервизни акаунти.',
  },
  'Cloud Security Assessment': {
    subtitle: 'Доклад за оценка на облачната контролна равнина, IAM и работни натоварвания',
    methodologyGuidance:
      'Оценени са IAM принципът на най-малките привилегии, изложеност на хранилища, мрежови групи за сигурност, управление на тайни и защита на метаданни.',
    defaultLimitations:
      'Оценката обхвана посочените облачни акаунти/абонаменти и изключи базовите слоеве от споделената отговорност на облачния доставчик.',
    defaultConclusion:
      'Приложете IAM политики с минимални привилегии, използвайте частни мрежови крайни точки и автоматизирайте проверките на облачните конфигурации.',
  },
  'Mobile Application Security Assessment': {
    subtitle: 'Доклад за оценка по OWASP MASVS: клиент, локално съхранение и API',
    methodologyGuidance:
      'Оценени са защитите на мобилния бинарен файл, локалното съхранение на данни, междупроцесната комуникация, certificate pinning и бекенд API.',
    defaultLimitations:
      'Тестването беше извършено върху одобрени версии на приложението и непроизводствени или изолирани тестови акаунти съгласно ROE.',
    defaultConclusion:
      'Премахнете несигурното локално съхранение, наложете стриктна TLS проверка и укрепете сървърната API оторизация независимо от клиентските контроли.',
  },
  'General Vulnerability Assessment': {
    subtitle: 'Цялостен доклад за идентифициране и приоритизиране на уязвимости',
    methodologyGuidance:
      'Комбиниран структуриран преглед на конфигурации и недеструктивно потвърждаване на уязвимости в разрешената целева среда.',
    defaultLimitations:
      'Оценката се фокусира върху идентифициране на уязвимости и проверка на риска без инвазивна устойчивост или прекъсване на услугите.',
    defaultConclusion:
      'Адресирайте приоритизираните мерки за отстраняване според CVSS критичността и оперативния риск, последвани от целенасочено повторно тестване.',
  },
};

const REPORT_SECTION_LABELS_BG: Record<ReportSectionKey, string> = {
  coverPage: '1. Титулна страница',
  documentInfo: '2. Информация за документа',
  executiveSummary: '3. Резюме за ръководството',
  engagementOverview: '4. Общ преглед на ангажимента',
  objectives: '5. Цели на оценката',
  scopeOfAssessment: '6. Обхват на оценката',
  outOfScopeAssets: '7. Активи извън обхвата',
  testingMethodology: '8. Методология на тестване',
  testingLimitations: '9. Ограничения при тестването',
  summaryOfFindings: '10. Обобщение на уязвимостите',
  riskAssessment: '11. Оценка на риска',
  detailedTechnicalFindings: '12. Подробни технически находки',
  evidenceAndScreenshots: '13. Доказателства и екранни снимки',
  businessImpact: '14. Бизнес въздействие',
  remediationRecommendations: '15. Препоръки за отстраняване',
  retestingStatus: '16. Статус на повторното тестване',
  conclusion: '17. Заключение',
  appendices: '18. Приложения',
  references: '19. Източници и препратки',
};

const REPORT_VARIANTS_BG: Record<ReportVariant, { title: string; description: string }> = {
  'full-pentest': {
    title: 'Пълен пентест доклад',
    description: 'Всички избрани раздели (до 19 раздела), обхват, матрица на риска, технически находки, доказателства и повторни тестове.',
  },
  'executive-summary': {
    title: 'Резюме за ръководството',
    description: 'Стегнат преглед на стратегическия риск за ръководството, брой уязвимости по критичност, обхват и заключение.',
  },
  'technical-findings': {
    title: 'Технически находки',
    description: 'Документация за разработчици с подробни уязвимости, CVSS 4.0, доказателства и стъпки за отстраняване.',
  },
  'retesting-report': {
    title: 'Доклад за повторно тестване',
    description: 'Резултати от проверката след отстраняване, одит на промени на статуса и актуален рисков профил.',
  },
  'remediation-summary': {
    title: 'План за отстраняване',
    description: 'Приоритизиран списък за действие с насоки за отстраняване и таблица на статуса.',
  },
};

const CVSS4_GROUPS_BG: Record<string, string> = {
  Exploitability: 'Експлоатируемост',
  'Vulnerable System Impact': 'Въздействие върху уязвимата система',
  'Subsequent System Impact': 'Въздействие върху последващи системи',
  'Threat Metric (Optional)': 'Метрика за заплаха (по избор)',
};

const CVSS4_METRIC_LABELS_BG: Record<string, string> = {
  AV: 'Вектор на атака (AV)',
  AC: 'Сложност на атаката (AC)',
  AT: 'Изисквания за атака (AT)',
  PR: 'Необходими привилегии (PR)',
  UI: 'Потребителско взаимодействие (UI)',
  VC: 'Поверителност на уязвимата система (VC)',
  VI: 'Цялостност на уязвимата система (VI)',
  VA: 'Наличност на уязвимата система (VA)',
  SC: 'Поверителност на последващи системи (SC)',
  SI: 'Цялостност на последващи системи (SI)',
  SA: 'Наличност на последващи системи (SA)',
  E: 'Зрялост на експлойта (E)',
};

const CVSS4_OPTION_LABELS_BG: Record<string, Record<string, string>> = {
  AV: {
    N: 'Мрежов (N)',
    A: 'Съседна мрежа (A)',
    L: 'Локален (L)',
    P: 'Физически (P)',
  },
  AC: {
    L: 'Ниска (L)',
    H: 'Висока (H)',
  },
  AT: {
    N: 'Няма (N)',
    P: 'Налични (P)',
  },
  PR: {
    N: 'Няма (N)',
    L: 'Ниски (L)',
    H: 'Високи (H)',
  },
  UI: {
    N: 'Няма (N)',
    P: 'Пасивно (P)',
    A: 'Активно (A)',
  },
  VC: { H: 'Високо (H)', L: 'Ниско (L)', N: 'Няма (N)' },
  VI: { H: 'Високо (H)', L: 'Ниско (L)', N: 'Няма (N)' },
  VA: { H: 'Високо (H)', L: 'Ниско (L)', N: 'Няма (N)' },
  SC: { H: 'Високо (H)', L: 'Ниско (L)', N: 'Няма (N)' },
  SI: { H: 'Високо (H)', L: 'Ниско (L)', N: 'Няма (N)' },
  SA: { H: 'Високо (H)', L: 'Ниско (L)', N: 'Няма (N)' },
  E: {
    X: 'Неопределена (X)',
    A: 'Активно атакувана (A)',
    P: 'Доказателство за концепция (P)',
    U: 'Недокладвана (U)',
  },
};

const QUALITY_CATEGORIES_BG: Record<string, string> = {
  Authorization: 'Оторизация',
  Scope: 'Обхват',
  Findings: 'Уязвимости',
  'CVSS & Scoring': 'CVSS и оценка',
  Evidence: 'Доказателства',
  Retesting: 'Повторно тестване',
  'Dates & Status': 'Дати и статус',
  'Report Claims': 'Твърдения в доклада',
};

const QUALITY_SEVERITIES_BG: Record<QualityIssueSeverity, string> = {
  'Blocking Error': 'Блокираща грешка',
  Warning: 'Предупреждение',
  Informational: 'Информационно',
};

const WIZARD_STEP_DESCRIPTIONS_BG: Record<WizardStepId, string> = {
  'project-info': 'Основни метаданни за ангажимента, организации и отговорни ръководители.',
  scope: 'Изрични целеви активи в обхвата и системи извън обхвата.',
  methodology: 'Подходи за тестване и приложими рамки за оценка на сигурността.',
  rules: 'Разрешени, забранени и изискващи одобрение дейности с предпазни мерки.',
  schedule: 'Дати на ангажимента, разрешени часове, часова зона и периоди на забрана.',
  emergency: 'Контакти за ескалация, условия за спиране и процедури при инцидент.',
  communication: 'Канали за докладване, периодичност и упълномощени представители.',
  'data-handling': 'Минимизиране на данни, криптиране, съхранение и правила за унищожаване.',
  authorization: 'Официален текст на разрешението и полета за потвърждение от страните.',
  review: 'Проверете предупрежденията за готовност и генерирайте PDF или DOCX.',
};

const WORKFLOW_REQUIREMENT_BG: Record<WorkflowRequirementLevel, string> = {
  Required: 'Задължителен',
  Recommended: 'Препоръчителен',
  Optional: 'Незадължителен',
};

export type WorkflowRuntimeState = 'Completed' | 'Blocked' | 'In Progress' | 'Ready';

const WORKFLOW_RUNTIME_STATE_BG: Record<WorkflowRuntimeState, string> = {
  Completed: 'Завършен',
  Blocked: 'Блокиран',
  'In Progress': 'В процес',
  Ready: 'Готов',
};

export function trEngagementType(value: EngagementType, language: LanguageCode): string {
  return language === 'bg' ? ENGAGEMENT_TYPES_BG[value] ?? value : value;
}

export function trEngagementStatus(value: EngagementStatus, language: LanguageCode): string {
  return language === 'bg' ? ENGAGEMENT_STATUSES_BG[value] ?? value : value;
}

export function trPlatformAssetType(value: PlatformAssetType, language: LanguageCode): string {
  return language === 'bg' ? PLATFORM_ASSET_TYPES_BG[value] ?? value : value;
}

export function trRoeAssetType(value: AssetType, language: LanguageCode): string {
  return language === 'bg' ? ROE_ASSET_TYPES_BG[value] ?? value : value;
}

export function trScopeClassification(value: ScopeClassification, language: LanguageCode): string {
  return language === 'bg' ? SCOPE_CLASSIFICATIONS_BG[value] ?? value : value;
}

export function trAssetAuthStatus(value: AuthorizationStatus, language: LanguageCode): string {
  return language === 'bg' ? ASSET_AUTH_STATUSES_BG[value] ?? value : value;
}

export function trEngagementAuthStatus(
  value: EngagementAuthorizationStatus,
  language: LanguageCode
): string {
  return language === 'bg' ? ENGAGEMENT_AUTH_STATUSES_BG[value] ?? value : value;
}

export function trFindingSeverity(value: FindingSeverity, language: LanguageCode): string {
  return language === 'bg' ? FINDING_SEVERITIES_BG[value] ?? value : value;
}

export function trFindingStatus(value: FindingStatus, language: LanguageCode): string {
  return language === 'bg' ? FINDING_STATUSES_BG[value] ?? value : value;
}

export function trSeveritySource(
  value: 'Calculated (CVSS 4.0)' | 'Manual Override',
  language: LanguageCode
): string {
  return language === 'bg' ? SEVERITY_SOURCES_BG[value] ?? value : value;
}

export function trLikelihood(value: LikelihoodLevel, language: LanguageCode): string {
  return language === 'bg' ? LIKELIHOOD_LEVELS_BG[value] ?? value : value;
}

export function trImpact(value: ImpactLevel, language: LanguageCode): string {
  return language === 'bg' ? IMPACT_LEVELS_BG[value] ?? value : value;
}

export function trRetestOutcome(value: RetestOutcome, language: LanguageCode): string {
  return language === 'bg' ? RETEST_OUTCOMES_BG[value] ?? value : value;
}

export function trStatusHistorySource(
  value: 'Finding Editor' | 'Retesting Module',
  language: LanguageCode
): string {
  return language === 'bg' ? STATUS_HISTORY_SOURCES_BG[value] ?? value : value;
}

export function trClassification(value: DocumentClassification, language: LanguageCode): string {
  return language === 'bg' ? DOCUMENT_CLASSIFICATIONS_BG[value] ?? value : value;
}

export function trDayOfWeek(value: DayOfWeek, language: LanguageCode, short = false): string {
  if (language === 'bg') {
    return short ? DAYS_SHORT_BG[value] ?? value : DAYS_OF_WEEK_BG[value] ?? value;
  }
  return short ? value.slice(0, 3) : value;
}

export function trMethodology(value: MethodologyOption, language: LanguageCode): string {
  return language === 'bg' ? METHODOLOGIES_BG[value] ?? value : value;
}

export function trTestingActivity(value: TestingActivityName, language: LanguageCode): string {
  return language === 'bg' ? TESTING_ACTIVITIES_BG[value] ?? value : value;
}

export function trRuleStatus(value: RuleStatus, language: LanguageCode): string {
  return language === 'bg' ? RULE_STATUSES_BG[value] ?? value : value;
}

export function trReportTemplate(value: ReportTemplateType, language: LanguageCode): string {
  return language === 'bg' ? REPORT_TEMPLATES_BG[value] ?? value : value;
}

export function trReportSectionLabel(
  key: ReportSectionKey,
  englishLabel: string,
  language: LanguageCode
): string {
  return language === 'bg' ? REPORT_SECTION_LABELS_BG[key] ?? englishLabel : englishLabel;
}

export function trReportVariant(
  id: ReportVariant,
  englishTitle: string,
  englishDesc: string,
  language: LanguageCode
): { title: string; description: string } {
  if (language === 'bg') {
    return REPORT_VARIANTS_BG[id] ?? { title: englishTitle, description: englishDesc };
  }
  return { title: englishTitle, description: englishDesc };
}

export function trCvssGroup(group: string, language: LanguageCode): string {
  return language === 'bg' ? CVSS4_GROUPS_BG[group] ?? group : group;
}

export function trCvssMetricLabel(key: string, englishLabel: string, language: LanguageCode): string {
  return language === 'bg' ? CVSS4_METRIC_LABELS_BG[key] ?? englishLabel : englishLabel;
}

export function trCvssOptionLabel(
  metricKey: string,
  optionValue: string,
  englishLabel: string,
  language: LanguageCode
): string {
  if (language === 'bg') {
    return CVSS4_OPTION_LABELS_BG[metricKey]?.[optionValue] ?? englishLabel;
  }
  return englishLabel;
}

export function trQualityCategory(category: string, language: LanguageCode): string {
  return language === 'bg' ? QUALITY_CATEGORIES_BG[category] ?? category : category;
}

export function trQualitySeverity(severity: QualityIssueSeverity, language: LanguageCode): string {
  return language === 'bg' ? QUALITY_SEVERITIES_BG[severity] ?? severity : severity;
}

export function trWizardStepDesc(
  stepId: WizardStepId,
  englishDesc: string,
  language: LanguageCode
): string {
  return language === 'bg' ? WIZARD_STEP_DESCRIPTIONS_BG[stepId] ?? englishDesc : englishDesc;
}

export function trWorkflowRequirement(
  req: WorkflowRequirementLevel,
  language: LanguageCode
): string {
  return language === 'bg' ? WORKFLOW_REQUIREMENT_BG[req] ?? req : req;
}

export function trWorkflowState(state: WorkflowRuntimeState, language: LanguageCode): string {
  return language === 'bg' ? WORKFLOW_RUNTIME_STATE_BG[state] ?? state : state;
}

const ZOD_ERROR_MAP_BG: Record<string, string> = {
  'Project name is required': 'Името на проекта е задължително.',
  'Project Name must be at least 2 characters.': 'Името на проекта трябва да съдържа поне 2 знака.',
  'Project Name must be 160 characters or fewer.': 'Името на проекта не може да надвишава 160 знака.',
  'Client organization is required': 'Организацията на клиента е задължителна.',
  'Client / Organization Name must be at least 2 characters.':
    'Името на клиента / организацията трябва да съдържа поне 2 знака.',
  'Client / Organization Name must be 160 characters or fewer.':
    'Името на клиента / организацията не може да надвишава 160 знака.',
  'Testing organization is required': 'Тестващата организация е задължителна.',
  'Testing Organization must be at least 2 characters.':
    'Тестващата организация трябва да съдържа поне 2 знака.',
  'Testing Organization must be 160 characters or fewer.':
    'Тестващата организация не може да надвишава 160 знака.',
  'Lead Penetration Tester must be at least 2 characters.':
    'Водещият пентестер трябва да съдържа поне 2 знака.',
  'Lead Penetration Tester must be 120 characters or fewer.':
    'Водещият пентестер не може да надвишава 120 знака.',
  'Client Representative must be 120 characters or fewer.':
    'Представителят на клиента не може да надвишава 120 знака.',
  'Project Description must be 4,000 characters or fewer.':
    'Описанието на проекта не може да надвишава 4 000 знака.',
  'Executive Summary must be 4,000 characters or fewer.':
    'Резюмето за ръководството не може да надвишава 4 000 знака.',
  'Enter a valid start date (YYYY-MM-DD).': 'Въведете валидна начална дата (ГГГГ-ММ-ДД).',
  'Enter a valid end date (YYYY-MM-DD).': 'Въведете валидна крайна дата (ГГГГ-ММ-ДД).',
  'Enter a valid approval date (YYYY-MM-DD).': 'Въведете валидна дата на одобрение (ГГГГ-ММ-ДД).',
  'Document Version is required.': 'Версията на документа е задължителна.',
  'Document Version must be 32 characters or fewer.':
    'Версията на документа не може да надвишава 32 знака.',
  'Version may only include letters, numbers, dots, underscores, or hyphens.':
    'Версията може да съдържа само букви, цифри, точки, долни черти или тирета.',
  'Project End Date cannot be earlier than Project Start Date.':
    'Крайната дата на проекта не може да бъде по-ранна от началната.',
  'End date cannot be earlier than start date': 'Крайната дата не може да бъде по-ранна от началната.',
  'Testing end date cannot precede start date': 'Крайната дата на тестване не може да предхожда началната.',
  'Testing end date cannot be earlier than testing start date.':
    'Крайната дата на тестване не може да бъде по-ранна от началната дата на тестване.',
  'Blackout end date cannot be earlier than start date.':
    'Крайната дата на периода на забрана не може да бъде по-ранна от началната.',
  'Window label is required.': 'Етикетът на прозореца е задължителен.',
  'Select at least one day for this window.': 'Изберете поне един ден за този прозорец.',
  'Use 24-hour HH:MM format.': 'Използвайте 24-часов формат ЧЧ:ММ.',
  'Start time and end time cannot be identical.': 'Началният и крайният час не могат да съвпадат.',
  'Blackout title is required.': 'Заглавието на периода на забрана е задължително.',
  'Permitted hours must be 120 characters or fewer.':
    'Разрешените часове не могат да надвишават 120 знака.',
  'Time zone is required.': 'Часовата зона е задължителна.',
  'Asset identifier is required.': 'Идентификаторът на актива е задължителен.',
  'Asset identifier must be 300 characters or fewer.':
    'Идентификаторът на актива не може да надвишава 300 знака.',
  'Asset identifier contains disallowed characters.':
    'Идентификаторът на актива съдържа неразрешени знаци.',
  'Invalid asset identifier format.': 'Невалиден формат на идентификатора на актива.',
  'Description must be 500 characters or fewer.': 'Описанието не може да надвишава 500 знака.',
  'Notes must be 500 characters or fewer.': 'Бележките не могат да надвишават 500 знака.',
  'Reason must be 500 characters or fewer.': 'Причината не може да надвишава 500 знака.',
  'Maximum of 250 in-scope entries supported.': 'Поддържат се максимум 250 записа в обхвата.',
  'Maximum of 250 out-of-scope entries supported.': 'Поддържат се максимум 250 записа извън обхвата.',
  'Enter a valid IPv4 (e.g. 203.0.113.10) or IPv6 address.':
    'Въведете валиден IPv4 (напр. 203.0.113.10) или IPv6 адрес.',
  'Enter a valid IPv4 address (e.g. 203.0.113.10).':
    'Въведете валиден IPv4 адрес (напр. 203.0.113.10).',
  'Enter a valid IPv6 address (e.g. 2001:db8::1).':
    'Въведете валиден IPv6 адрес (напр. 2001:db8::1).',
  'Enter a valid IPv4 range (e.g. 192.168.1.10-192.168.1.50 or 192.168.1.10-50).':
    'Въведете валиден IPv4 диапазон (напр. 192.168.1.10-192.168.1.50 или 192.168.1.10-50).',
  'Enter a valid CIDR block (e.g. 10.20.0.0/16 or 2001:db8::/32).':
    'Въведете валиден CIDR блок (напр. 10.20.0.0/16 или 2001:db8::/32).',
  'Enter a valid domain name without protocol or path (e.g. example.com).':
    'Въведете валидно домейн име без протокол или път (напр. example.com).',
  'Enter a valid subdomain (e.g. api.example.com or *.staging.example.com).':
    'Въведете валиден поддомейн (напр. api.example.com или *.staging.example.com).',
  'Enter a valid http:// or https:// URL without embedded credentials.':
    'Въведете валиден http:// или https:// URL без вградени удостоверителни данни.',
  'Enter a valid network identifier, domain, CIDR block, or IP range.':
    'Въведете валиден мрежови идентификатор, домейн, CIDR блок или IP диапазон.',
  'Enter at least 2 characters for the asset identifier.':
    'Въведете поне 2 знака за идентификатора на актива.',
  'Emergency contact name is required': 'Името на спешния контакт е задължително.',
  'Name must be 120 characters or fewer.': 'Името не може да надвишава 120 знака.',
  'Provide a valid email address': 'Въведете валиден имейл адрес.',
  'Enter a valid email address.': 'Въведете валиден имейл адрес.',
  'Enter a valid emergency contact email address.':
    'Въведете валиден имейл адрес на спешния контакт.',
  'Enter a valid phone number.': 'Въведете валиден телефонен номер.',
  'Enter a valid phone number (digits, +, spaces, parentheses, or hyphens).':
    'Въведете валиден телефонен номер (цифри, +, интервали, скоби или тирета).',
  'Provide either an emergency email or phone number': 'Посочете спешен имейл или телефонен номер.',
  'Name is required.': 'Името е задължително.',
  'Role is required.': 'Ролята е задължителна.',
  'Primary communication channel is required': 'Основният комуникационен канал е задължителен.',
  'You must confirm preparation authority before exporting final ROE documents':
    'Трябва да потвърдите правомощията си преди генериране на окончателни ROE документи.',
  'Vector must begin with "CVSS:4.0/".': 'Векторът трябва да започва с „CVSS:4.0/“.',
  'All 11 CVSS 4.0 base metrics (AV, AC, AT, PR, UI, VC, VI, VA, SC, SI, SA) are required.':
    'Всички 11 базови метрики на CVSS 4.0 (AV, AC, AT, PR, UI, VC, VI, VA, SC, SI, SA) са задължителни.',
  'Unable to parse CVSS 4.0 vector.': 'Невъзможно разчитане на CVSS 4.0 вектора.',
};

export function translateFormError(
  message: string | undefined,
  language: LanguageCode
): string | undefined {
  if (!message) return message;
  if (language === 'bg') {
    return ZOD_ERROR_MAP_BG[message] ?? message;
  }
  return message;
}
