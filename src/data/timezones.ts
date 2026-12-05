import type { LanguageCode } from '../types/platform';

export interface TimezoneOption {
  value: string;
  labelEn: string;
  labelBg: string;
}

export const SUPPORTED_TIMEZONES: TimezoneOption[] = [
  {
    value: 'UTC',
    labelEn: 'UTC (Coordinated Universal Time)',
    labelBg: 'UTC (Координирано универсално време)',
  },
  {
    value: 'Europe/Sofia',
    labelEn: 'Europe/Sofia (EU · EET / EEST)',
    labelBg: 'Europe/Sofia (ЕС · Източноевропейско време EET/EEST)',
  },
  {
    value: 'Europe/London',
    labelEn: 'Europe/London (GMT / BST)',
    labelBg: 'Europe/London (Лондон · GMT / BST)',
  },
  {
    value: 'Europe/Berlin',
    labelEn: 'Europe/Berlin (EU · CET / CEST)',
    labelBg: 'Europe/Berlin (ЕС · Централноевропейско време)',
  },
  {
    value: 'America/New_York',
    labelEn: 'America/New_York (ET)',
    labelBg: 'America/New_York (Източно американско време)',
  },
  {
    value: 'America/Chicago',
    labelEn: 'America/Chicago (CT)',
    labelBg: 'America/Chicago (Централно американско време)',
  },
  {
    value: 'America/Denver',
    labelEn: 'America/Denver (MT)',
    labelBg: 'America/Denver (Планинско американско време)',
  },
  {
    value: 'America/Los_Angeles',
    labelEn: 'America/Los_Angeles (PT)',
    labelBg: 'America/Los_Angeles (Тихоокеанско време)',
  },
  {
    value: 'Asia/Tokyo',
    labelEn: 'Asia/Tokyo (JST)',
    labelBg: 'Asia/Tokyo (Японско стандартно време)',
  },
  {
    value: 'Asia/Singapore',
    labelEn: 'Asia/Singapore (SGT)',
    labelBg: 'Asia/Singapore (Сингапурско време)',
  },
  {
    value: 'Australia/Sydney',
    labelEn: 'Australia/Sydney (AEST / AEDT)',
    labelBg: 'Australia/Sydney (Сидни · AEST / AEDT)',
  },
];

const LEGACY_TZ_ALIASES: Record<string, string> = {
  'US/Eastern': 'America/New_York',
  'US/Central': 'America/Chicago',
  'US/Mountain': 'America/Denver',
  'US/Pacific': 'America/Los_Angeles',
};

export function normalizeTimezoneValue(timeZone: string): string {
  const mapped = LEGACY_TZ_ALIASES[timeZone] ?? timeZone;
  return SUPPORTED_TIMEZONES.some((tz) => tz.value === mapped) ? mapped : 'UTC';
}

export function getTimezoneLabel(timeZone: string, language: LanguageCode = 'en'): string {
  const normalized = normalizeTimezoneValue(timeZone);
  const found = SUPPORTED_TIMEZONES.find((tz) => tz.value === normalized);
  if (!found) return normalized;
  return language === 'bg' ? found.labelBg : found.labelEn;
}

export function formatCurrentTimeInZone(
  timeZone: string,
  language: LanguageCode = 'en',
  date: Date = new Date()
): string {
  const targetZone = normalizeTimezoneValue(timeZone);
  const locale = language === 'bg' ? 'bg-BG' : 'en-GB';
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: targetZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZoneName: 'short',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}
