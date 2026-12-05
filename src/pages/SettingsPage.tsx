import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { getTranslations } from '../data/i18n';
import { trClassification } from '../data/i18nEnums';
import {
  SUPPORTED_TIMEZONES,
  formatCurrentTimeInZone,
  normalizeTimezoneValue,
} from '../data/timezones';
import type { ExperienceMode, LanguageCode, ThemeMode } from '../types/platform';
import { DOCUMENT_CLASSIFICATIONS, type DocumentClassification } from '../types/roe';
import { sanitizeSingleLine } from '../utils/sanitization';
import { FormField } from '../components/forms/FormField';
import { ClearDataDialog } from '../components/layout/ClearDataDialog';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Checkbox } from '../components/ui/checkbox';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    setExperienceMode,
    setThemeMode,
    setLanguage,
    resetAllData,
    engagements,
    activeEngagement,
    updateEngagementROE,
    generatedDocuments,
  } = useOpenROE();
  const [clearOpen, setClearOpen] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const t = getTranslations(settings.language);
  const normalizedTz = normalizeTimezoneValue(settings.defaultTimeZone);
  const liveTzClock = formatCurrentTimeInZone(normalizedTz, settings.language);

  const handlePatch = (patch: Parameters<typeof updateSettings>[0]) => {
    updateSettings(patch);
    setSavedMessage(t.settings.savedBanner);
  };

  const handleApplyTzToActive = () => {
    if (!activeEngagement) return;
    updateEngagementROE(activeEngagement.id, (prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        timeZone: normalizedTz,
      },
    }));
    setSavedMessage(t.settings.appliedTzBanner(normalizedTz, activeEngagement.engagementCode));
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-zinc-900 dark:text-[#F4F4F5]">
          {t.settings.title}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
          {t.settings.subtitle}
        </p>
      </div>

      {savedMessage && (
        <Alert variant="success">
          <div className="flex items-center gap-2 text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>{savedMessage}</span>
          </div>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t.settings.appearanceCardTitle}</CardTitle>
            <CardDescription>{t.settings.appearanceCardDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              id="set-exp-mode"
              label={t.settings.expModeLabel}
              hint={t.settings.expModeHint}
            >
              <Select
                id="set-exp-mode"
                value={settings.experienceMode}
                onChange={(e) => {
                  setExperienceMode(e.target.value as ExperienceMode);
                  setSavedMessage(t.settings.savedBanner);
                }}
              >
                <option value="beginner">{t.settings.expModeBeginnerOpt}</option>
                <option value="professional">{t.settings.expModeProOpt}</option>
              </Select>
            </FormField>

            <FormField
              id="set-language"
              label={t.settings.languageLabel}
              hint={t.settings.languageHint}
            >
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC] shrink-0" />
                <Select
                  id="set-language"
                  value={settings.language}
                  onChange={(e) => {
                    const nextLang = e.target.value as LanguageCode;
                    setLanguage(nextLang);
                    setSavedMessage(getTranslations(nextLang).settings.savedBanner);
                  }}
                >
                  <option value="en">{t.settings.languageEnglishOpt}</option>
                  <option value="bg">{t.settings.languageBulgarianOpt}</option>
                </Select>
              </div>
            </FormField>

            <FormField id="set-theme-mode" label={t.settings.themeLabel}>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <Button
                  type="button"
                  variant={settings.themeMode === 'dark' ? 'default' : 'outline'}
                  onClick={() => {
                    setThemeMode('dark' as ThemeMode);
                    setSavedMessage(t.settings.savedBanner);
                  }}
                >
                  <Moon className="h-4 w-4" />
                  {t.settings.darkRedThemeBtn}
                </Button>
                <Button
                  type="button"
                  variant={settings.themeMode === 'light' ? 'default' : 'outline'}
                  onClick={() => {
                    setThemeMode('light' as ThemeMode);
                    setSavedMessage(t.settings.savedBanner);
                  }}
                >
                  <Sun className="h-4 w-4" />
                  {t.settings.lightThemeBtn}
                </Button>
              </div>
            </FormField>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
              <FormField id="set-class" label={t.settings.defaultClassLabel}>
                <Select
                  id="set-class"
                  value={settings.defaultClassification}
                  onChange={(e) =>
                    handlePatch({
                      defaultClassification: e.target.value as DocumentClassification,
                    })
                  }
                >
                  {DOCUMENT_CLASSIFICATIONS.map((c) => (
                    <option key={c} value={c}>
                      {trClassification(c, settings.language)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="set-tz"
                label={t.settings.defaultTzLabel}
                hint={t.settings.defaultTzHint}
              >
                <div className="space-y-2">
                  <Select
                    id="set-tz"
                    value={normalizedTz}
                    onChange={(e) => handlePatch({ defaultTimeZone: e.target.value })}
                  >
                    {SUPPORTED_TIMEZONES.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {settings.language === 'bg' ? tz.labelBg : tz.labelEn}
                      </option>
                    ))}
                  </Select>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-[#A1A1AA]">
                      <Clock className="h-3.5 w-3.5 text-[#7E22CE] dark:text-[#C084FC]" />
                      <span>{t.common.localTimePreview}:</span>
                    </span>
                    <span className="font-mono font-medium tabular-nums text-zinc-900 dark:text-[#F4F4F5]">
                      {liveTzClock}
                    </span>
                  </div>
                  {activeEngagement && activeEngagement.roe.schedule.timeZone !== normalizedTz && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleApplyTzToActive}
                    >
                      {t.settings.applyTzToActiveBtn(activeEngagement.engagementCode)}
                    </Button>
                  )}
                </div>
              </FormField>

              <FormField
                id="set-org"
                label={t.settings.defaultOrgLabel}
                hint={t.settings.defaultOrgHint}
              >
                <Input
                  id="set-org"
                  value={settings.defaultTestingOrganization}
                  onChange={(e) =>
                    handlePatch({
                      defaultTestingOrganization: sanitizeSingleLine(e.target.value, 160),
                    })
                  }
                  placeholder={t.settings.defaultOrgPlaceholder}
                  maxLength={160}
                />
              </FormField>

              <div className="pt-2 space-y-3 border-t border-zinc-200 dark:border-zinc-800">
                <label className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  <Checkbox
                    checked={settings.enforceDataMinimizationByDefault}
                    onCheckedChange={(s) =>
                      handlePatch({ enforceDataMinimizationByDefault: s === true })
                    }
                  />
                  <span>{t.settings.dataMinCheckbox}</span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  <Checkbox
                    checked={settings.requireScopeMatchWarning}
                    onCheckedChange={(s) =>
                      handlePatch({ requireScopeMatchWarning: s === true })
                    }
                  />
                  <span>{t.settings.scopeWarnCheckbox}</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                {t.settings.modesCardTitle}
              </CardTitle>
              <CardDescription>{t.settings.modesCardDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <p>
                <strong className="text-zinc-900 dark:text-[#F4F4F5]">
                  {t.settings.beginnerExplainTitle}
                </strong>{' '}
                {t.settings.beginnerExplainBody}
              </p>
              <p>
                <strong className="text-zinc-900 dark:text-[#F4F4F5]">
                  {t.settings.proExplainTitle}
                </strong>{' '}
                {t.settings.proExplainBody}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                {t.settings.privacyCardTitle}
              </CardTitle>
              <CardDescription>{t.settings.privacyCardDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs text-zinc-700 dark:text-zinc-300">
              {t.settings.privacyItems.map((item) => (
                <div key={item.title} className="flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>{item.title}</strong> {item.body}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-[#B91C1C]/40">
            <CardHeader>
              <CardTitle className="text-[#B91C1C] dark:text-[#EF4444]">
                {t.settings.resetCardTitle}
              </CardTitle>
              <CardDescription>
                {t.settings.resetCardDesc(engagements.length, generatedDocuments.length)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                {t.settings.resetCardBody}
              </p>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setClearOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                {t.common.resetAllData}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <ClearDataDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        onConfirmClear={resetAllData}
      />
    </div>
  );
}
