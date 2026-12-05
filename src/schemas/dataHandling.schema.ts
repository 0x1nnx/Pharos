import { z } from 'zod';

export const dataHandlingSchema = z.object({
  dataMinimizationEnabled: z.boolean(),
  sensitiveDataHandlingRules: z.string().trim().max(4000),
  dataRetentionPeriod: z.string().trim().max(200),
  evidenceStorageRequirements: z.string().trim().max(3000),
  encryptionRequirements: z.string().trim().max(2000),
  dataDestructionProcedure: z.string().trim().max(3000),
  confidentialityRequirements: z.string().trim().max(3000),
  transferRestrictions: z.string().trim().max(3000),
});
