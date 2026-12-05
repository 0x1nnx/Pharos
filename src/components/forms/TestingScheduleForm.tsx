import { useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Plus, Trash2 } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getTranslations } from '../../data/i18n';
import { trDayOfWeek, translateFormError } from '../../data/i18nEnums';
import {
  SUPPORTED_TIMEZONES,
  formatCurrentTimeInZone,
  normalizeTimezoneValue,
} from '../../data/timezones';
import {
  blackoutPeriodSchema,
  scheduleDataSchema,
  scheduleWindowSchema,
} from '../../schemas/schedule.schema';
import {
  DAYS_OF_WEEK,
  type BlackoutPeriod,
  type DayOfWeek,
  type ScheduleData,
  type ScheduleWindow,
} from '../../types/roe';
import { cryptoRandomSuffix, sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { FormField } from './FormField';

interface TestingScheduleFormProps {
  value: ScheduleData;
  onChange: (updated: ScheduleData) => void;
  onPrev: () => void;
  onNext: () => void;
}

function makeId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `sched-${Date.now()}-${cryptoRandomSuffix(4)}`;
}

export function TestingScheduleForm({
  value,
  onChange,
  onPrev,
  onNext,
}: TestingScheduleFormProps) {
  const { settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const t = getTranslations(lang);
  const normalizedTz = normalizeTimezoneValue(value.timeZone);
  const liveTzClock = formatCurrentTimeInZone(normalizedTz, lang);

  const [formError, setFormError] = useState<string | null>(null);

  // Testing window builder
  const [winLabel, setWinLabel] = useState('');
  const [winStart, setWinStart] = useState('09:00');
  const [winEnd, setWinEnd] = useState('17:00');
  const [winDays, setWinDays] = useState<DayOfWeek[]>([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
  ]);
  const [winNotes, setWinNotes] = useState('');
  const [winError, setWinError] = useState<string | null>(null);

  // Blackout builder
  const [blkTitle, setBlkTitle] = useState('');
  const [blkStart, setBlkStart] = useState('');
  const [blkEnd, setBlkEnd] = useState('');
  const [blkReason, setBlkReason] = useState('');
  const [blkError, setBlkError] = useState<string | null>(null);

  const togglePermittedDay = (day: DayOfWeek, checked: boolean) => {
    const next = checked
      ? Array.from(new Set([...value.permittedDays, day]))
      : value.permittedDays.filter((d) => d !== day);
    onChange({ ...value, permittedDays: next });
  };

  const toggleWindowDay = (day: DayOfWeek, checked: boolean) => {
    setWinDays((prev) =>
      checked ? Array.from(new Set([...prev, day])) : prev.filter((d) => d !== day)
    );
  };

  const addTestingWindow = () => {
    const candidate: ScheduleWindow = {
      id: makeId(),
      label: sanitizeSingleLine(winLabel, 120),
      days: winDays,
      startTime: winStart,
      endTime: winEnd,
      notes: sanitizeSingleLine(winNotes, 500),
    };
    const parsed = scheduleWindowSchema.safeParse(candidate);
    if (!parsed.success) {
      const rawMsg = parsed.error.issues[0]?.message;
      setWinError(
        rawMsg
          ? translateFormError(rawMsg, lang) ?? rawMsg
          : isBg
          ? 'Невалиден прозорец за тестване.'
          : 'Invalid testing window.'
      );
      return;
    }
    setWinError(null);
    onChange({
      ...value,
      testingWindows: [...value.testingWindows, parsed.data],
    });
    setWinLabel('');
    setWinNotes('');
  };

  const removeTestingWindow = (id: string) => {
    onChange({
      ...value,
      testingWindows: value.testingWindows.filter((w) => w.id !== id),
    });
  };

  const addBlackoutPeriod = () => {
    const candidate: BlackoutPeriod = {
      id: makeId(),
      title: sanitizeSingleLine(blkTitle, 120),
      startDate: blkStart,
      endDate: blkEnd,
      reason: sanitizeSingleLine(blkReason, 500),
    };
    const parsed = blackoutPeriodSchema.safeParse(candidate);
    if (!parsed.success) {
      const rawMsg = parsed.error.issues[0]?.message;
      setBlkError(
        rawMsg
          ? translateFormError(rawMsg, lang) ?? rawMsg
          : isBg
          ? 'Невалиден период на забрана.'
          : 'Invalid blackout period.'
      );
      return;
    }
    setBlkError(null);
    onChange({
      ...value,
      blackoutPeriods: [...value.blackoutPeriods, parsed.data],
    });
    setBlkTitle('');
    setBlkStart('');
    setBlkEnd('');
    setBlkReason('');
  };

  const removeBlackoutPeriod = (id: string) => {
    onChange({
      ...value,
      blackoutPeriods: value.blackoutPeriods.filter((b) => b.id !== id),
    });
  };

  const handleNext = () => {
    const parsed = scheduleDataSchema.safeParse(value);
    if (!parsed.success) {
      const rawMsg = parsed.error.issues[0]?.message;
      setFormError(
        rawMsg
          ? translateFormError(rawMsg, lang) ?? rawMsg
          : isBg
          ? 'Прегледайте полетата на графика за грешки.'
          : 'Review schedule fields for errors.'
      );
      return;
    }
    setFormError(null);
    onNext();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.scheduleForm.title}</CardTitle>
        <CardDescription>{t.scheduleForm.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs text-red-800 dark:text-red-200"
          >
            {formError}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            id="schedStartDate"
            label={t.scheduleForm.startDate}
            hint={isBg ? 'ГГГГ-ММ-ДД' : 'YYYY-MM-DD'}
          >
            <Input
              id="schedStartDate"
              type="date"
              className="font-mono tabular-nums"
              value={value.startDate}
              onChange={(e) => onChange({ ...value, startDate: e.target.value })}
            />
          </FormField>

          <FormField
            id="schedEndDate"
            label={t.scheduleForm.endDate}
            hint={isBg ? 'ГГГГ-ММ-ДД' : 'YYYY-MM-DD'}
          >
            <Input
              id="schedEndDate"
              type="date"
              className="font-mono tabular-nums"
              value={value.endDate}
              onChange={(e) => onChange({ ...value, endDate: e.target.value })}
            />
          </FormField>

          <FormField
            id="schedTz"
            label={t.scheduleForm.timeZone}
            hint={`${t.common.localTimePreview}: ${liveTzClock}`}
            required
          >
            <div className="space-y-1.5">
              <Select
                id="schedTz"
                value={normalizedTz}
                onChange={(e) => onChange({ ...value, timeZone: e.target.value })}
              >
                {SUPPORTED_TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {settings.language === 'bg' ? tz.labelBg : tz.labelEn}
                  </option>
                ))}
              </Select>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
                <Clock className="h-3 w-3 text-[#7E22CE] dark:text-[#C084FC]" />
                <span>{liveTzClock}</span>
              </p>
            </div>
          </FormField>
        </div>

        <div className="space-y-2.5">
          <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200 block">
            {t.scheduleForm.permittedDays}
          </span>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day) => {
              const checked = value.permittedDays.includes(day);
              const id = `perm-day-${day}`;
              return (
                <label
                  key={day}
                  htmlFor={id}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'border-purple-300 dark:border-[#7E22CE]/50 bg-purple-50 dark:bg-[#7E22CE]/15 text-[#7E22CE] dark:text-zinc-100'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <Checkbox
                    id={id}
                    checked={checked}
                    onCheckedChange={(s) => togglePermittedDay(day, s === true)}
                  />
                  <span>{trDayOfWeek(day, lang)}</span>
                </label>
              );
            })}
          </div>
        </div>

        <FormField
          id="permittedHours"
          label={t.scheduleForm.permittedHours}
          hint={t.scheduleForm.permittedHoursHint}
        >
          <Input
            id="permittedHours"
            value={value.permittedHours}
            maxLength={120}
            onChange={(e) => onChange({ ...value, permittedHours: e.target.value })}
            onBlur={(e) =>
              onChange({ ...value, permittedHours: sanitizeSingleLine(e.target.value, 120) })
            }
            placeholder={t.scheduleForm.permittedHoursPlaceholder}
          />
        </FormField>

        {/* Multiple Testing Windows */}
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.scheduleForm.additionalWindowsTitle}
              </h4>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                {t.scheduleForm.additionalWindowsDesc}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
              {t.scheduleForm.configuredCount(value.testingWindows.length)}
            </span>
          </div>

          {winError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {winError}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <FormField id="winLabel" label={t.scheduleForm.windowLabel}>
              <Input
                id="winLabel"
                value={winLabel}
                onChange={(e) => setWinLabel(e.target.value)}
                placeholder={
                  isBg
                    ? 'напр. Активна експлоатация извън пикови часове'
                    : 'e.g. Off-Peak Active Exploitation'
                }
                maxLength={120}
              />
            </FormField>
            <FormField id="winStart" label={t.scheduleForm.startTime}>
              <Input
                id="winStart"
                type="time"
                className="font-mono tabular-nums"
                value={winStart}
                onChange={(e) => setWinStart(e.target.value)}
              />
            </FormField>
            <FormField id="winEnd" label={t.scheduleForm.endTime}>
              <Input
                id="winEnd"
                type="time"
                className="font-mono tabular-nums"
                value={winEnd}
                onChange={(e) => setWinEnd(e.target.value)}
              />
            </FormField>
          </div>

          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day) => {
              const checked = winDays.includes(day);
              return (
                <label
                  key={day}
                  className="inline-flex items-center gap-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] px-2.5 py-1 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(s) => toggleWindowDay(day, s === true)}
                  />
                  <span>{trDayOfWeek(day, lang, true)}</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="w-full">
              <FormField
                id="winNotes"
                label={t.scheduleForm.windowNotes}
                hint={t.common.optional}
              >
                <Input
                  id="winNotes"
                  value={winNotes}
                  onChange={(e) => setWinNotes(e.target.value)}
                  placeholder={
                    isBg
                      ? 'напр. Уведомете SOC 30 минути преди началото на прозореца'
                      : 'e.g. Notify SOC 30 minutes prior to window start'
                  }
                  maxLength={500}
                />
              </FormField>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={addTestingWindow}>
              <Plus className="h-4 w-4" />
              {t.scheduleForm.addWindow}
            </Button>
          </div>

          {value.testingWindows.length > 0 && (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-t border-zinc-200 dark:border-zinc-800 pt-2">
              {value.testingWindows.map((w) => (
                <div key={w.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-200">
                      {w.label}{' '}
                      <span className="font-mono text-[#7E22CE] dark:text-purple-300 ml-2">
                        {w.startTime} - {w.endTime}
                      </span>
                    </p>
                    <p className="text-zinc-600 dark:text-[#A1A1AA] mt-0.5">
                      {w.days.map((d) => trDayOfWeek(d, lang)).join(', ')}{' '}
                      {w.notes ? `· ${w.notes}` : ''}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
                    aria-label={
                      isBg ? `Премахни прозорец ${w.label}` : `Remove testing window ${w.label}`
                    }
                    onClick={() => removeTestingWindow(w.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Blackout Periods */}
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {t.scheduleForm.blackoutTitle}
              </h4>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                {t.scheduleForm.blackoutDesc}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
              {t.scheduleForm.configuredCount(value.blackoutPeriods.length)}
            </span>
          </div>

          {blkError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {blkError}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <FormField id="blkTitle" label={t.scheduleForm.blackoutTitleLabel}>
              <Input
                id="blkTitle"
                value={blkTitle}
                onChange={(e) => setBlkTitle(e.target.value)}
                placeholder={isBg ? 'напр. Месечно финансово приключване' : 'e.g. Month-End Financial Close'}
                maxLength={120}
              />
            </FormField>
            <FormField id="blkStart" label={t.scheduleForm.startDate}>
              <Input
                id="blkStart"
                type="date"
                className="font-mono tabular-nums"
                value={blkStart}
                onChange={(e) => setBlkStart(e.target.value)}
              />
            </FormField>
            <FormField id="blkEnd" label={t.scheduleForm.endDate}>
              <Input
                id="blkEnd"
                type="date"
                className="font-mono tabular-nums"
                value={blkEnd}
                onChange={(e) => setBlkEnd(e.target.value)}
              />
            </FormField>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="w-full">
              <FormField
                id="blkReason"
                label={t.scheduleForm.reasonImpact}
                hint={t.common.optional}
              >
                <Input
                  id="blkReason"
                  value={blkReason}
                  onChange={(e) => setBlkReason(e.target.value)}
                  placeholder={
                    isBg
                      ? 'напр. Пакетна обработка на плащания с висок обем'
                      : 'e.g. High-volume settlement batch processing'
                  }
                  maxLength={500}
                />
              </FormField>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={addBlackoutPeriod}>
              <Plus className="h-4 w-4" />
              {t.scheduleForm.addBlackout}
            </Button>
          </div>

          {value.blackoutPeriods.length > 0 && (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-t border-zinc-200 dark:border-zinc-800 pt-2">
              {value.blackoutPeriods.map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-medium text-[#B91C1C] dark:text-red-300">
                      {b.title}{' '}
                      <span className="font-mono text-zinc-700 dark:text-zinc-300 ml-2">
                        {b.startDate} {isBg ? 'до' : 'to'} {b.endDate}
                      </span>
                    </p>
                    {b.reason && (
                      <p className="text-zinc-600 dark:text-[#A1A1AA] mt-0.5">{b.reason}</p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
                    aria-label={isBg ? `Премахни забрана ${b.title}` : `Remove blackout ${b.title}`}
                    onClick={() => removeBlackoutPeriod(b.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            id="maintenanceWindows"
            label={t.scheduleForm.maintenanceWindows}
            hint={t.common.optional}
          >
            <Textarea
              id="maintenanceWindows"
              rows={3}
              maxLength={2000}
              value={value.maintenanceWindows}
              onChange={(e) => onChange({ ...value, maintenanceWindows: e.target.value })}
              onBlur={(e) =>
                onChange({ ...value, maintenanceWindows: sanitizeText(e.target.value, 2000) })
              }
              placeholder={
                isBg
                  ? 'напр. Неделя 02:00 - 06:00 EET планирано обновяване на инфраструктурата...'
                  : 'e.g. Sundays 02:00 - 06:00 EET scheduled infrastructure patching...'
              }
            />
          </FormField>

          <FormField
            id="scheduledInterruptions"
            label={t.scheduleForm.scheduledInterruptions}
            hint={t.common.optional}
          >
            <Textarea
              id="scheduledInterruptions"
              rows={3}
              maxLength={2000}
              value={value.scheduledInterruptions}
              onChange={(e) => onChange({ ...value, scheduledInterruptions: e.target.value })}
              onBlur={(e) =>
                onChange({ ...value, scheduledInterruptions: sanitizeText(e.target.value, 2000) })
              }
              placeholder={
                isBg
                  ? 'напр. Междинен преглед или замразяване на внедрявания (deployment freeze)...'
                  : 'e.g. Mid-engagement checkpoint review or deployment freeze...'
              }
            />
          </FormField>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="h-4 w-4" />
            {t.common.previous}
          </Button>
          <Button type="button" onClick={handleNext}>
            {t.scheduleForm.continueToEmergency}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
