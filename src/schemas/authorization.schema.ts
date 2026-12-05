import { z } from 'zod';
import { isValidIsoDate } from './project.schema';

export const authorizationDataSchema = z.object({
  clientAuthorizationStatement: z.string().trim().max(4000),
  authorizedTestingOrganization: z.string().trim().max(160),
  authorizedPersonnel: z.string().trim().max(2000),
  authorizedAssetsSummary: z.string().trim().max(2000),
  approvalDate: z
    .string()
    .trim()
    .refine((v) => v === '' || isValidIsoDate(v), 'Enter a valid approval date (YYYY-MM-DD).'),
  clientRepresentativeName: z.string().trim().max(120),
  clientRepresentativeTitle: z.string().trim().max(120),
  clientSignaturePlaceholder: z.string().trim().max(200),
  penetrationTesterName: z.string().trim().max(120),
  penetrationTesterTitle: z.string().trim().max(120),
  penetrationTesterSignaturePlaceholder: z.string().trim().max(200),
  hasPreparationAuthority: z.boolean(),
});
