import { PERSISTENT_LEGAL_NOTICE } from './beginnerCurriculum';
import type {
  AppNavSection,
  AuthorizationChecklistKey,
  EngagementAuthorizationStatus,
  LanguageCode,
} from '../types/platform';
import type { WizardStepId } from '../types/roe';

export interface OpenROETranslations {
  common: {
    resetAllData: string;
    cancel: string;
    clearAllData: string;
    untitled: string;
    untitledEngagement: string;
    createEngagement: string;
    createRoe: string;
    goToEngagements: string;
    selectOrCreateTitle: (moduleName: string) => string;
    active: string;
    select: string;
    open: string;
    findingsCountLabel: string;
    localTimePreview: string;
    optional: string;
    previous: string;
    saveChanges: string;
  };
  layout: {
    inMemoryNotice: string;
    beginnerMode: string;
    professionalMode: string;
    darkTheme: string;
    lightTheme: string;
    languageLabel: string;
    persistentLegalNotice: string;
    legalChecklistLink: string;
    footerLeft: string;
    footerRight: string;
    openMenuAria: string;
    closeMenuAria: string;
    activeEngagementAria: string;
    navGroups: {
      guidance: string;
      workspace: string;
      exports: string;
    };
    navItems: Record<AppNavSection, string>;
    authStatusLabels: Record<EngagementAuthorizationStatus, string>;
  };
  clearDialog: {
    title: string;
    description: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    guidedWorkflowBtn: (done: number, total: number) => string;
    beginnerBannerTag: string;
    beginnerBannerTitle: string;
    beginnerBannerBody: string;
    startGuidedWorkflow: string;
    legalChecklistBtn: string;
    quickActions: {
      createEngagement: string;
      legalAuthGuard: string;
      createRoe: string;
      addFinding: string;
      qualityChecker: string;
      generateReport: string;
    };
    metrics: {
      sessionEngagements: string;
      authorizedSub: (count: number) => string;
      documentedFindings: string;
      openConfirmedSub: (count: number) => string;
      remediationProgress: string;
      remediationSub: (remediated: number, pending: number) => string;
      documentsGenerated: string;
      documentsSub: string;
    };
    currentEngagementsTitle: string;
    currentEngagementsDesc: string;
    manageAll: string;
    emptyTitle: string;
    emptyDesc: string;
    createFirstEngagement: string;
    exploreGuide: string;
    tableHeaders: {
      id: string;
      project: string;
      authStatus: string;
      lifecycle: string;
      findings: string;
      action: string;
    };
    activeOpen: string;
    severityTitle: string;
    severityDesc: string;
    recentExportsTitle: string;
    recentExportsEmpty: string;
    safetyReminderTitle: string;
    safetyReminderBody: string;
  };
  settings: {
    title: string;
    subtitle: string;
    savedBanner: string;
    appearanceCardTitle: string;
    appearanceCardDesc: string;
    expModeLabel: string;
    expModeHint: string;
    expModeBeginnerOpt: string;
    expModeProOpt: string;
    themeLabel: string;
    darkRedThemeBtn: string;
    lightThemeBtn: string;
    languageLabel: string;
    languageHint: string;
    languageEnglishOpt: string;
    languageBulgarianOpt: string;
    defaultClassLabel: string;
    defaultTzLabel: string;
    defaultTzHint: string;
    applyTzToActiveBtn: (code: string) => string;
    appliedTzBanner: (tz: string, code: string) => string;
    defaultOrgLabel: string;
    defaultOrgHint: string;
    defaultOrgPlaceholder: string;
    dataMinCheckbox: string;
    scopeWarnCheckbox: string;
    modesCardTitle: string;
    modesCardDesc: string;
    beginnerExplainTitle: string;
    beginnerExplainBody: string;
    proExplainTitle: string;
    proExplainBody: string;
    privacyCardTitle: string;
    privacyCardDesc: string;
    privacyItems: Array<{ title: string; body: string }>;
    resetCardTitle: string;
    resetCardDesc: (engCount: number, docCount: number) => string;
    resetCardBody: string;
  };
  scheduleForm: {
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    timeZone: string;
    permittedDays: string;
    permittedHours: string;
    permittedHoursHint: string;
    permittedHoursPlaceholder: string;
    additionalWindowsTitle: string;
    additionalWindowsDesc: string;
    configuredCount: (count: number) => string;
    windowLabel: string;
    startTime: string;
    endTime: string;
    windowNotes: string;
    addWindow: string;
    blackoutTitle: string;
    blackoutDesc: string;
    blackoutTitleLabel: string;
    reasonImpact: string;
    addBlackout: string;
    maintenanceWindows: string;
    scheduledInterruptions: string;
    continueToEmergency: string;
  };
  guidedWorkflow: {
    badge: string;
    title: string;
    subtitle: string;
    previewChecklist: string;
    hidePreview: string;
    exportChecklist: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    referenceTitle: string;
    referenceBody: string;
    stagesCompleted: string;
    whatNext: string;
    jumpToStage: (num: number) => string;
    allComplete: string;
    unresolvedQuality: string;
    openQualityChecker: string;
    selectEngagementForQuality: string;
    stagesSidebarTitle: string;
    stagesSidebarSubBeginner: string;
    stagesSidebarSubPro: string;
    stageOf: (num: number, total: number) => string;
    statusLabel: string;
    whatMeans: string;
    whyMatters: string;
    requiredInfo: string;
    completionCriteria: string;
    checklistTitle: string;
    reopenStage: string;
    markComplete: string;
    notesLabel: string;
    notesPlaceholder: string;
    commonMistakes: string;
    recommendations: string;
    exampleDoc: string;
    prevStage: string;
    nextStage: string;
    stageTitlesBg: Record<string, string>;
  };
  legalGuidance: {
    badge: string;
    title: string;
    subtitle: string;
    noticeTitle: string;
    noticeSub: string;
    statusCardTitle: string;
    updateStatusLabel: string;
    cannotAuthorizeTitle: string;
    cannotAuthorizeDesc: string;
    mandatoryChecksTitle: string;
    fixBtn: string;
    checklistCardTitle: string;
    checklistCardDesc: string;
    needDetailsPrompt: string;
    scopeMgmtBtn: string;
    openRoeBtn: string;
    noEngTitle: string;
    noEngDesc: string;
    pillarsTitle: string;
    pillarsDesc: string;
    whyRequiredTitle: string;
    keyReqTitle: string;
    pitfallsTitle: string;
    authChecklistBg: Record<AuthorizationChecklistKey, string>;
    topicTitlesBg: Record<string, string>;
  };
  reportingAssistant: {
    badge: string;
    title: string;
    subtitle: string;
    openVulnEditor: string;
    openReportBuilder: string;
    refTitle: string;
    refBody: string;
    tabSections: string;
    tabFindings: string;
    sectionsListTitle: string;
    sectionsListDesc: string;
    sectionOf: (num: number, total: number) => string;
    configureBuilderBtn: string;
    purpose: string;
    audience: string;
    requiredInfo: string;
    writingInstructions: string;
    exampleStructure: string;
    commonMistakes: string;
    qualityChecklistTitle: string;
    goodPractice: string;
    commonMistake: string;
  };
  qualityChecker: {
    badge: string;
    title: string;
    subtitle: (code: string, name: string) => string;
    noEngDesc: string;
    openReportsBtn: string;
    blockingTitle: string;
    blockingSub: string;
    warningsTitle: string;
    warningsSub: string;
    infoTitle: string;
    infoSub: string;
    readinessTitle: string;
    cleanSignOff: string;
    actionRequired: string;
    allClearTitle: string;
    allClearBody: string;
    filterAll: string;
    filterBlocking: string;
    filterWarning: string;
    filterInfo: string;
    findingsCardTitle: (count: number) => string;
    findingsCardDesc: string;
    noMatchingIssues: string;
    howToResolve: string;
    resolveBtn: string;
  };
  modules: {
    engagementsTitle: string;
    engagementsDesc: string;
    createEngTitle: string;
    editEngTitle: string;
    roeNoEngDesc: string;
    roeBeginnerTipTitle: string;
    roeBeginnerTipBody: string;
    roeToolbarNotice: string;
    resetRoeDraft: string;
    clearRoeData: string;
    documentSections: string;
    stepOf: (num: number, total: number, pct: number) => string;
    errorsLabel: (count: number) => string;
    warningsLabel: (count: number) => string;
    wizardStepsBg: Record<WizardStepId, string>;
    scopeTitle: (code: string) => string;
    scopeNoEngDesc: string;
    vulnNoEngDesc: string;
    riskTitle: (code: string) => string;
    riskNoEngDesc: string;
    reportsTitle: (code: string) => string;
    reportsNoEngDesc: string;
    retestTitle: (code: string) => string;
    retestNoEngDesc: string;
    docCenterTitle: (code: string) => string;
    docCenterDesc: string;
    docCenterNoEngDesc: string;
  };
}

const EN_TRANSLATIONS: OpenROETranslations = {
  common: {
    resetAllData: 'Reset All Data',
    cancel: 'Cancel',
    clearAllData: 'Clear All Data',
    untitled: 'Untitled',
    untitledEngagement: 'Untitled Engagement',
    createEngagement: 'Create Engagement',
    createRoe: 'Create ROE',
    goToEngagements: 'Go to Engagements',
    selectOrCreateTitle: (moduleName) => `Select or Create an Engagement for ${moduleName}`,
    active: 'Active',
    select: 'Select',
    open: 'Open',
    findingsCountLabel: 'findings',
    localTimePreview: 'Current local time in zone',
    optional: 'Optional',
    previous: 'Previous',
    saveChanges: 'Save Changes',
  },
  layout: {
    inMemoryNotice: 'In-memory browser workspace only. No server storage, cookies, or tracking.',
    beginnerMode: 'Beginner Mode',
    professionalMode: 'Professional Mode',
    darkTheme: 'Dark',
    lightTheme: 'Light',
    languageLabel: 'Interface Language',
    persistentLegalNotice: PERSISTENT_LEGAL_NOTICE,
    legalChecklistLink: 'Legal Checklist →',
    footerLeft:
      'Pharos · Penetration Testing Documentation Platform · Ephemeral In-Memory Workspace',
    footerRight:
      'Generated downloads are stored locally by you outside temporary app memory.',
    openMenuAria: 'Open navigation menu',
    closeMenuAria: 'Close navigation menu',
    activeEngagementAria: 'Active Engagement',
    navGroups: {
      guidance: 'Guidance & Validation',
      workspace: 'Engagement Workspace',
      exports: 'Exports & Preferences',
    },
    navItems: {
      dashboard: 'Dashboard',
      'guided-workflow': 'Guided Workflow',
      'legal-guidance': 'Legal & Authorization',
      'authorization-governance': 'Auth Governance',
      'reporting-assistant': 'Reporting Assistant',
      'quality-checker': 'Quality Checker',
      engagements: 'Engagements',
      'roe-generator': 'ROE Generator',
      'scope-management': 'Scope Management',
      vulnerabilities: 'Vulnerability Management',
      'risk-assessment': 'Risk Assessment',
      'pentest-reports': 'Pentest Reports',
      retesting: 'Retesting',
      'document-center': 'Document Center',
      settings: 'Settings',
    },
    authStatusLabels: {
      'Not Authorized': 'Not Authorized',
      'Authorization Pending': 'Authorization Pending',
      Authorized: 'Authorized',
      Suspended: 'Suspended',
      Completed: 'Completed',
    },
  },
  clearDialog: {
    title: 'Reset All Session Data?',
    description:
      'This immediately erases all engagements, Rules of Engagement entries, scope definitions, vulnerability findings, evidence artifacts, retesting logs, and report configurations from browser memory. Because no persistent storage is used, cleared data cannot be recovered.',
  },
  dashboard: {
    title: 'Pharos Security Operations Workspace',
    subtitle:
      'Ephemeral penetration testing documentation, authorization governance, CVSS 4.0 tracking, and local report generation.',
    guidedWorkflowBtn: (done, total) => `Guided Workflow (${done}/${total})`,
    beginnerBannerTag: 'Beginner Mode Active · Guided Documentation Path',
    beginnerBannerTitle:
      'New to Penetration Testing Documentation? Follow the 13-Stage Workflow',
    beginnerBannerBody:
      'Start by learning client authorization requirements, verifying mandatory ROE sign-off gates, defining authorized target scope, documenting findings with root causes and CVSS 4.0, and validating your final report with the Quality Checker.',
    startGuidedWorkflow: 'Start Guided Workflow',
    legalChecklistBtn: 'Legal Checklist',
    quickActions: {
      createEngagement: 'Create Engagement',
      legalAuthGuard: 'Legal & Auth Guard',
      createRoe: 'Create ROE',
      addFinding: 'Add Finding',
      qualityChecker: 'Quality Checker',
      generateReport: 'Generate Report',
    },
    metrics: {
      sessionEngagements: 'Session Engagements',
      authorizedSub: (count) => `${count} authorized`,
      documentedFindings: 'Documented Findings',
      openConfirmedSub: (count) => `${count} open / confirmed`,
      remediationProgress: 'Remediation Progress',
      remediationSub: (rem, pend) => `${rem} remediated · ${pend} pending retest`,
      documentsGenerated: 'Documents Generated',
      documentsSub: 'Local PDF & DOCX exports this session',
    },
    currentEngagementsTitle: 'Current Engagements',
    currentEngagementsDesc:
      'All engagement records reside strictly in browser memory for this session.',
    manageAll: 'Manage All',
    emptyTitle: 'No engagements created in this session yet',
    emptyDesc:
      'Create your first engagement to prepare Rules of Engagement, confirm written authorization, manage scope, document CVSS 4.0 findings, and export reports.',
    createFirstEngagement: 'Create First Engagement',
    exploreGuide: 'Explore 13-Stage Guide',
    tableHeaders: {
      id: 'ID',
      project: 'Project',
      authStatus: 'Auth Status',
      lifecycle: 'Lifecycle',
      findings: 'Findings',
      action: 'Action',
    },
    activeOpen: 'Active · Open',
    severityTitle: 'Severity Distribution',
    severityDesc: 'Live counts across all documented findings in this session.',
    recentExportsTitle: 'Recent Session Exports',
    recentExportsEmpty: 'No PDF or DOCX files exported yet in this session.',
    safetyReminderTitle: 'Authorization & Operational Safety Reminder',
    safetyReminderBody:
      'Pharos is strictly an offline documentation and assessment management workspace. It performs zero network scans or probes. Always secure signed written authorization before testing any asset.',
  },
  settings: {
    title: 'Session Settings, Workspace Mode & Privacy Controls',
    subtitle:
      'Switch between Beginner and Professional modes, toggle Dark/Light themes, select interface language, and configure session-only defaults without altering active engagement records.',
    savedBanner: 'Session preferences updated in browser memory.',
    appearanceCardTitle: 'Experience Mode, Language & Appearance',
    appearanceCardDesc:
      'Switching modes, themes, or language preserves all active engagement data in memory.',
    expModeLabel: 'Workflow Experience Mode',
    expModeHint:
      'Beginner Mode shows contextual guides, checklists, and field tips; Professional Mode stays streamlined.',
    expModeBeginnerOpt: 'Beginner Mode (Guided explanations, tips & examples)',
    expModeProOpt: 'Professional Mode (Streamlined direct workspace)',
    themeLabel: 'Interface Theme',
    darkRedThemeBtn: 'Dark Purple Theme',
    lightThemeBtn: 'Light Theme',
    languageLabel: 'Interface Language',
    languageHint:
      'Switch the interface between English and Bulgarian without resetting session data.',
    languageEnglishOpt: 'English (EN)',
    languageBulgarianOpt: 'Български / Bulgarian (BG)',
    defaultClassLabel: 'Default Document Classification',
    defaultTzLabel: 'Default Testing Schedule Time Zone',
    defaultTzHint:
      'Pre-fills ROE Step 5 Testing Schedule time zone (includes EU Europe/Sofia EET/EEST).',
    applyTzToActiveBtn: (code) => `Apply Time Zone to Active Engagement (${code})`,
    appliedTzBanner: (tz, code) =>
      `Updated schedule time zone to ${tz} for active engagement ${code}.`,
    defaultOrgLabel: 'Default Testing Organization',
    defaultOrgHint: 'Pre-fills Testing Organization for new engagements.',
    defaultOrgPlaceholder: 'e.g. CipherGuard Security Consulting',
    dataMinCheckbox:
      'Enforce Data Minimization in ROE Data Handling rules by default for new engagements',
    scopeWarnCheckbox:
      'Warn when documented findings reference assets outside authorized In-Scope definitions',
    modesCardTitle: 'Beginner vs. Professional Mode',
    modesCardDesc: 'Choose the level of instructional guidance displayed across modules.',
    beginnerExplainTitle: 'Beginner Mode:',
    beginnerExplainBody:
      'Shows step-by-step explanations, reporting field tips, common mistake reminders, and Guided Workflow progress nudges.',
    proExplainTitle: 'Professional Mode:',
    proExplainBody:
      'Hides verbose tutorial callouts while keeping full access to Guided Workflow, Legal Guidance, Reporting Assistant, and Quality Checker from the sidebar.',
    privacyCardTitle: 'Zero-Persistence Architecture Guarantees',
    privacyCardDesc:
      'Runtime verification of client-side security and data handling controls.',
    privacyItems: [
      {
        title: 'In-Memory Only:',
        body: 'Engagements, scope, findings, evidence, retests, and logs reside strictly in React component state.',
      },
      {
        title: 'Zero Browser Storage:',
        body: 'No databases, cookies, or persistent web storage APIs are used for engagement data.',
      },
      {
        title: 'Evidence Signature Inspection:',
        body: 'Uploaded artifacts are checked by magic bytes (PNG, JPEG, WebP, TXT/LOG) and size limits; SVG/HTML/scripts are rejected.',
      },
      {
        title: 'Offline Operation:',
        body: 'Zero external network requests, scanners, analytics, or AI API calls.',
      },
    ],
    resetCardTitle: 'Reset Session Memory',
    resetCardDesc: (engCount, docCount) =>
      `Currently holding ${engCount} engagement(s) and ${docCount} export log entry(ies) in temporary memory.`,
    resetCardBody:
      'Clearing session data permanently discards all engagements, ROE entries, findings, evidence, and retest records from memory. Downloaded PDF/DOCX files on your computer are unaffected.',
  },
  scheduleForm: {
    title: '05. Testing Schedule',
    description:
      'Define authorized testing dates, daily testing windows, time zone (including EU Europe/Sofia), maintenance windows, and mandatory blackout periods.',
    startDate: 'Testing Start Date',
    endDate: 'Testing End Date',
    timeZone: 'Time Zone',
    permittedDays: 'Permitted Testing Days',
    permittedHours: 'Permitted Testing Hours',
    permittedHoursHint: 'e.g. 09:00 - 17:00 EET/EEST or 09:00 - 17:00 UTC',
    permittedHoursPlaceholder: 'e.g. 09:00 - 17:00 EET (Europe/Sofia Business Hours)',
    additionalWindowsTitle: 'Additional Testing Windows',
    additionalWindowsDesc:
      'Add separate windows for off-peak active testing, intrusive checks, or phased execution.',
    configuredCount: (count) => `${count} configured`,
    windowLabel: 'Window Label',
    startTime: 'Start Time (24h)',
    endTime: 'End Time (24h)',
    windowNotes: 'Window Notes',
    addWindow: 'Add Window',
    blackoutTitle: 'Blackout Periods',
    blackoutDesc:
      'Dates during which all testing must pause (e.g. payroll runs, peak traffic events, freeze windows).',
    blackoutTitleLabel: 'Blackout Title',
    reasonImpact: 'Reason / Impact',
    addBlackout: 'Add Blackout',
    maintenanceWindows: 'Maintenance Windows',
    scheduledInterruptions: 'Scheduled Testing Interruptions',
    continueToEmergency: 'Continue to Emergency Procedures',
  },
  guidedWorkflow: {
    badge: 'Beginner Mode · 13-Stage Guided Workflow',
    title: 'Guided Penetration Testing Workflow',
    subtitle:
      'Step-by-step educational workflow covering authorization, Rules of Engagement, scope verification, testing documentation, CVSS 4.0 scoring, reporting, retesting, and engagement closure.',
    previewChecklist: 'Preview Checklist',
    hidePreview: 'Hide Checklist Preview',
    exportChecklist: 'Export Completeness Checklist (.txt)',
    disclaimerTitle:
      'Documentation Progress Is Not Proof of Testing or Legal Authorization',
    disclaimerBody:
      'Completing workflow stages or checklists tracks documentation readiness only—it does not prove a technical penetration test was executed.',
    referenceTitle: 'Reading in Reference Mode',
    referenceBody:
      'Create or select an engagement to save checklist progress, stage notes, and live authorization status in session memory.',
    stagesCompleted: 'Workflow Stages Completed',
    whatNext: 'What To Complete Next',
    jumpToStage: (num) => `Jump to Stage ${num} →`,
    allComplete: 'All 13 documentation stages marked complete.',
    unresolvedQuality: 'Unresolved Quality Issues',
    openQualityChecker: 'Open Documentation Quality Checker →',
    selectEngagementForQuality: 'Select an engagement to run live quality checks.',
    stagesSidebarTitle: '13 Engagement Stages',
    stagesSidebarSubBeginner:
      'Beginner guidance active — follow sequentially or review any stage.',
    stagesSidebarSubPro: 'Compact stage overview',
    stageOf: (num, total) => `Stage ${num} of ${total}`,
    statusLabel: 'Status',
    whatMeans: 'What This Stage Means',
    whyMatters: 'Why It Matters',
    requiredInfo: 'Required Information & Documents',
    completionCriteria: 'Completion Criteria',
    checklistTitle: 'Step-by-Step Documentation Checklist',
    reopenStage: 'Reopen Stage',
    markComplete: 'Mark Documentation Stage Complete',
    notesLabel: 'Stage Working Notes (In-Memory Session Only)',
    notesPlaceholder:
      'Record preparation reminders, authorization verification details, or blocker notes...',
    commonMistakes: 'Common Beginner Mistakes',
    recommendations: 'Professional Recommendations',
    exampleDoc: 'Illustrative Documentation Example',
    prevStage: 'Previous Stage',
    nextStage: 'Next Stage',
    stageTitlesBg: {},
  },
  legalGuidance: {
    badge: 'Legal & Compliance Guidance · Mandatory Authorization Guard',
    title: 'Client Authorization & Legal Requirements',
    subtitle:
      'Verify written authorization, scope boundaries, third-party restrictions, emergency contacts, and data handling rules before initiating any assessment activity.',
    noticeTitle: 'Mandatory Authorization Notice (Not Legal Advice)',
    noticeSub:
      'Blank fields are never interpreted as permission. Pharos blocks marking an engagement as "Authorized" until mandatory written authorization metadata and checklist confirmations are complete.',
    statusCardTitle: 'Engagement Authorization Status',
    updateStatusLabel: 'Update Authorization Status',
    cannotAuthorizeTitle: 'Cannot Mark Engagement as Authorized',
    cannotAuthorizeDesc:
      'Complete the following mandatory authorization prerequisites first:',
    mandatoryChecksTitle: 'Mandatory Field Verification',
    fixBtn: 'Fix',
    checklistCardTitle: 'Mandatory Authorization Sign-Off Checklist',
    checklistCardDesc:
      'All 7 confirmations must be explicitly verified before changing status to "Authorized". Unchecking an item automatically revokes "Authorized" status back to "Authorization Pending".',
    needDetailsPrompt: 'Need to enter client statement, emergency contacts, or dates?',
    scopeMgmtBtn: 'Scope Management',
    openRoeBtn: 'Open ROE Generator',
    noEngTitle: 'No Active Engagement Selected',
    noEngDesc:
      'You can review all 12 legal compliance topics below. Create or select an engagement to manage live authorization status and checklist gates.',
    pillarsTitle: '12 Legal & Compliance Pillars',
    pillarsDesc: 'Select a topic to inspect requirements & pitfalls.',
    whyRequiredTitle: 'Why This Is Mandatory',
    keyReqTitle: 'Key Documentation Requirements',
    pitfallsTitle: 'Pitfalls to Avoid',
    authChecklistBg: {
      writtenAuthorizationSigned:
        'Signed written authorization (SOW / MSA / Authorization Letter) obtained from asset owner',
      authorizedRepConfirmed:
        'Authorized client representative identity and sign-off authority verified',
      scopeBoundariesVerified:
        'Authorized in-scope IP ranges, domains, and applications explicitly confirmed',
      outOfScopeConfirmed:
        'Out-of-scope and third-party infrastructure exclusions verified and documented',
      testingWindowsApproved:
        'Approved testing dates, permitted hours, and blackout periods confirmed',
      emergencyContactsVerified:
        'Direct emergency contact and escalation stop procedures verified',
      dataHandlingAgreed:
        'Confidentiality, evidence minimization, retention, and destruction rules agreed',
    },
    topicTitlesBg: {},
  },
  reportingAssistant: {
    badge: 'Beginner-Friendly Reporting Assistant',
    title: 'Penetration Testing Report & Finding Writing Guide',
    subtitle:
      'Learn how to structure all 11 penetration testing report sections and write clear, reproducible, evidence-backed findings across all 14 documentation fields.',
    openVulnEditor: 'Open Vulnerability Editor',
    openReportBuilder: 'Open Report Builder',
    refTitle: 'Reference Mode',
    refBody:
      'All reporting instructions and finding field guides are available immediately. Select or create an engagement to check off section quality items in memory.',
    tabSections: '11 Report Sections Guide',
    tabFindings: '14 Finding Fields Reference',
    sectionsListTitle: 'Report Sections (11)',
    sectionsListDesc: 'Click a section to study writing standards & checklist.',
    sectionOf: (num, total) => `Report Section ${num} of ${total}`,
    configureBuilderBtn: 'Configure in Report Builder',
    purpose: 'Purpose',
    audience: 'Intended Audience',
    requiredInfo: 'Required Information',
    writingInstructions: 'Writing Instructions',
    exampleStructure: 'Illustrative Example Structure',
    commonMistakes: 'Common Mistakes to Avoid',
    qualityChecklistTitle: 'Section Quality Review Checklist',
    goodPractice: 'Good Practice:',
    commonMistake: 'Common Mistake:',
  },
  qualityChecker: {
    badge: 'Compliance & Documentation Validation',
    title: 'Documentation Quality Checker',
    subtitle: (code, name) =>
      `Read-only diagnostic review for ${code} (${name}). Pharos flags issues without silently modifying your entries.`,
    noEngDesc:
      'Select or create an engagement to validate authorization completeness, scope conflicts, CVSS 4.0 consistency, finding metadata, evidence descriptions, retest verification, and report claims.',
    openReportsBtn: 'Open Pentest Reports',
    blockingTitle: 'Blocking Errors',
    blockingSub: 'Must be resolved prior to sign-off',
    warningsTitle: 'Warnings',
    warningsSub: 'Quality or consistency gaps',
    infoTitle: 'Informational',
    infoSub: 'Best-practice documentation reminders',
    readinessTitle: 'Documentation Readiness',
    cleanSignOff: 'Zero Blocking Errors',
    actionRequired: 'Action Required',
    allClearTitle: 'No Blocking Errors or Warnings Found',
    allClearBody:
      'Engagement authorization, scope boundaries, findings, CVSS 4.0 vectors, evidence captions, retests, and report narratives pass automated quality checks.',
    filterAll: 'All',
    filterBlocking: 'Blocking Error',
    filterWarning: 'Warning',
    filterInfo: 'Informational',
    findingsCardTitle: (count) => `Validation Findings (${count})`,
    findingsCardDesc:
      'Checks cover authorization, scope exclusions, out-of-scope findings, missing root cause/remediation, CVSS 4.0 vector validity, finding IDs, evidence descriptions, retest records, contradictory dates/statuses, and unsupported report claims.',
    noMatchingIssues: 'No issues match the selected filter.',
    howToResolve: 'How to resolve:',
    resolveBtn: 'Resolve in Module',
  },
  modules: {
    engagementsTitle: 'Engagement Management',
    engagementsDesc:
      'Create and manage multiple penetration testing engagements in browser memory. Each engagement maintains its own authorization gate, ROE, scope, findings, evidence, and reports.',
    createEngTitle: 'Create New Engagement',
    editEngTitle: 'Edit Engagement',
    roeNoEngDesc:
      'Each engagement maintains its own Rules of Engagement document. Create or select an engagement to configure ROE rules, schedules, and approvals.',
    roeBeginnerTipTitle: 'Beginner Mode Tip — Rules of Engagement (Stage 3)',
    roeBeginnerTipBody:
      'Leave high-impact activities as Prohibited unless explicitly approved in writing. After completing Step 9 (Authorization), confirm the 7-item Legal & Authorization checklist before marking the engagement Authorized.',
    roeToolbarNotice:
      'Memory-only workspace · Refreshing or closing this tab clears all entered data.',
    resetRoeDraft: 'Reset ROE Draft',
    clearRoeData: 'Clear ROE Data',
    documentSections: 'Document Sections',
    stepOf: (num, total, pct) => `Step ${num} of ${total} · ${pct}%`,
    errorsLabel: (count) => `${count} ${count === 1 ? 'Error' : 'Errors'}`,
    warningsLabel: (count) => `${count} ${count === 1 ? 'Warning' : 'Warnings'}`,
    wizardStepsBg: {
      'project-info': 'Информация за проекта',
      scope: 'Определяне на обхвата',
      methodology: 'Методология',
      rules: 'Правила и ограничения',
      schedule: 'График на тестване',
      emergency: 'Спешни процедури',
      communication: 'Комуникационен план',
      'data-handling': 'Обработка на данни',
      authorization: 'Оторизация',
      review: 'Преглед и генериране',
    },
    scopeTitle: (code) => `Scope Management · ${code}`,
    scopeNoEngDesc:
      'Scope assets belong to a specific engagement and synchronize directly with its Rules of Engagement and Pentest Reports.',
    vulnNoEngDesc:
      'Select or create an engagement to document findings, calculate CVSS 4.0 scores, apply example templates, and attach validated evidence.',
    riskTitle: (code) => `Risk Assessment · ${code}`,
    riskNoEngDesc:
      'Select or create an engagement to inspect severity distributions, the Impact vs. Likelihood matrix, and remediation priority queues.',
    reportsTitle: (code) => `Penetration Testing Report Generator · ${code}`,
    reportsNoEngDesc:
      'Select or create an engagement to configure report templates, select findings and evidence, preview the 19-section report, and export PDF or DOCX.',
    retestTitle: (code) => `Retesting & Remediation Verification · ${code}`,
    retestNoEngDesc:
      'Select or create an engagement to log verification retests, update finding statuses, and maintain a chronological remediation audit history.',
    docCenterTitle: (code) => `Document Center · ${code}`,
    docCenterDesc:
      'Generate, preview, and download formal Rules of Engagement and assessment deliverables directly in browser memory.',
    docCenterNoEngDesc:
      'Select or create an engagement to preview and locally export Rules of Engagement, Penetration Testing Reports, Executive Summaries, Technical Findings, Retesting Reports, and Remediation Summaries.',
  },
};

const BG_TRANSLATIONS: OpenROETranslations = {
  common: {
    resetAllData: 'Изчисти всички данни',
    cancel: 'Отказ',
    clearAllData: 'Изтрий всички данни',
    untitled: 'Без име',
    untitledEngagement: 'Ангажимент без име',
    createEngagement: 'Създай ангажимент',
    createRoe: 'Създай ROE',
    goToEngagements: 'Към ангажиментите',
    selectOrCreateTitle: (moduleName) => `Изберете или създайте ангажимент за „${moduleName}“`,
    active: 'Активен',
    select: 'Избери',
    open: 'Отвори',
    findingsCountLabel: 'находки',
    localTimePreview: 'Текущо местно време в зоната',
    optional: 'Незадължително',
    previous: 'Назад',
    saveChanges: 'Запази промените',
  },
  layout: {
    inMemoryNotice:
      'Работна среда само в паметта на браузъра. Без сървърно съхранение, бисквитки или проследяване.',
    beginnerMode: 'Режим за начинаещи',
    professionalMode: 'Професионален режим',
    darkTheme: 'Тъмна',
    lightTheme: 'Светла',
    languageLabel: 'Език на интерфейса',
    persistentLegalNotice:
      'Извършвайте тестове за сигурност само на системи, за които имате изрично писмено разрешение. Pharos предоставя помощ за документация и не дава сама по себе си правна оторизация.',
    legalChecklistLink: 'Правен списък →',
    footerLeft:
      'Pharos · Платформа за документация при тестове за проникване · Временна среда в паметта',
    footerRight:
      'Генерираните файлове се запазват локално от вас извън временната памет на приложението.',
    openMenuAria: 'Отвори навигационното меню',
    closeMenuAria: 'Затвори навигационното меню',
    activeEngagementAria: 'Активен ангажимент',
    navGroups: {
      guidance: 'Насоки и валидация',
      workspace: 'Работна среда на ангажимента',
      exports: 'Експорти и настройки',
    },
    navItems: {
      dashboard: 'Табло',
      'guided-workflow': 'Насочван процес',
      'legal-guidance': 'Право и оторизация',
      'authorization-governance': 'Управление на оторизации',
      'reporting-assistant': 'Помощник за доклади',
      'quality-checker': 'Проверка на качеството',
      engagements: 'Ангажименти',
      'roe-generator': 'ROE генератор',
      'scope-management': 'Управление на обхвата',
      vulnerabilities: 'Управление на уязвимости',
      'risk-assessment': 'Оценка на риска',
      'pentest-reports': 'Пентест доклади',
      retesting: 'Повторно тестване',
      'document-center': 'Документен център',
      settings: 'Настройки',
    },
    authStatusLabels: {
      'Not Authorized': 'Неоторизиран',
      'Authorization Pending': 'Чакаща оторизация',
      Authorized: 'Оторизиран',
      Suspended: 'Спрян',
      Completed: 'Завършен',
    },
  },
  clearDialog: {
    title: 'Изчистване на всички сесийни данни?',
    description:
      'Това незабавно изтрива всички ангажименти, Rules of Engagement записи, дефиниции на обхвата, уязвимости, доказателства, логове за повторно тестване и конфигурации на доклади от паметта на браузъра. Тъй като не се използва постоянно съхранение, изчистените данни не могат да бъдат възстановени.',
  },
  dashboard: {
    title: 'Pharos Работно пространство за киберсигурност',
    subtitle:
      'Временна документация за тестове за проникване, управление на оторизации, CVSS 4.0 оценка и локално генериране на доклади.',
    guidedWorkflowBtn: (done, total) => `Насочван процес (${done}/${total})`,
    beginnerBannerTag: 'Активен режим за начинаещи · Насочван път за документация',
    beginnerBannerTitle:
      'Нови сте в документацията за пентест? Следвайте процеса от 13 етапа',
    beginnerBannerBody:
      'Започнете с изискванията за клиентска оторизация, проверете задължителните ROE стъпки, дефинирайте разрешения обхват, документирайте находките с първопричини и CVSS 4.0 и валидирайте финалния доклад чрез Проверката на качеството.',
    startGuidedWorkflow: 'Стартирай насочван процес',
    legalChecklistBtn: 'Правен списък',
    quickActions: {
      createEngagement: 'Създай ангажимент',
      legalAuthGuard: 'Правна защита и статус',
      createRoe: 'Създай ROE',
      addFinding: 'Добави уязвимост',
      qualityChecker: 'Проверка на качеството',
      generateReport: 'Генерирай доклад',
    },
    metrics: {
      sessionEngagements: 'Сесийни ангажименти',
      authorizedSub: (count) => `${count} оторизирани`,
      documentedFindings: 'Документирани находки',
      openConfirmedSub: (count) => `${count} отворени / потвърдени`,
      remediationProgress: 'Прогрес по отстраняване',
      remediationSub: (rem, pend) => `${rem} отстранени · ${pend} чакат повторен тест`,
      documentsGenerated: 'Генерирани документи',
      documentsSub: 'Локални PDF и DOCX експорти в тази сесия',
    },
    currentEngagementsTitle: 'Текущи ангажименти',
    currentEngagementsDesc:
      'Всички записи за ангажименти се съхраняват единствено в паметта на браузъра за текущата сесия.',
    manageAll: 'Управление на всички',
    emptyTitle: 'Все още няма създадени ангажименти в тази сесия',
    emptyDesc:
      'Създайте първия си ангажимент, за да подготвите Rules of Engagement, да потвърдите писмената оторизация, да управлявате обхвата, да документирате CVSS 4.0 находки и да експортирате доклади.',
    createFirstEngagement: 'Създай първи ангажимент',
    exploreGuide: 'Разгледай 13-те етапа',
    tableHeaders: {
      id: 'Код',
      project: 'Проект',
      authStatus: 'Оторизация',
      lifecycle: 'Статус',
      findings: 'Находки',
      action: 'Действие',
    },
    activeOpen: 'Активен · Отвори',
    severityTitle: 'Разпределение по критичност',
    severityDesc: 'Текущ брой на всички документирани находки в сесията.',
    recentExportsTitle: 'Последни сесийни експорти',
    recentExportsEmpty: 'Все още няма експортирани PDF или DOCX файлове в тази сесия.',
    safetyReminderTitle: 'Напомняне за оторизация и оперативна безопасност',
    safetyReminderBody:
      'Pharos е изцяло офлайн работно пространство за документация и управление на оценки. Приложението не извършва мрежови сканирания или атаки. Винаги осигурявайте подписано писмено разрешение преди тестване.',
  },
  settings: {
    title: 'Сесийни настройки, режим на работа и поверителност',
    subtitle:
      'Превключвайте между режим за начинаещи и професионален режим, сменяйте тъмна/светла тема, изберете език на интерфейса и задавайте настройки по подразбиране без загуба на активните данни.',
    savedBanner: 'Сесийните предпочитания са обновени в паметта на браузъра.',
    appearanceCardTitle: 'Режим на работа, език и изглед',
    appearanceCardDesc:
      'Смяната на режима, темата или езика запазва всички активни данни на ангажиментите в паметта.',
    expModeLabel: 'Режим на работния процес',
    expModeHint:
      'Режимът за начинаещи показва контекстни насоки, списъци и съвети; Професионалният режим е компактен.',
    expModeBeginnerOpt: 'Режим за начинаещи (Обяснения, съвети и примери)',
    expModeProOpt: 'Професионален режим (Директна работна среда)',
    themeLabel: 'Тема на интерфейса',
    darkRedThemeBtn: 'Тъмна лилава тема',
    lightThemeBtn: 'Светла тема',
    languageLabel: 'Език на интерфейса',
    languageHint:
      'Превключвайте интерфейса между английски и български език по всяко време без загуба на данни.',
    languageEnglishOpt: 'English / Английски (EN)',
    languageBulgarianOpt: 'Български (BG)',
    defaultClassLabel: 'Класификация на документите по подразбиране',
    defaultTzLabel: 'Часова зона по подразбиране за графика на тестване',
    defaultTzHint:
      'Попълва предварително часовата зона в ROE Стъпка 5 (включва ЕС часова зона Europe/Sofia EET/EEST).',
    applyTzToActiveBtn: (code) => `Приложи часовата зона към активния ангажимент (${code})`,
    appliedTzBanner: (tz, code) =>
      `Часовата зона на графика беше обновена на ${tz} за активен ангажимент ${code}.`,
    defaultOrgLabel: 'Тестваща организация по подразбиране',
    defaultOrgHint: 'Попълва автоматично тестващата организация при нови ангажименти.',
    defaultOrgPlaceholder: 'напр. СайбърГард Консултинг ЕООД',
    dataMinCheckbox:
      'Прилагай минимизиране на данните в правилата за обработка на данни на ROE по подразбиране',
    scopeWarnCheckbox:
      'Предупреждавай, когато документирани находки засягат активи извън разрешения обхват',
    modesCardTitle: 'Режим за начинаещи срещу Професионален режим',
    modesCardDesc: 'Изберете нивото на обучителни насоки, показвани в модулите.',
    beginnerExplainTitle: 'Режим за начинаещи:',
    beginnerExplainBody:
      'Показва обяснения стъпка по стъпка, съвети за попълване на полета, предупреждения за чести грешки и индикатори за напредък.',
    proExplainTitle: 'Професионален режим:',
    proExplainBody:
      'Скрива подробните обучителни карета, като запазва пълен достъп до Насочвания процес, Правните насоки, Помощника за доклади и Проверката на качеството.',
    privacyCardTitle: 'Гаранции за архитектура без постоянно съхранение',
    privacyCardDesc:
      'Проверка в реално време на клиентските контроли за сигурност и поверителност.',
    privacyItems: [
      {
        title: 'Само в оперативната памет:',
        body: 'Ангажименти, обхват, уязвимости, доказателства, повторни тестове и логове остават единствено в състоянието на React.',
      },
      {
        title: 'Без локално съхранение в браузъра:',
        body: 'Не се използват бази данни, бисквитки (cookies) или постоянни уеб хранилища за данни на ангажиментите.',
      },
      {
        title: 'Инспекция на сигнатури на доказателства:',
        body: 'Качените файлове се проверяват по магически байтове (PNG, JPEG, WebP, TXT/LOG) и размер; SVG/HTML/скриптове се отхвърлят.',
      },
      {
        title: 'Напълно офлайн работа:',
        body: 'Нула външни мрежови заявки, скенери, телеметрия или AI API извиквания.',
      },
    ],
    resetCardTitle: 'Изчистване на сесийната памет',
    resetCardDesc: (engCount, docCount) =>
      `В момента се съхраняват ${engCount} ангажимент(а) и ${docCount} записа за експорт във временната памет.`,
    resetCardBody:
      'Изчистването на сесийните данни премахва безвъзвратно всички ангажименти, ROE записи, находки, доказателства и повторни тестове от паметта. Вече изтеглените PDF/DOCX файлове на компютъра ви не се засягат.',
  },
  scheduleForm: {
    title: '05. График на тестване',
    description:
      'Дефинирайте разрешени дати за тестване, дневни прозорци, часова зона (включително ЕС Europe/Sofia), прозорци за поддръжка и задължителни периоди на забрана.',
    startDate: 'Начална дата на тестване',
    endDate: 'Крайна дата на тестване',
    timeZone: 'Часова зона',
    permittedDays: 'Разрешени дни за тестване',
    permittedHours: 'Разрешени часове за тестване',
    permittedHoursHint: 'напр. 09:00 - 17:00 EET/EEST или 22:00 - 04:00 местно време',
    permittedHoursPlaceholder: 'напр. 09:00 - 17:00 EET (Europe/Sofia работно време)',
    additionalWindowsTitle: 'Допълнителни прозорци за тестване',
    additionalWindowsDesc:
      'Добавете отделни часови прозорци за активно тестване извън пикови часове или поетапно изпълнение.',
    configuredCount: (count) => `${count} конфигурирани`,
    windowLabel: 'Име на прозореца',
    startTime: 'Начален час (24ч)',
    endTime: 'Краен час (24ч)',
    windowNotes: 'Бележки към прозореца',
    addWindow: 'Добави прозорец',
    blackoutTitle: 'Забранени периоди (Blackout)',
    blackoutDesc:
      'Дати, през които всякакво тестване трябва да спре (напр. финансово приключване, пиков трафик, замразяване на промени).',
    blackoutTitleLabel: 'Име на забранения период',
    reasonImpact: 'Причина / Въздействие',
    addBlackout: 'Добави период',
    maintenanceWindows: 'Прозорци за поддръжка',
    scheduledInterruptions: 'Планирани прекъсвания на тестването',
    continueToEmergency: 'Продължи към Спешни процедури',
  },
  guidedWorkflow: {
    badge: 'Режим за начинаещи · Насочван процес в 13 етапа',
    title: 'Насочван процес за тестове за проникване',
    subtitle:
      'Обучителен работен процес стъпка по стъпка, обхващащ оторизация, Rules of Engagement, проверка на обхвата, документиране на тестове, CVSS 4.0 оценка, докладване, повторно тестване и приключване.',
    previewChecklist: 'Преглед на контролния списък',
    hidePreview: 'Скрий прегледа',
    exportChecklist: 'Експортирай списък за пълнота (.txt)',
    disclaimerTitle:
      'Напредъкът в документацията не е доказателство за извършен тест или правна оторизация',
    disclaimerBody:
      'Попълването на етапи и контролни списъци проследява единствено готовността на документацията — не доказва реално техническо изпълнение на тест.',
    referenceTitle: 'Преглед в справочен режим',
    referenceBody:
      'Създайте или изберете ангажимент, за да запазите напредъка по етапите, бележките и живия статус на оторизация в паметта на сесията.',
    stagesCompleted: 'Завършени етапи от процеса',
    whatNext: 'Какво да завършите следващо',
    jumpToStage: (num) => `Към етап ${num} →`,
    allComplete: 'Всички 13 етапа на документацията са отбелязани като завършени.',
    unresolvedQuality: 'Нерешени проблеми с качеството',
    openQualityChecker: 'Отвори Проверка на качеството →',
    selectEngagementForQuality: 'Изберете ангажимент, за да стартирате живи проверки.',
    stagesSidebarTitle: '13 етапа на ангажимента',
    stagesSidebarSubBeginner:
      'Насоките за начинаещи са активни — следвайте последователно или изберете етап.',
    stagesSidebarSubPro: 'Компактен преглед на етапите',
    stageOf: (num, total) => `Етап ${num} от ${total}`,
    statusLabel: 'Статус',
    whatMeans: 'Какво означава този етап',
    whyMatters: 'Защо е важен',
    requiredInfo: 'Необходима информация и документи',
    completionCriteria: 'Критерии за завършване',
    checklistTitle: 'Контролен списък стъпка по стъпка',
    reopenStage: 'Отвори етапа отново',
    markComplete: 'Отбележи етапа като завършен',
    notesLabel: 'Работни бележки по етапа (само в сесийната памет)',
    notesPlaceholder:
      'Запишете напомняния за подготовка, детайли за потвърждение на оторизация или бележки...',
    commonMistakes: 'Чести грешки на начинаещите',
    recommendations: 'Професионални препоръки',
    exampleDoc: 'Примерен образец на документация',
    prevStage: 'Предишен етап',
    nextStage: 'Следващ етап',
    stageTitlesBg: {
      'stage-01-understanding': 'Разбиране на тестването за проникване',
      'stage-02-authorization': 'Клиентска оторизация и правни изисквания',
      'stage-03-roe': 'Правила за ангажимент (Rules of Engagement / ROE)',
      'stage-04-scope': 'Дефиниране и валидиране на обхвата',
      'stage-05-planning': 'Планиране на теста и методология',
      'stage-06-preparation': 'Предварителна подготовка преди ангажимента',
      'stage-07-activity-doc': 'Документиране на тестовата активност',
      'stage-08-vuln-id': 'Идентифициране и валидиране на уязвимости',
      'stage-09-evidence': 'Събиране и съхранение на доказателства',
      'stage-10-risk': 'Оценка на риска и CVSS 4.0',
      'stage-11-reporting': 'Професионално изготвяне на доклад',
      'stage-12-retesting': 'Повторно тестване и потвърждение на отстраняването',
      'stage-13-closure': 'Приключване на ангажимента',
    },
  },
  legalGuidance: {
    badge: 'Правни насоки и съответствие · Задължителна защита на оторизацията',
    title: 'Клиентска оторизация и правни изисквания',
    subtitle:
      'Потвърдете писменото разрешение, границите на обхвата, ограниченията за трети страни, спешните контакти и правилата за данни преди започване на каквато и да е дейност.',
    noticeTitle: 'Задължително правно уведомление (не е правен съвет)',
    noticeSub:
      'Празните полета никога не се тълкуват като разрешение. Pharos блокира промяната на статуса на „Оторизиран“, докато задължителните данни за оторизация и контролният списък не бъдат попълнени.',
    statusCardTitle: 'Статус на оторизация на ангажимента',
    updateStatusLabel: 'Промяна на статуса на оторизация',
    cannotAuthorizeTitle: 'Ангажиментът не може да бъде отбелязан като Оторизиран',
    cannotAuthorizeDesc:
      'Първо изпълнете следните задължителни изисквания за оторизация:',
    mandatoryChecksTitle: 'Проверка на задължителните полета',
    fixBtn: 'Поправи',
    checklistCardTitle: 'Задължителен контролен списък за подписване на оторизация',
    checklistCardDesc:
      'Всички 7 потвърждения трябва да бъдат изрично проверени преди преминаване към статус „Оторизиран“. Премахването на отметка автоматично връща статуса на „Чакаща оторизация“.',
    needDetailsPrompt:
      'Трябва да въведете декларация от клиента, спешни контакти или дати?',
    scopeMgmtBtn: 'Управление на обхвата',
    openRoeBtn: 'Отвори ROE генератор',
    noEngTitle: 'Няма избран активен ангажимент',
    noEngDesc:
      'Можете да разгледате всички 12 правни теми по-долу. Създайте или изберете ангажимент, за да управлявате статуса на оторизация и проверките.',
    pillarsTitle: '12 правни стълба и изисквания за съответствие',
    pillarsDesc: 'Изберете тема, за да видите изискванията и рисковете.',
    whyRequiredTitle: 'Защо това е задължително',
    keyReqTitle: 'Ключови изисквания към документацията',
    pitfallsTitle: 'Грешки, които да избягвате',
    authChecklistBg: {
      writtenAuthorizationSigned:
        'Получено подписано писмено разрешение (договор / SOW / писмо за оторизация) от собственика на активите',
      authorizedRepConfirmed:
        'Потвърдена самоличност и правомощия на упълномощения представител на клиента',
      scopeBoundariesVerified:
        'Изрично потвърдени IP адреси, домейни и приложения в обхвата',
      outOfScopeConfirmed:
        'Проверени и документирани изключения извън обхвата и инфраструктура на трети страни',
      testingWindowsApproved:
        'Одобрени дати за тестване, разрешени часове и забранени периоди',
      emergencyContactsVerified:
        'Потвърдени директни спешни контакти и процедури за незабавно спиране',
      dataHandlingAgreed:
        'Договорени правила за поверителност, минимизиране, съхранение и унищожаване на доказателства',
    },
    topicTitlesBg: {
      'written-authorization': '1. Писмена оторизация',
      'authorized-representatives': '2. Упълномощени представители',
      'defined-testing-scope': '3. Ясно дефиниран обхват на тестване',
      'out-of-scope-assets': '4. Активи извън обхвата',
      'third-party-infra': '5. Ограничения за инфраструктура на трети страни',
      'testing-windows': '6. Времеви прозорци и забранени периоди',
      'permitted-prohibited': '7. Разрешени и забранени техники',
      'prior-written-approval': '8. Изисквания за предварително писмено одобрение',
      'emergency-contacts': '9. Спешни контакти и процедури за ескалация',
      'data-protection': '10. Защита на данните и поверителност',
      'evidence-retention': '11. Съхранение и изтриване на доказателства',
      'incident-reporting': '12. Докладване на инциденти и критични находки',
    },
  },
  reportingAssistant: {
    badge: 'Помощник за докладване за начинаещи',
    title: 'Ръководство за пентест доклади и описание на уязвимости',
    subtitle:
      'Научете как да структурирате всички 11 раздела на доклада за тестване и как да описвате ясни, възпроизводими и подкрепени с доказателства уязвимости в 14 полета.',
    openVulnEditor: 'Отвори редактор на уязвимости',
    openReportBuilder: 'Отвори конструктор на доклади',
    refTitle: 'Справочен режим',
    refBody:
      'Всички инструкции за доклади и ръководства за полетата са достъпни веднага. Изберете или създайте ангажимент, за да отмятате критерии за качество в паметта.',
    tabSections: 'Ръководство за 11 раздела на доклада',
    tabFindings: 'Справочник за 14 полета на находка',
    sectionsListTitle: 'Раздели на доклада (11)',
    sectionsListDesc: 'Изберете раздел за стандарти на писане и контролен списък.',
    sectionOf: (num, total) => `Раздел ${num} от ${total}`,
    configureBuilderBtn: 'Конфигурирай в конструктора на доклади',
    purpose: 'Предназначение',
    audience: 'Целева аудитория',
    requiredInfo: 'Необходима информация',
    writingInstructions: 'Инструкции за писане',
    exampleStructure: 'Примерна структура',
    commonMistakes: 'Чести грешки, които да избягвате',
    qualityChecklistTitle: 'Контролен списък за качеството на раздела',
    goodPractice: 'Добра практика:',
    commonMistake: 'Честа грешка:',
  },
  qualityChecker: {
    badge: 'Проверка на съответствие и документация',
    title: 'Проверка на качеството на документацията',
    subtitle: (code, name) =>
      `Преглед само за четене за ${code} (${name}). Pharos отбелязва пропуски без да променя автоматично вашите записи.`,
    noEngDesc:
      'Изберете или създайте ангажимент, за да валидирате пълнотата на оторизацията, конфликти в обхвата, CVSS 4.0 последователност, описания на доказателства, повторни тестове и твърдения в доклада.',
    openReportsBtn: 'Отвори Пентест доклади',
    blockingTitle: 'Блокиращи грешки',
    blockingSub: 'Трябва да се отстранят преди финализиране',
    warningsTitle: 'Предупреждения',
    warningsSub: 'Пропуски в качеството или последователността',
    infoTitle: 'Информационни',
    infoSub: 'Препоръки за добри практики',
    readinessTitle: 'Готовност на документацията',
    cleanSignOff: 'Нула блокиращи грешки',
    actionRequired: 'Необходимо е действие',
    allClearTitle: 'Няма открити блокиращи грешки или предупреждения',
    allClearBody:
      'Оторизацията, границите на обхвата, уязвимостите, CVSS 4.0 векторите, описанията на доказателствата, повторните тестове и текстовете в доклада преминават автоматичните проверки.',
    filterAll: 'Всички',
    filterBlocking: 'Блокираща грешка',
    filterWarning: 'Предупреждение',
    filterInfo: 'Информационни',
    findingsCardTitle: (count) => `Резултати от проверката (${count})`,
    findingsCardDesc:
      'Проверките обхващат оторизация, изключения от обхвата, уязвимости извън обхвата, липсваща първопричина/препоръки, валидност на CVSS 4.0, идентификатори, описания на доказателства и необосновани твърдения.',
    noMatchingIssues: 'Няма проблеми, съответстващи на избрания филтър.',
    howToResolve: 'Как да отстраните:',
    resolveBtn: 'Отстрани в модула',
  },
  modules: {
    engagementsTitle: 'Управление на ангажименти',
    engagementsDesc:
      'Създавайте и управлявайте множество ангажименти за тестове за проникване в паметта на браузъра. Всеки ангажимент поддържа собствен контрол на оторизация, ROE, обхват, находки, доказателства и доклади.',
    createEngTitle: 'Създаване на нов ангажимент',
    editEngTitle: 'Редактиране на ангажимент',
    roeNoEngDesc:
      'Всеки ангажимент поддържа собствен документ Rules of Engagement. Създайте или изберете ангажимент, за да конфигурирате правила, график и одобрения.',
    roeBeginnerTipTitle: 'Съвет за начинаещи — Правила за ангажимент (Етап 3)',
    roeBeginnerTipBody:
      'Оставете високорисковите действия като „Забранени“ (Prohibited), освен ако не са изрично одобрени писмено. След Стъпка 9 потвърдете 7-те точки в Правния списък, преди да маркирате ангажимента като Оторизиран.',
    roeToolbarNotice:
      'Работна среда само в паметта · Презареждането или затварянето на раздела изтрива въведените данни.',
    resetRoeDraft: 'Нулирай ROE черновата',
    clearRoeData: 'Изчисти ROE данните',
    documentSections: 'Раздели на документа',
    stepOf: (num, total, pct) => `Стъпка ${num} от ${total} · ${pct}%`,
    errorsLabel: (count) => `${count} ${count === 1 ? 'Грешка' : 'Грешки'}`,
    warningsLabel: (count) => `${count} ${count === 1 ? 'Предупреждение' : 'Предупреждения'}`,
    wizardStepsBg: {
      'project-info': 'Информация за проекта',
      scope: 'Дефиниране на обхвата',
      methodology: 'Методология',
      rules: 'Правила и ограничения',
      schedule: 'График на тестване',
      emergency: 'Спешни процедури',
      communication: 'Комуникационен план',
      'data-handling': 'Обработка на данни',
      authorization: 'Оторизация',
      review: 'Преглед и генериране',
    },
    scopeTitle: (code) => `Управление на обхвата · ${code}`,
    scopeNoEngDesc:
      'Активите в обхвата принадлежат към конкретен ангажимент и се синхронизират директно с Rules of Engagement и Пентест докладите.',
    vulnNoEngDesc:
      'Изберете или създайте ангажимент, за да документирате уязвимости, изчислявате CVSS 4.0 оценки, прилагате шаблони и прикачвате доказателства.',
    riskTitle: (code) => `Оценка на риска · ${code}`,
    riskNoEngDesc:
      'Изберете или създайте ангажимент, за да разгледате разпределението на критичността, матрицата Въздействие / Вероятност и приоритетите за отстраняване.',
    reportsTitle: (code) => `Генератор на пентест доклади · ${code}`,
    reportsNoEngDesc:
      'Изберете или създайте ангажимент, за да настроите шаблон на доклада, изберете находки и доказателства, прегледате 19-те раздела и експортирате PDF или DOCX.',
    retestTitle: (code) => `Повторно тестване и потвърждение · ${code}`,
    retestNoEngDesc:
      'Изберете или създайте ангажимент, за да регистрирате повторни тестове, обновявате статуси и поддържате одитна история.',
    docCenterTitle: (code) => `Документен център · ${code}`,
    docCenterDesc:
      'Генерирайте, преглеждайте и изтегляйте официални Rules of Engagement и доклади директно в паметта на браузъра.',
    docCenterNoEngDesc:
      'Изберете или създайте ангажимент, за да преглеждате и експортирате локално Rules of Engagement, Пентест доклади, Резюмета за ръководството и Доклади за повторно тестване.',
  },
};

export const TRANSLATIONS: Record<LanguageCode, OpenROETranslations> = {
  en: EN_TRANSLATIONS,
  bg: BG_TRANSLATIONS,
};

export function getTranslations(language: LanguageCode): OpenROETranslations {
  return TRANSLATIONS[language] ?? EN_TRANSLATIONS;
}
