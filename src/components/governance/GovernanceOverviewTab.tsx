import { format } from 'date-fns';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  History,
  Info,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEngagementGovernance } from '../../data/defaultGovernance';
import { trGovLifecycle } from '../../data/i18nGovernance';
import {
  isLifecycleTransitionAllowed,
  validateEngagementGovernance,
} from '../../services/governanceValidationService';
import {
  AUTHORIZATION_LIFECYCLE_STATES,
  type AuthorizationLifecycleState,
  type GovernanceTabId,
} from '../../types/governance';
import type { Engagement } from '../../types/platform';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';

interface GovernanceOverviewTabProps {
  engagement: Engagement;
  onNavigateTab: (tab: GovernanceTabId) => void;
}

function stateBadgeClass(state: AuthorizationLifecycleState): string {
  switch (state) {
    case 'Active':
    case 'Completed':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35';
    case 'Approved':
      return 'bg-[#7E22CE]/15 text-[#7E22CE] dark:text-[#C084FC] border-[#7E22CE]/35';
    case 'Pending Approval':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35';
    case 'Suspended':
    case 'Expired':
    case 'Revoked':
      return 'bg-[#B91C1C]/15 text-[#B91C1C] dark:text-red-300 border-[#EF4444]/40';
    default:
      return 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700';
  }
}

export function GovernanceOverviewTab({
  engagement,
  onNavigateTab,
}: GovernanceOverviewTabProps) {
  const { transitionGovernanceState, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const gov = getEngagementGovernance(engagement);
  const validation = validateEngagementGovernance(engagement, lang);

  const [transitionReason, setTransitionReason] = useState('');
  const [transitionActor, setTransitionActor] = useState(engagement.leadTester || '');
  const [transitionError, setTransitionError] = useState<string[] | null>(null);
  const [transitionSuccess, setTransitionSuccess] = useState<string | null>(null);

  const standardTargets: AuthorizationLifecycleState[] = [
    'Draft',
    'Pending Approval',
    'Approved',
    'Active',
    'Completed',
    'Expired',
  ];

  const handleTransition = (targetState: AuthorizationLifecycleState) => {
    setTransitionError(null);
    setTransitionSuccess(null);
    const res = transitionGovernanceState(engagement.id, targetState, {
      actor: transitionActor.trim() || engagement.leadTester || 'Governance Reviewer',
      reason: transitionReason.trim() || `State transition to ${targetState}`,
      confirmedDestructive: true,
    });
    if (!res.ok) {
      setTransitionError(res.reasons);
      return;
    }
    setTransitionReason('');
    setTransitionSuccess(
      isBg
        ? `Статусът на оторизация беше обновен на „${trGovLifecycle(targetState, lang)}“.`
        : `Authorization lifecycle state updated to "${targetState}".`
    );
  };

  return (
    <div className="space-y-6">
      {/* State Machine Control Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg
                  ? 'Машина на състоянията на оторизацията'
                  : 'Authorization Lifecycle State Machine'}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? 'Преходите към „Одобрен“ и „Активен“ са строго контролирани. Pharos никога не активира оторизация автоматично при липсващи, изтекли или оттеглени документи.'
                  : 'Transitions to Approved and Active are strictly enforced. Pharos never auto-transitions to Active when documentation is missing, expired, incomplete, or revoked.'}
              </CardDescription>
            </div>
            <span
              className={`inline-flex items-center rounded-md border px-3 py-1 text-xs font-semibold ${stateBadgeClass(
                gov.lifecycleState
              )}`}
            >
              {trGovLifecycle(gov.lifecycleState, lang)}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Stepper of 8 Lifecycle States */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {AUTHORIZATION_LIFECYCLE_STATES.map((st) => {
              const current = gov.lifecycleState === st;
              return (
                <div
                  key={st}
                  className={`rounded-lg border px-2.5 py-2 text-center text-xs ${
                    current
                      ? stateBadgeClass(st) + ' font-semibold'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] text-zinc-500 dark:text-[#A1A1AA]'
                  }`}
                >
                  {trGovLifecycle(st, lang)}
                </div>
              );
            })}
          </div>

          {/* Transition Inputs & Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                {isBg ? 'Изпълнител / Рецензент' : 'Actor / Reviewer'}
              </label>
              <Input
                value={transitionActor}
                onChange={(e) => setTransitionActor(e.target.value)}
                placeholder={isBg ? 'напр. Елена Георгиева (CISO)' : 'e.g. Elena Vance (CISO)'}
                className="h-9 text-xs"
                maxLength={120}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                {isBg ? 'Бележка / Причина за прехода' : 'Transition Reason / Audit Note'}
              </label>
              <Input
                value={transitionReason}
                onChange={(e) => setTransitionReason(e.target.value)}
                placeholder={
                  isBg
                    ? 'напр. Всички писмени одобрения и обхватът са потвърдени'
                    : 'e.g. Written authorization letter and scope approvals verified'
                }
                className="h-9 text-xs"
                maxLength={300}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {standardTargets.map((targetState) => {
              const allowed = isLifecycleTransitionAllowed(gov.lifecycleState, targetState);
              if (!allowed) return null;
              return (
                <Button
                  key={targetState}
                  type="button"
                  size="sm"
                  variant={targetState === 'Active' ? 'default' : 'outline'}
                  onClick={() => handleTransition(targetState)}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  {isBg
                    ? `Премини към: ${trGovLifecycle(targetState, lang)}`
                    : `Transition to ${targetState}`}
                </Button>
              );
            })}
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="border-[#EF4444]/40 text-[#B91C1C] dark:text-red-300"
              onClick={() => onNavigateTab('emergency')}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {isBg ? 'Спешно спиране / Отнемане →' : 'Emergency / Revocation Panel →'}
            </Button>
          </div>

          {transitionError && (
            <Alert variant="destructive">
              <div className="space-y-1 text-xs">
                <p className="font-semibold">
                  {isBg
                    ? 'Преходът е блокиран от проверките за управление:'
                    : 'State Transition Blocked by Governance Validation:'}
                </p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {transitionError.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            </Alert>
          )}

          {transitionSuccess && (
            <Alert variant="success">
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>{transitionSuccess}</span>
              </div>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Centralized Validation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-[#EF4444]/35">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                {isBg ? 'Блокиращи грешки' : 'Blocking Errors'}
              </p>
              <p className="text-2xl font-mono font-bold text-[#B91C1C] dark:text-red-400">
                {validation.blockingErrors.length}
              </p>
            </div>
            <ShieldAlert className="h-6 w-6 text-[#EF4444]" />
          </CardContent>
        </Card>

        <Card className="border-amber-500/35">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                {isBg ? 'Предупреждения' : 'Warnings'}
              </p>
              <p className="text-2xl font-mono font-bold text-amber-600 dark:text-amber-400">
                {validation.warnings.length}
              </p>
            </div>
            <AlertTriangle className="h-6 w-6 text-amber-500" />
          </CardContent>
        </Card>

        <Card className="border-[#7E22CE]/35">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                {isBg ? 'Готовност за статус „Активен“' : 'Active State Readiness'}
              </p>
              <p className="text-sm font-semibold text-zinc-900 dark:text-white mt-1">
                {validation.isReadyForActive
                  ? isBg
                    ? 'Всички изисквания са удовлетворени'
                    : 'All Mandatory Conditions Satisfied'
                  : isBg
                  ? 'Блокиран до отстраняване'
                  : 'Blocked Until Resolved'}
              </p>
            </div>
            {validation.isReadyForActive ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            ) : (
              <Info className="h-6 w-6 text-[#7E22CE] dark:text-[#C084FC]" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Issues List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {isBg
              ? `Централна проверка за оторизация (${validation.issues.length})`
              : `Centralized Authorization Validation Engine (${validation.issues.length})`}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Открива липсващи документи, изтекли/оттеглени оторизации, несъответствия в обхвата, липсващи одобрения от трети страни и спешни контакти без да променя въведените данни тихомълком.'
              : 'Detects missing documents, expired/revoked authorizations, scope mismatches, missing third-party permissions, and emergency contact gaps without silently altering user data.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {validation.issues.length === 0 ? (
            <Alert variant="success">
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>
                  {isBg
                    ? 'Няма открити блокиращи грешки или предупреждения. Ангажиментът отговаря на документалните изисквания за оторизация.'
                    : 'Zero blocking errors or warnings detected. All governance documentation conditions are satisfied.'}
                </span>
              </div>
            </Alert>
          ) : (
            <div className="space-y-3">
              {validation.issues.map((issue) => (
                <div
                  key={issue.id}
                  className={`rounded-lg border p-3.5 text-xs flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                    issue.severity === 'Blocking Error'
                      ? 'border-[#EF4444]/40 bg-[#B91C1C]/8'
                      : issue.severity === 'Warning'
                      ? 'border-amber-500/35 bg-amber-500/8'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-semibold uppercase text-[10px] px-1.5 py-0.5 rounded ${
                          issue.severity === 'Blocking Error'
                            ? 'bg-[#B91C1C] text-white'
                            : issue.severity === 'Warning'
                            ? 'bg-amber-600 text-white'
                            : 'bg-[#7E22CE] text-white'
                        }`}
                      >
                        {issue.severity}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500 dark:text-[#A1A1AA]">
                        {issue.category}
                      </span>
                      <span className="font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                        {issue.title}
                      </span>
                    </div>
                    <p className="text-zinc-700 dark:text-zinc-300">{issue.message}</p>
                    <p className="text-zinc-500 dark:text-[#A1A1AA]">
                      <strong>{isBg ? 'Действие:' : 'Remediation:'}</strong> {issue.remediation}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="shrink-0 h-7 text-xs"
                    onClick={() => onNavigateTab(issue.targetTab)}
                  >
                    {isBg ? 'Отвори раздела →' : 'Open Section →'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* State Transition History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
            {isBg
              ? `Одитна следа на състоянията (${gov.stateHistory.length})`
              : `Lifecycle Transition Audit Log (${gov.stateHistory.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {gov.stateHistory.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {isBg
                ? 'Все още няма записани преходи между състоянията в тази сесия.'
                : 'No lifecycle state transitions recorded yet in this session.'}
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
              {[...gov.stateHistory].reverse().map((h) => (
                <div
                  key={h.id}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {trGovLifecycle(h.fromState, lang)} &rarr; {trGovLifecycle(h.toState, lang)}
                      {h.isEmergencyAction && (
                        <span className="ml-2 text-[10px] font-semibold text-[#EF4444]">
                          [{isBg ? 'СПЕШНО ДЕЙСТВИЕ' : 'EMERGENCY'}]
                        </span>
                      )}
                    </p>
                    <p className="text-zinc-600 dark:text-[#A1A1AA]">{h.reason}</p>
                  </div>
                  <div className="text-right font-mono text-[11px] text-zinc-500 dark:text-[#A1A1AA] shrink-0">
                    <span className="block">{h.actor}</span>
                    <span>{format(new Date(h.timestamp), 'yyyy-MM-dd HH:mm:ss')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
