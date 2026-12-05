import { z } from 'zod';
import { DOCUMENT_CLASSIFICATIONS } from '../types/roe';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(val: string): boolean {
  if (!DATE_REGEX.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export const projectInfoSchema = z
  .object({
    projectName: z
      .string()
      .trim()
      .min(2, 'Project Name must be at least 2 characters.')
      .max(160, 'Project Name must be 160 characters or fewer.'),
    clientOrganization: z
      .string()
      .trim()
      .min(2, 'Client / Organization Name must be at least 2 characters.')
      .max(160, 'Client / Organization Name must be 160 characters or fewer.'),
    testingOrganization: z
      .string()
      .trim()
      .min(2, 'Testing Organization must be at least 2 characters.')
      .max(160, 'Testing Organization must be 160 characters or fewer.'),
    leadTester: z
      .string()
      .trim()
      .min(2, 'Lead Penetration Tester must be at least 2 characters.')
      .max(120, 'Lead Penetration Tester must be 120 characters or fewer.'),
    clientRepresentative: z
      .string()
      .trim()
      .max(120, 'Client Representative must be 120 characters or fewer.'),
    projectDescription: z
      .string()
      .trim()
      .max(4000, 'Project Description must be 4,000 characters or fewer.'),
    executiveSummary: z
      .string()
      .trim()
      .max(4000, 'Executive Summary must be 4,000 characters or fewer.'),
    projectStartDate: z
      .string()
      .trim()
      .refine((v) => v === '' || isValidIsoDate(v), 'Enter a valid start date (YYYY-MM-DD).'),
    projectEndDate: z
      .string()
      .trim()
      .refine((v) => v === '' || isValidIsoDate(v), 'Enter a valid end date (YYYY-MM-DD).'),
    documentVersion: z
      .string()
      .trim()
      .min(1, 'Document Version is required.')
      .max(32, 'Document Version must be 32 characters or fewer.')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Version may only include letters, numbers, dots, underscores, or hyphens.'),
    documentClassification: z.enum(DOCUMENT_CLASSIFICATIONS),
  })
  .refine(
    (data) => {
      if (data.projectStartDate && data.projectEndDate) {
        return data.projectEndDate >= data.projectStartDate;
      }
      return true;
    },
    {
      message: 'Project End Date cannot be earlier than Project Start Date.',
      path: ['projectEndDate'],
    }
  );

export type ProjectInfoFormValues = z.infer<typeof projectInfoSchema>;
