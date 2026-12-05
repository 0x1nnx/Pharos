import { describe, expect, it } from 'vitest';
import { createInitialROEData } from '../src/data/defaultROE';
import { emergencyDataSchema } from '../src/schemas/emergency.schema';
import { isValidIsoDate, projectInfoSchema } from '../src/schemas/project.schema';
import { rulesDataSchema } from '../src/schemas/rules.schema';
import { scheduleDataSchema } from '../src/schemas/schedule.schema';
import { scopeEntrySchema } from '../src/schemas/scope.schema';
import { evaluateROEReadiness } from '../src/services/validationService';
import { HIGH_IMPACT_ACTIVITIES } from '../src/types/roe';

describe('Form Schemas & Safe Defaults', () => {
  it('validates ISO dates and rejects invalid calendar dates and inverted ranges', () => {
    expect(isValidIsoDate('2026-11-19')).toBe(true);
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);

    const invalidProject = projectInfoSchema.safeParse({
      projectName: 'Core Pentest',
      clientOrganization: 'Acme Bank',
      testingOrganization: 'RedTeam Co',
      leadTester: 'Alex Vance',
      clientRepresentative: '',
      projectDescription: '',
      executiveSummary: '',
      projectStartDate: '2026-12-10',
      projectEndDate: '2026-12-01',
      documentVersion: '1.0',
      documentClassification: 'Confidential',
    });
    expect(invalidProject.success).toBe(false);
  });

  it('validates schedule date ordering', () => {
    const badSchedule = scheduleDataSchema.safeParse({
      startDate: '2026-11-20',
      endDate: '2026-11-10',
      permittedDays: ['Monday'],
      permittedHours: '09:00-17:00',
      timeZone: 'UTC',
      testingWindows: [],
      maintenanceWindows: '',
      blackoutPeriods: [],
      scheduledInterruptions: '',
    });
    expect(badSchedule.success).toBe(false);
  });

  it('validates emergency contact email and phone formats', () => {
    const badEmergency = emergencyDataSchema.safeParse({
      emergencyContactName: 'SOC Lead',
      emergencyContactEmail: 'not-an-email',
      emergencyContactPhone: 'abc',
      secondaryEmergencyContact: '',
      incidentEscalationProcedure: '',
      emergencyStopConditions: '',
      testTerminationProcedure: '',
      communicationRequirements: '',
      reportingProcess: '',
    });
    expect(badEmergency.success).toBe(false);
  });

  it('validates scope entry formats via Zod', () => {
    const valid = scopeEntrySchema.safeParse({
      id: '1',
      assetType: 'CIDR Network',
      assetIdentifier: '10.10.0.0/16',
      description: 'Internal staging subnet',
      authorizationStatus: 'Authorized',
      notes: '',
    });
    expect(valid.success).toBe(true);

    const invalid = scopeEntrySchema.safeParse({
      id: '2',
      assetType: 'URL',
      assetIdentifier: 'javascript:alert(1)',
      description: '',
      authorizationStatus: 'Authorized',
      notes: '',
    });
    expect(invalid.success).toBe(false);
  });

  it('never automatically authorizes dangerous testing activities in default state', () => {
    const initial = createInitialROEData();
    const rulesParsed = rulesDataSchema.safeParse(initial.rules);
    expect(rulesParsed.success).toBe(true);

    for (const rule of initial.rules.activities) {
      expect(rule.status).not.toBe('Allowed');
      if (HIGH_IMPACT_ACTIVITIES.has(rule.activity)) {
        expect(rule.status).toBe('Prohibited');
      }
    }
  });

  it('resets state cleanly back to initial defaults', () => {
    const data = createInitialROEData();
    data.projectInfo.projectName = 'Modified Project';
    data.authorization.hasPreparationAuthority = true;

    const reset = createInitialROEData();
    expect(reset.projectInfo.projectName).toBe('');
    expect(reset.authorization.hasPreparationAuthority).toBe(false);
    expect(reset.scope.inScope).toHaveLength(0);
  });
});

describe('Smart Document Readiness Checker', () => {
  it('flags missing fields, scope conflicts, and unguarded dangerous activities', () => {
    const data = createInitialROEData();
    data.projectInfo.projectName = 'Alpha Engagement';
    data.projectInfo.clientOrganization = 'Alpha Corp';
    data.projectInfo.testingOrganization = 'SecLab';
    data.scope.inScope.push({
      id: 'in-1',
      assetType: 'CIDR Network',
      assetIdentifier: '10.50.0.0/16',
      description: 'Corporate network',
      authorizationStatus: 'Conditional',
      notes: '',
    });
    data.scope.outOfScope.push({
      id: 'out-1',
      assetType: 'IP Address',
      assetIdentifier: '10.50.12.4',
      reason: 'Domain Controller',
      notes: '',
    });

    // Enable DoS without detailed restrictions
    const dosRule = data.rules.activities.find((a) => a.activity === 'Denial of Service Testing');
    if (dosRule) {
      dosRule.status = 'Allowed';
      dosRule.restrictions = '';
    }

    const report = evaluateROEReadiness(data);
    expect(report.isExportReady).toBe(false);
    expect(report.errors.some((e) => e.id.startsWith('scope-conflict-'))).toBe(true);
    expect(report.errors.some((e) => e.id === 'missing-authority-confirmation')).toBe(true);
    expect(
      report.warnings.some((w) => w.id === 'unrestricted-high-risk-Denial of Service Testing')
    ).toBe(true);
    expect(report.warnings.some((w) => w.id === 'no-explicit-authorized-assets')).toBe(true);
  });
});
