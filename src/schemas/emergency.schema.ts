import { z } from 'zod';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[0-9\s().-]{7,25}$/;

export const emergencyDataSchema = z.object({
  emergencyContactName: z.string().trim().max(120, 'Name must be 120 characters or fewer.'),
  emergencyContactEmail: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === '' || EMAIL_REGEX.test(v), 'Enter a valid emergency contact email address.'),
  emergencyContactPhone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (v) => v === '' || PHONE_REGEX.test(v),
      'Enter a valid phone number (digits, +, spaces, parentheses, or hyphens).'
    ),
  secondaryEmergencyContact: z.string().trim().max(300),
  incidentEscalationProcedure: z.string().trim().max(4000),
  emergencyStopConditions: z.string().trim().max(4000),
  testTerminationProcedure: z.string().trim().max(4000),
  communicationRequirements: z.string().trim().max(2000),
  reportingProcess: z.string().trim().max(2000),
});
