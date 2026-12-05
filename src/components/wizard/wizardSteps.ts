import type { WizardStepId } from '../../types/roe';

export interface WizardStepMeta {
  id: WizardStepId;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  {
    id: 'project-info',
    number: 1,
    title: 'Project Information',
    shortTitle: 'Project Info',
    description: 'Engagement identity, organizations, lead personnel, version, and classification.',
  },
  {
    id: 'scope',
    number: 2,
    title: 'Scope Definition',
    shortTitle: 'Scope',
    description: 'Authorized targets, IP/CIDR blocks, domains, URLs, and explicit exclusions.',
  },
  {
    id: 'methodology',
    number: 3,
    title: 'Testing Methodology',
    shortTitle: 'Methodology',
    description: 'Assessment approaches, project objectives, and custom methodology details.',
  },
  {
    id: 'rules',
    number: 4,
    title: 'Rules and Restrictions',
    shortTitle: 'Rules',
    description: 'Granular Allowed, Prohibited, or Prior Approval permissions across 14 activities.',
  },
  {
    id: 'schedule',
    number: 5,
    title: 'Testing Schedule',
    shortTitle: 'Schedule',
    description: 'Authorized dates, hours, time zone, testing windows, and blackout periods.',
  },
  {
    id: 'emergency',
    number: 6,
    title: 'Emergency Procedures',
    shortTitle: 'Emergency',
    description: 'Emergency stop conditions, escalation contacts, and test termination protocol.',
  },
  {
    id: 'communication',
    number: 7,
    title: 'Communication Plan',
    shortTitle: 'Communication',
    description: 'Approved reporting channels, cadence, severity escalation, and contacts.',
  },
  {
    id: 'data-handling',
    number: 8,
    title: 'Data Handling',
    shortTitle: 'Data Handling',
    description: 'Data minimization, retention, encryption, evidence storage, and destruction.',
  },
  {
    id: 'authorization',
    number: 9,
    title: 'Authorization',
    shortTitle: 'Authorization',
    description: 'Approval statement, authorized personnel, sign-off blocks, and confirmation.',
  },
  {
    id: 'review',
    number: 10,
    title: 'Review and Generate',
    shortTitle: 'Generate',
    description: 'Readiness verification, live document preview, and local PDF / DOCX export.',
  },
];
