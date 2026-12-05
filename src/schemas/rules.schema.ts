import { z } from 'zod';
import { RULE_STATUSES, TESTING_ACTIVITIES } from '../types/roe';

export const activityRuleSchema = z.object({
  activity: z.enum(TESTING_ACTIVITIES),
  status: z.enum(RULE_STATUSES),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be 1,000 characters or fewer.'),
  restrictions: z
    .string()
    .trim()
    .max(1000, 'Restrictions must be 1,000 characters or fewer.'),
});

export const rulesDataSchema = z.object({
  activities: z.array(activityRuleSchema).length(TESTING_ACTIVITIES.length),
  generalRestrictions: z
    .string()
    .trim()
    .max(4000, 'General Restrictions must be 4,000 characters or fewer.'),
});
