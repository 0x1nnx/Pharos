import { describe, expect, it } from 'vitest';
import { GUIDED_WORKFLOW_STAGES, LEGAL_GUIDANCE_TOPICS } from '../src/data/beginnerCurriculum';
import { getLocalizedLegalTopic, getLocalizedWorkflowStage } from '../src/data/curriculumBg';
import { createDefaultSettings, createNewEngagement } from '../src/data/defaultEngagement';
import { FINDING_TEMPLATES } from '../src/data/findingTemplates';
import { getTranslations } from '../src/data/i18n';
import {
  REPORT_TEMPLATES_META_BG,
  displayLocalized,
  notSpecifiedLabel,
  trAssetAuthStatus,
  trClassification,
  trCvssGroup,
  trCvssMetricLabel,
  trCvssOptionLabel,
  trDayOfWeek,
  trEngagementStatus,
  trEngagementType,
  trFindingSeverity,
  trFindingStatus,
  trImpact,
  trLikelihood,
  trMethodology,
  trPlatformAssetType,
  trQualityCategory,
  trQualitySeverity,
  trReportSectionLabel,
  trReportTemplate,
  trReportVariant,
  trRetestOutcome,
  trRoeAssetType,
  trRuleStatus,
  trScopeClassification,
  trTestingActivity,
  translateFormError,
} from '../src/data/i18nEnums';
import { REPORT_SECTION_LABELS } from '../src/data/reportTemplates';
import { FINDING_FIELD_GUIDES, REPORT_WRITING_GUIDES } from '../src/data/reportingGuide';
import {
  getLocalizedFindingFieldGuide,
  getLocalizedFindingTemplate,
  getLocalizedReportGuide,
} from '../src/data/reportingGuideBg';
import {
  SUPPORTED_TIMEZONES,
  formatCurrentTimeInZone,
  getTimezoneLabel,
  normalizeTimezoneValue,
} from '../src/data/timezones';
import { scheduleDataSchema } from '../src/schemas/schedule.schema';
import { canSetAuthorizationStatus } from '../src/services/authorizationService';
import { evaluateDocumentationQuality, evaluateEngagementIntegrity } from '../src/services/integrityService';
import { evaluateROEReadiness } from '../src/services/validationService';
import {
  ENGAGEMENT_TYPES,
  FINDING_SEVERITIES,
  FINDING_STATUSES,
  REPORT_TEMPLATES,
  RETEST_OUTCOMES,
  SCOPE_CLASSIFICATIONS,
} from '../src/types/platform';

describe('EU Sofia Timezone Support', () => {
  it('includes Europe/Sofia in SUPPORTED_TIMEZONES with EU/EET/EEST label', () => {
    const sofia = SUPPORTED_TIMEZONES.find((tz) => tz.value === 'Europe/Sofia');
    expect(sofia).toBeDefined();
    expect(sofia?.labelEn).toContain('EU');
    expect(sofia?.labelBg).toContain('ЕС');
    expect(getTimezoneLabel('Europe/Sofia', 'en')).toContain('Europe/Sofia');
    expect(getTimezoneLabel('Europe/Sofia', 'bg')).toContain('Europe/Sofia');
  });

  it('propagates defaultTimeZone = Europe/Sofia to newly created engagements and passes schedule schema', () => {
    const settings = {
      ...createDefaultSettings(),
      defaultTimeZone: 'Europe/Sofia',
    };
    const eng = createNewEngagement({ projectName: 'Sofia FinTech Assessment' }, 1, settings);
    expect(eng.roe.schedule.timeZone).toBe('Europe/Sofia');

    const validation = scheduleDataSchema.safeParse(eng.roe.schedule);
    expect(validation.success).toBe(true);
  });

  it('formats current time safely in Europe/Sofia for both English and Bulgarian locales', () => {
    const fixedDate = new Date('2026-06-15T10:30:00.000Z');
    const enFormatted = formatCurrentTimeInZone('Europe/Sofia', 'en', fixedDate);
    const bgFormatted = formatCurrentTimeInZone('Europe/Sofia', 'bg', fixedDate);
    expect(enFormatted.length).toBeGreaterThan(5);
    expect(bgFormatted.length).toBeGreaterThan(5);
    expect(normalizeTimezoneValue('Europe/Sofia')).toBe('Europe/Sofia');
    expect(normalizeTimezoneValue('US/Eastern')).toBe('America/New_York');
  });
});

describe('Bulgarian Language Option (bg)', () => {
  it('defaults platform settings language to English (en)', () => {
    expect(createDefaultSettings().language).toBe('en');
  });

  it('provides complete English and Bulgarian translations across core UI sections', () => {
    const en = getTranslations('en');
    const bg = getTranslations('bg');

    expect(en.layout.navItems.dashboard).toBe('Dashboard');
    expect(bg.layout.navItems.dashboard).toBe('Табло');
    expect(bg.layout.navItems.settings).toBe('Настройки');
    expect(bg.layout.navItems['legal-guidance']).toBe('Право и оторизация');
    expect(bg.settings.languageBulgarianOpt).toContain('Български');
    expect(bg.layout.persistentLegalNotice.length).toBeGreaterThan(20);
    expect(Object.keys(bg.layout.navItems)).toEqual(Object.keys(en.layout.navItems));
    expect(Object.keys(bg.modules.wizardStepsBg)).toHaveLength(10);
    expect(Object.keys(bg.guidedWorkflow.stageTitlesBg)).toHaveLength(13);
    expect(Object.keys(bg.legalGuidance.topicTitlesBg)).toHaveLength(12);
    expect(Object.keys(bg.legalGuidance.authChecklistBg)).toHaveLength(7);
  });

  it('translates all 13 workflow stages, 12 legal topics, 11 report guides, 14 field guides, and all finding templates into Bulgarian', () => {
    const hasCyrillic = (text: string) => /[\u0400-\u04FF]/.test(text);

    for (const stage of GUIDED_WORKFLOW_STAGES) {
      const bgStage = getLocalizedWorkflowStage(stage, 'bg');
      expect(hasCyrillic(bgStage.title)).toBe(true);
      expect(hasCyrillic(bgStage.explanation)).toBe(true);
      expect(bgStage.checklist.every((item) => hasCyrillic(item.label))).toBe(true);
    }

    for (const topic of LEGAL_GUIDANCE_TOPICS) {
      const bgTopic = getLocalizedLegalTopic(topic, 'bg');
      expect(hasCyrillic(bgTopic.title)).toBe(true);
      expect(hasCyrillic(bgTopic.summary)).toBe(true);
    }

    for (const guide of REPORT_WRITING_GUIDES) {
      const bgGuide = getLocalizedReportGuide(guide, 'bg');
      expect(hasCyrillic(bgGuide.title)).toBe(true);
      expect(hasCyrillic(bgGuide.purpose)).toBe(true);
      expect(bgGuide.qualityChecklist.every((item) => hasCyrillic(item.label))).toBe(true);
    }

    for (const field of FINDING_FIELD_GUIDES) {
      const bgField = getLocalizedFindingFieldGuide(field, 'bg');
      expect(hasCyrillic(bgField.displayField)).toBe(true);
      expect(hasCyrillic(bgField.explanation)).toBe(true);
    }

    for (const tpl of FINDING_TEMPLATES) {
      const bgTpl = getLocalizedFindingTemplate(tpl, 'bg');
      expect(hasCyrillic(bgTpl.name)).toBe(true);
      expect(hasCyrillic(bgTpl.exampleDescription)).toBe(true);
    }
  });

  it('translates enums, fallbacks, report metadata, CVSS metrics, and form errors cleanly into Bulgarian', () => {
    expect(notSpecifiedLabel('bg')).toBe('Не е посочено');
    expect(displayLocalized('   ', 'bg')).toBe('Не е посочено');
    expect(displayLocalized('Custom Value', 'bg')).toBe('Custom Value');

    for (const t of ENGAGEMENT_TYPES) expect(trEngagementType(t, 'bg')).not.toBe(t);
    for (const s of FINDING_SEVERITIES) expect(trFindingSeverity(s, 'bg')).not.toBe(s);
    for (const st of FINDING_STATUSES) expect(trFindingStatus(st, 'bg')).not.toBe(st);
    for (const o of RETEST_OUTCOMES) expect(trRetestOutcome(o, 'bg')).not.toBe(o);
    for (const sc of SCOPE_CLASSIFICATIONS) expect(trScopeClassification(sc, 'bg')).not.toBe(sc);
    for (const tpl of REPORT_TEMPLATES) {
      expect(trReportTemplate(tpl, 'bg')).not.toBe(tpl);
      expect(REPORT_TEMPLATES_META_BG[tpl].subtitle.length).toBeGreaterThan(10);
    }

    expect(trEngagementStatus('Draft', 'bg')).toBe('Чернова');
    expect(trPlatformAssetType('Web Application', 'bg')).toBe('Уеб приложение');
    expect(trRoeAssetType('IP Address', 'bg')).toBe('IP адрес');
    expect(trAssetAuthStatus('Authorized', 'bg')).toBe('Оторизиран');
    expect(trLikelihood('High', 'bg')).toBe('Висока');
    expect(trImpact('Severe', 'bg')).toBe('Тежко');
    expect(trClassification('Confidential', 'bg')).toBe('Поверително');
    expect(trDayOfWeek('Monday', 'bg')).toBe('Понеделник');
    expect(trMethodology('Grey Box Testing', 'bg')).toContain('Сива кутия');
    expect(trTestingActivity('Port Scanning', 'bg')).toBe('Сканиране на портове');
    expect(trRuleStatus('Prohibited', 'bg')).toBe('Забранено');
    expect(trReportSectionLabel('coverPage', REPORT_SECTION_LABELS.coverPage, 'bg')).toContain('Титулна страница');
    expect(trReportVariant('full-pentest', 'Full', 'Desc', 'bg').title).toBe('Пълен пентест доклад');
    expect(trCvssGroup('Exploitability', 'bg')).toBe('Експлоатируемост');
    expect(trCvssMetricLabel('AV', 'Attack Vector (AV)', 'bg')).toContain('Вектор на атака');
    expect(trCvssOptionLabel('AV', 'N', 'Network (N)', 'bg')).toBe('Мрежов (N)');
    expect(trQualityCategory('Authorization', 'bg')).toBe('Оторизация');
    expect(trQualitySeverity('Blocking Error', 'bg')).toBe('Блокираща грешка');
    expect(translateFormError('Project name is required', 'bg')).toBe('Името на проекта е задължително.');
    expect(translateFormError('Vector must begin with "CVSS:4.0/".', 'bg')).toContain('CVSS:4.0/');
  });

  it('localizes ROE readiness, authorization guard, integrity, and quality diagnostics in Bulgarian', () => {
    const blank = createNewEngagement({
      projectName: 'BG Test',
      clientOrganization: '',
      testingOrganization: '',
    });

    const roeReadinessBg = evaluateROEReadiness(blank.roe, 'bg');
    expect(roeReadinessBg.errors.length).toBeGreaterThan(0);
    expect(roeReadinessBg.errors.some((e) => /[\u0400-\u04FF]/.test(e.title))).toBe(true);

    const authCheckBg = canSetAuthorizationStatus(blank, 'Authorized', 'bg');
    expect(authCheckBg.allowed).toBe(false);
    expect(authCheckBg.missingRequirements.every((m) => /[\u0400-\u04FF]/.test(m))).toBe(true);

    const qualityBg = evaluateDocumentationQuality(blank, 'bg');
    expect(qualityBg.issues.length).toBeGreaterThan(0);
    expect(qualityBg.issues.every((i) => /[\u0400-\u04FF]/.test(i.title))).toBe(true);

    const integrityBg = evaluateEngagementIntegrity(blank, 'bg');
    expect(integrityBg.issues.every((i) => /[\u0400-\u04FF]/.test(i.title))).toBe(true);
  });
});
