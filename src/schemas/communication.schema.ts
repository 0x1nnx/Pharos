import { z } from 'zod';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[0-9\s().-]{7,25}$/;

export const representativeSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, 'Name is required.').max(120),
  role: z.string().trim().min(2, 'Role is required.').max(120),
  organization: z.string().trim().max(120),
  email: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === '' || EMAIL_REGEX.test(v), 'Enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === '' || PHONE_REGEX.test(v), 'Enter a valid phone number.'),
});

export const communicationDataSchema = z.object({
  primaryChannel: z.string().trim().max(300),
  secondaryChannel: z.string().trim().max(300),
  reportingFrequency: z.string().trim().max(300),
  incidentReportingRequirements: z.string().trim().max(4000),
  severityEscalationRequirements: z.string().trim().max(4000),
  representatives: z.array(representativeSchema).max(50),
});
