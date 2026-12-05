import { z } from 'zod';
import { DAYS_OF_WEEK } from '../types/roe';
import { isValidIsoDate } from './project.schema';

const TIME_24H_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export const scheduleWindowSchema = z
  .object({
    id: z.string().min(1),
    label: z.string().trim().min(1, 'Window label is required.').max(120),
    days: z.array(z.enum(DAYS_OF_WEEK)).min(1, 'Select at least one day for this window.'),
    startTime: z.string().trim().regex(TIME_24H_REGEX, 'Use 24-hour HH:MM format.'),
    endTime: z.string().trim().regex(TIME_24H_REGEX, 'Use 24-hour HH:MM format.'),
    notes: z.string().trim().max(500),
  })
  .refine((w) => w.startTime !== w.endTime, {
    message: 'Start time and end time cannot be identical.',
    path: ['endTime'],
  });

export const blackoutPeriodSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().trim().min(1, 'Blackout title is required.').max(120),
    startDate: z.string().trim().refine(isValidIsoDate, 'Enter a valid start date (YYYY-MM-DD).'),
    endDate: z.string().trim().refine(isValidIsoDate, 'Enter a valid end date (YYYY-MM-DD).'),
    reason: z.string().trim().max(500),
  })
  .refine((b) => b.endDate >= b.startDate, {
    message: 'Blackout end date cannot be earlier than start date.',
    path: ['endDate'],
  });

export const scheduleDataSchema = z
  .object({
    startDate: z
      .string()
      .trim()
      .refine((v) => v === '' || isValidIsoDate(v), 'Enter a valid start date (YYYY-MM-DD).'),
    endDate: z
      .string()
      .trim()
      .refine((v) => v === '' || isValidIsoDate(v), 'Enter a valid end date (YYYY-MM-DD).'),
    permittedDays: z.array(z.enum(DAYS_OF_WEEK)),
    permittedHours: z.string().trim().max(120, 'Permitted hours must be 120 characters or fewer.'),
    timeZone: z.string().trim().min(1, 'Time zone is required.').max(80),
    testingWindows: z.array(scheduleWindowSchema).max(30),
    maintenanceWindows: z.string().trim().max(2000),
    blackoutPeriods: z.array(blackoutPeriodSchema).max(30),
    scheduledInterruptions: z.string().trim().max(2000),
  })
  .refine(
    (s) => {
      if (s.startDate && s.endDate) {
        return s.endDate >= s.startDate;
      }
      return true;
    },
    {
      message: 'Testing end date cannot be earlier than testing start date.',
      path: ['endDate'],
    }
  );
