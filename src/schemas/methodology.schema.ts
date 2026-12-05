import { z } from 'zod';
import { METHODOLOGIES } from '../types/roe';

export const methodologySchema = z.object({
  selectedMethodologies: z.array(z.enum(METHODOLOGIES)),
  projectObjectives: z
    .string()
    .trim()
    .max(4000, 'Project Objectives must be 4,000 characters or fewer.'),
  customMethodologyDetails: z
    .string()
    .trim()
    .max(4000, 'Custom Methodology Details must be 4,000 characters or fewer.'),
});
