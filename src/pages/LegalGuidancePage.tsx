import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Gavel,
  Info,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { LEGAL_GUIDANCE_TOPICS } from '../data/beginnerCurriculum';
import { getLocalizedLegalTopic } from '../data/curriculumBg';
import { getTranslations } from '../data/i18n';
import {
  canSetAuthorizationStatus,
  evaluateAuthorizationReadiness,
} from '../services/authorizationService';
import {
  AUTHORIZATION_CHECKLIST_ITEMS,
  ENGAGEMENT_AUTHORIZATION_STATUSES,
  type EngagementAuthorizationStatus,
} from '../types/platform';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Checkbox } from '../components/ui/checkbox';
import { Select } from '../components/ui/select';

export function LegalGuidancePage() {
  const {
    activeEngagement,
    setActiveSection,
    updateAuthorizationStatus,
    toggleAuthorizationChecklistItem,
    settings,
  } = useOpenROE();

  const [selectedTopicId, setSelectedTopicId] = useState<string>(LEGAL_GUIDANCE_TOPICS[0].id);
  const [guardErrors, setGuardErrors] = useState<string[]>([]);

  const lang = settings.language;
  const t = getTranslations(lang);

  const readiness = useMemo(
    () => (activeEngagement ? evaluateAuthorizationReadiness(activeEngagement, lang) : null),
    [activeEngagement, lang]
  );

  const rawTopic =
    LEGAL_GUIDANCE_TOPICS.find((top) => top.id === selectedTopicId) ?? LEGAL_GUIDANCE_TOPICS[0];
  const selectedTopic = getLocalizedLegalTopic(rawTopic, lang);

  const handleStatusChange = (nextStatus: EngagementAuthorizationStatus) => {
    if (!activeEngagement) return;
    const gateCheck = canSetAuthorizationStatus(activeEngagement, nextStatus, lang);
    const res = updateAuthorizationStatus(activeEngagement.id, nextStatus);
    if (!res.ok) {
      setGuardErrors(gateCheck.missingRequirements.length > 0 ? gateCheck.missingRequirements : res.missingRequirements);
    } else {
      setGuardErrors([]);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7E22CE] dark:text-[#C084FC]">
          <Gavel className="h-3.5 w-3.5" />
          <span>{t.legalGuidance.badge}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5]">
          {t.legalGuidance.title}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] max-w-3xl">
          {t.legalGuidance.subtitle}
        </p>
      </div>

      {/* Persistent Notice */}
      <Alert variant="destructive">
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>{t.legalGuidance.noticeTitle}</AlertTitle>
        <AlertDescription className="space-y-1">
          <p>{t.layout.persistentLegalNotice}</p>
          <p className="text-xs opacity-90">{t.legalGuidance.noticeSub}</p>
        </AlertDescription>
      </Alert>

      {/* Active Engagement Authorization Control Panel */}
      {activeEngagement && readiness ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                <span>{t.legalGuidance.statusCardTitle}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold ${
                    activeEngagement.authorizationStatus === 'Authorized'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : activeEngagement.authorizationStatus === 'Suspended' ||
                          activeEngagement.authorizationStatus === 'Not Authorized'
                        ? 'border-[#EF4444]/40 bg-[#B91C1C]/10 text-[#B91C1C] dark:text-[#EF4444]'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {activeEngagement.authorizationStatus === 'Authorized' ? (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  {t.layout.authStatusLabels[activeEngagement.authorizationStatus]}
                </span>
              </CardTitle>
              <CardDescription>
                {activeEngagement.engagementCode} ·{' '}
                {activeEngagement.projectName || t.common.untitledEngagement}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-status-select"
                  className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-[#A1A1AA]"
                >
                  {t.legalGuidance.updateStatusLabel}
                </label>
                <Select
                  id="auth-status-select"
                  value={activeEngagement.authorizationStatus}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as EngagementAuthorizationStatus)
                  }
                >
                  {ENGAGEMENT_AUTHORIZATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {t.layout.authStatusLabels[st]}
                    </option>
                  ))}
                </Select>
              </div>

              {guardErrors.length > 0 && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>{t.legalGuidance.cannotAuthorizeTitle}</AlertTitle>
                  <AlertDescription>
                    <p className="mb-1.5">{t.legalGuidance.cannotAuthorizeDesc}</p>
                    <ul className="list-disc pl-4 space-y-1 text-xs">
                      {guardErrors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                    {t.legalGuidance.mandatoryChecksTitle}
                  </span>
                  <span className="font-mono text-zinc-500 dark:text-[#A1A1AA]">
                    {readiness.completedCount}/{readiness.totalCount}
                  </span>
                </div>

                <div className="space-y-2">
                  {readiness.fieldChecks.map((check) => (
                    <div
                      key={check.id}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-2.5 flex items-start justify-between gap-2"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        {check.met ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                            {check.label}
                          </p>
                          <p className="text-[11px] text-zinc-600 dark:text-[#A1A1AA]">
                            {check.detail}
                          </p>
                        </div>
                      </div>
                      {!check.met && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="shrink-0 h-7 px-2 text-[11px]"
                          onClick={() => setActiveSection(check.targetSection)}
                        >
                          {t.legalGuidance.fixBtn}
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>{t.legalGuidance.checklistCardTitle}</CardTitle>
              <CardDescription>{t.legalGuidance.checklistCardDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {AUTHORIZATION_CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(activeEngagement.authorizationChecklist?.[item.key]);
                const label =
                  settings.language === 'bg'
                    ? t.legalGuidance.authChecklistBg[item.key]
                    : item.label;
                return (
                  <label
                    key={item.key}
                    className="flex items-start gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3.5 cursor-pointer hover:border-[#7E22CE]/40"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => {
                        setGuardErrors([]);
                        toggleAuthorizationChecklistItem(activeEngagement.id, item.key);
                      }}
                    />
                    <span className="text-sm text-zinc-800 dark:text-zinc-200 leading-snug">
                      {label}
                    </span>
                  </label>
                );
              })}

              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800">
                <span className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                  {t.legalGuidance.needDetailsPrompt}
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveSection('scope-management')}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {t.legalGuidance.scopeMgmtBtn}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveSection('roe-generator')}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {t.legalGuidance.openRoeBtn}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>{t.legalGuidance.noEngTitle}</AlertTitle>
          <AlertDescription className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{t.legalGuidance.noEngDesc}</span>
            <Button type="button" size="sm" onClick={() => setActiveSection('engagements')}>
              {t.common.goToEngagements}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* 12 Legal Topics Educational Curriculum */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t.legalGuidance.pillarsTitle}</CardTitle>
            <CardDescription>{t.legalGuidance.pillarsDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {LEGAL_GUIDANCE_TOPICS.map((raw, idx) => {
              const topic = getLocalizedLegalTopic(raw, lang);
              const active = topic.id === selectedTopic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`w-full text-left rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'border-[#7E22CE] bg-[#7E22CE]/10 text-[#7E22CE] dark:text-[#C084FC]'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#1B1B1F]'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-75">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate">{topic.title}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>{selectedTopic.title}</CardTitle>
            <CardDescription>{selectedTopic.summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7E22CE] dark:text-[#C084FC]">
                {t.legalGuidance.whyRequiredTitle}
              </h3>
              <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {selectedTopic.whyRequired}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {t.legalGuidance.keyReqTitle}
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200">
                  {selectedTopic.keyRequirements.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-red-500/25 bg-red-500/5 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C] dark:text-[#EF4444]">
                  {t.legalGuidance.pitfallsTitle}
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200">
                  {selectedTopic.avoidPitfalls.map((pit) => (
                    <li key={pit}>{pit}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
