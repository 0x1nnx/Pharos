import { z } from 'zod';
import { ASSET_TYPES, AUTHORIZATION_STATUSES } from '../types/roe';
import { validateAssetIdentifier } from '../utils/networkValidators';

export const scopeEntrySchema = z
  .object({
    id: z.string().min(1),
    assetType: z.enum(ASSET_TYPES),
    assetIdentifier: z
      .string()
      .trim()
      .min(1, 'Asset identifier is required.')
      .max(300, 'Asset identifier must be 300 characters or fewer.'),
    description: z.string().trim().max(500, 'Description must be 500 characters or fewer.'),
    authorizationStatus: z.enum(AUTHORIZATION_STATUSES),
    notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.'),
  })
  .superRefine((val, ctx) => {
    const result = validateAssetIdentifier(val.assetType, val.assetIdentifier);
    if (!result.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: result.error ?? 'Invalid asset identifier format.',
        path: ['assetIdentifier'],
      });
    }
  });

export const outOfScopeEntrySchema = z
  .object({
    id: z.string().min(1),
    assetType: z.enum(ASSET_TYPES),
    assetIdentifier: z
      .string()
      .trim()
      .min(1, 'Asset identifier is required.')
      .max(300, 'Asset identifier must be 300 characters or fewer.'),
    reason: z.string().trim().max(500, 'Reason must be 500 characters or fewer.'),
    notes: z.string().trim().max(500, 'Notes must be 500 characters or fewer.'),
  })
  .superRefine((val, ctx) => {
    const result = validateAssetIdentifier(val.assetType, val.assetIdentifier);
    if (!result.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: result.error ?? 'Invalid asset identifier format.',
        path: ['assetIdentifier'],
      });
    }
  });

export const scopeDataSchema = z.object({
  inScope: z.array(scopeEntrySchema).max(250, 'Maximum of 250 in-scope entries supported.'),
  outOfScope: z.array(outOfScopeEntrySchema).max(250, 'Maximum of 250 out-of-scope entries supported.'),
});
