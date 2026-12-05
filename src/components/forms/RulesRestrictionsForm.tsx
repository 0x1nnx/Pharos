import { AlertTriangle, ArrowLeft, ArrowRight, Ban, CheckCircle2, FileCheck2 } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { trRuleStatus, trTestingActivity } from '../../data/i18nEnums';
import {
  HIGH_IMPACT_ACTIVITIES,
  RULE_STATUSES,
  type ActivityRule,
  type RulesData,
  type RuleStatus,
  type TestingActivityName,
} from '../../types/roe';
import { sanitizeText } from '../../utils/sanitization';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { FormField } from './FormField';
import { cn } from '../../lib/utils';

interface RulesRestrictionsFormProps {
  value: RulesData;
  onChange: (updated: RulesData) => void;
  onPrev: () => void;
  onNext: () => void;
}

function statusButtonStyle(status: RuleStatus, active: boolean): string {
  if (!active) {
    return 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700';
  }
  switch (status) {
    case 'Allowed':
      return 'border-emerald-300 dark:border-emerald-500/50 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
    case 'Prohibited':
      return 'border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 font-semibold';
    case 'Requires Prior Written Approval':
      return 'border-amber-300 dark:border-amber-500/50 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold';
  }
}

function StatusIcon({ status }: { status: RuleStatus }) {
  switch (status) {
    case 'Allowed':
      return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />;
    case 'Prohibited':
      return <Ban className="h-3.5 w-3.5 shrink-0" />;
    case 'Requires Prior Written Approval':
      return <FileCheck2 className="h-3.5 w-3.5 shrink-0" />;
  }
}

export function RulesRestrictionsForm({ value, onChange, onPrev, onNext }: RulesRestrictionsFormProps) {
  const { settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';

  const updateRule = (activity: TestingActivityName, patch: Partial<ActivityRule>) => {
    onChange({
      ...value,
      activities: value.activities.map((rule) =>
        rule.activity === activity ? { ...rule, ...patch } : rule
      ),
    });
  };

  const allowedCount = value.activities.filter((a) => a.status === 'Allowed').length;
  const prohibitedCount = value.activities.filter((a) => a.status === 'Prohibited').length;
  const approvalCount = value.activities.filter(
    (a) => a.status === 'Requires Prior Written Approval'
  ).length;

  const setAllToProhibited = () => {
    onChange({
      ...value,
      activities: value.activities.map((rule) => ({ ...rule, status: 'Prohibited' })),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isBg ? '04. Правила и ограничения' : '04. Rules and Restrictions'}</CardTitle>
        <CardDescription>
          {isBg
            ? 'Конфигурирайте изрично статуса на разрешение, границите на обхвата и оперативните защити за всяка техника на тестване. Високорисковите дейности са Забранени по подразбиране.'
            : 'Explicitly configure authorization status, scope boundaries, and operational safeguards for each testing technique. High-impact activities default to Prohibited.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
              {allowedCount} {trRuleStatus('Allowed', lang)}
            </span>
            <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">·</span>
            <span className="text-amber-700 dark:text-amber-400 font-medium">
              {approvalCount} {trRuleStatus('Requires Prior Written Approval', lang)}
            </span>
            <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">·</span>
            <span className="text-red-600 dark:text-red-400 font-medium">
              {prohibitedCount} {trRuleStatus('Prohibited', lang)}
            </span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={setAllToProhibited}>
            {isBg ? 'Задай всички като Забранени' : 'Set All Prohibited'}
          </Button>
        </div>

        <Alert variant="warning">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-xs">
              {isBg
                ? 'Никога не отбелязвайте рискови дейности (като Експлоатация, Тестване за отказ на услуга (DoS), Ексфилтрация на данни или Социално инженерство) като Разрешени без документирано клиентско одобрение и изрични технически предпазни мерки.'
                : 'Never mark dangerous activities (such as Exploitation, Denial of Service Testing, Data Exfiltration, or Social Engineering) as Allowed without documented client approval and explicit technical safeguards.'}
            </p>
          </div>
        </Alert>

        <div className="space-y-4">
          {value.activities.map((rule) => {
            const isHighImpact = HIGH_IMPACT_ACTIVITIES.has(rule.activity);
            const showSafeguardWarning =
              isHighImpact && rule.status === 'Allowed' && rule.restrictions.trim().length < 10;
            const activityLabel = trTestingActivity(rule.activity, lang);

            return (
              <div
                key={rule.activity}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-3"
              >
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {activityLabel}
                      </h4>
                      {isHighImpact && (
                        <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400/90">
                          {isBg ? 'Високорискова дейност' : 'High-Impact Activity'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label={
                      isBg
                        ? `Статус на разрешение за ${activityLabel}`
                        : `Authorization status for ${activityLabel}`
                    }
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {RULE_STATUSES.map((status) => {
                      const active = rule.status === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => updateRule(rule.activity, { status })}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]',
                            statusButtonStyle(status, active)
                          )}
                        >
                          <StatusIcon status={status} />
                          <span>{trRuleStatus(status, lang)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showSafeguardWarning && (
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    {isBg
                      ? 'Предупреждение: Високорискова дейност е маркирана като Разрешена. Добавете изрични технически ограничения и защити по-долу.'
                      : 'Warning: High-impact activity is marked Allowed. Add explicit technical restrictions and safeguards below.'}
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormField
                    id={`desc-${rule.activity}`}
                    label={isBg ? 'Описание' : 'Description'}
                    hint={isBg ? 'Макс. 1 000 знака' : 'Max 1,000 chars'}
                  >
                    <Input
                      id={`desc-${rule.activity}`}
                      value={rule.description}
                      maxLength={1000}
                      onChange={(e) =>
                        updateRule(rule.activity, {
                          description: e.target.value,
                        })
                      }
                      onBlur={(e) =>
                        updateRule(rule.activity, {
                          description: sanitizeText(e.target.value, 1000),
                        })
                      }
                      placeholder={
                        isBg
                          ? 'Обхват и техническо определение на тази дейност...'
                          : 'Scope and technical definition of this activity...'
                      }
                    />
                  </FormField>

                  <FormField
                    id={`rest-${rule.activity}`}
                    label={isBg ? 'Ограничения и защити' : 'Restrictions & Safeguards'}
                    hint={isBg ? 'Макс. 1 000 знака' : 'Max 1,000 chars'}
                  >
                    <Input
                      id={`rest-${rule.activity}`}
                      value={rule.restrictions}
                      maxLength={1000}
                      onChange={(e) =>
                        updateRule(rule.activity, {
                          restrictions: e.target.value,
                        })
                      }
                      onBlur={(e) =>
                        updateRule(rule.activity, {
                          restrictions: sanitizeText(e.target.value, 1000),
                        })
                      }
                      placeholder={
                        isBg
                          ? 'Ограничения на скоростта, изключения, изисквания за одобрение...'
                          : 'Rate limits, exclusions, approval requirements...'
                      }
                    />
                  </FormField>
                </div>
              </div>
            );
          })}
        </div>

        <FormField
          id="generalRestrictions"
          label={isBg ? 'Общи оперативни ограничения' : 'General Operational Restrictions'}
          hint={
            isBg
              ? 'По избор · Важи за всички дейности по тестване'
              : 'Optional · Applies across all testing activities'
          }
        >
          <Textarea
            id="generalRestrictions"
            rows={3}
            maxLength={4000}
            value={value.generalRestrictions}
            onChange={(e) =>
              onChange({
                ...value,
                generalRestrictions: e.target.value,
              })
            }
            onBlur={(e) =>
              onChange({
                ...value,
                generalRestrictions: sanitizeText(e.target.value, 4000),
              })
            }
            placeholder={
              isBg
                ? 'напр. Без автоматизирани инструменти за експлоатация срещу наследени ERP услуги; всички активни полезни товари трябва да са недеструктивни и обратими...'
                : 'e.g. No automated exploitation tools against legacy ERP services; all active payloads must be non-destructive and reversible...'
            }
          />
        </FormField>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="h-4 w-4" />
            {isBg ? 'Назад' : 'Previous'}
          </Button>
          <Button type="button" onClick={onNext}>
            {isBg ? 'Продължи към График' : 'Continue to Schedule'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
