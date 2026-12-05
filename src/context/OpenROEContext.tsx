import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  createDefaultSettings,
  createNewEngagement,
  makeLocalId,
} from '../data/defaultEngagement';
import { MANDATORY_SECURITY_SECTIONS, REPORT_TEMPLATES_META } from '../data/reportTemplates';
import { REPORT_TEMPLATES_META_BG } from '../data/i18nEnums';
import {
  bumpDocumentVersion,
  getDefaultDocRequirement,
  getEngagementGovernance,
  mapLifecycleToLegacyAuthStatus,
} from '../data/defaultGovernance';
import { canSetAuthorizationStatus } from '../services/authorizationService';
import {
  validateApprovalTransition,
  validateStateTransition,
} from '../services/governanceValidationService';
import type {
  ApprovalRecord,
  AuthorityVerificationItem,
  AuthorizationChangeRequest,
  AuthorizationDocumentRecord,
  AuthorizationDocumentType,
  AuthorizationEvidenceItem,
  AuthorizationLetterData,
  AuthorizationLifecycleState,
  ChangeRequestType,
  DocumentPackageManifest,
  EmergencyEventType,
  EmergencyGovernanceEvent,
} from '../types/governance';
import type {
  AppNavSection,
  AuthorizationChecklistKey,
  Engagement,
  EngagementAuthorizationStatus,
  EvidenceItem,
  ExperienceMode,
  FindingStatus,
  GeneratedDocumentRecord,
  LanguageCode,
  PlatformSettings,
  ReportConfiguration,
  RetestOutcome,
  ScopeAsset,
  ThemeMode,
  VulnerabilityFinding,
} from '../types/platform';
import type { ROEDocumentData } from '../types/roe';
import { roeScopeToScopeAssets, scopeAssetsToRoeScope } from '../utils/scopeSync';
import { sanitizeSingleLine, sanitizeText, stripDangerousKeys } from '../utils/sanitization';

export const SESSION_COLLECTION_LIMITS = {
  MAX_ENGAGEMENTS: 25,
  MAX_SCOPE_ASSETS: 500,
  MAX_FINDINGS: 300,
  MAX_EVIDENCE_ITEMS: 50,
  MAX_RETESTS: 500,
  MAX_GOV_DOCS: 50,
  MAX_CHANGE_REQUESTS: 100,
  MAX_EMERGENCY_EVENTS: 100,
  MAX_AUTH_EVIDENCE: 50,
  MAX_GENERATED_DOCS: 200,
} as const;

export type NewEngagementInput = Partial<
  Pick<
    Engagement,
    | 'projectName'
    | 'clientOrganization'
    | 'testingOrganization'
    | 'engagementType'
    | 'leadTester'
    | 'clientRepresentative'
    | 'startDate'
    | 'endDate'
    | 'status'
    | 'description'
    | 'projectObjectives'
  >
>;

export type NewFindingInput = Omit<
  VulnerabilityFinding,
  'id' | 'findingId' | 'engagementId' | 'createdAt' | 'updatedAt'
>;

export type NewEvidenceInput = Omit<EvidenceItem, 'id' | 'engagementId' | 'uploadedAt'>;

export interface NewRetestInput {
  findingId: string;
  retestDate: string;
  newStatus: FindingStatus;
  outcome: RetestOutcome;
  retestNotes: string;
  evidenceIds: string[];
  testerNotes: string;
}

interface OpenROEContextValue {
  activeSection: AppNavSection;
  setActiveSection: (section: AppNavSection) => void;
  engagements: Engagement[];
  activeEngagementId: string | null;
  activeEngagement: Engagement | null;
  setActiveEngagementId: (id: string | null) => void;
  generatedDocuments: GeneratedDocumentRecord[];
  settings: PlatformSettings;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
  createEngagement: (input: NewEngagementInput) => Engagement;
  updateEngagement: (id: string, patch: Partial<Engagement>) => void;
  deleteEngagement: (id: string) => void;
  updateEngagementROE: (id: string, updater: (prev: ROEDocumentData) => ROEDocumentData) => void;
  setScopeAssets: (engagementId: string, assets: ScopeAsset[]) => void;
  addFinding: (engagementId: string, input: NewFindingInput) => VulnerabilityFinding;
  updateFinding: (
    engagementId: string,
    findingId: string,
    patch: Partial<VulnerabilityFinding>,
    note?: string
  ) => void;
  duplicateFinding: (engagementId: string, findingId: string) => VulnerabilityFinding | null;
  deleteFinding: (engagementId: string, findingId: string) => void;
  addEvidence: (engagementId: string, input: NewEvidenceInput) => EvidenceItem;
  updateEvidence: (engagementId: string, evidenceId: string, patch: Partial<EvidenceItem>) => void;
  deleteEvidence: (engagementId: string, evidenceId: string) => void;
  recordRetest: (engagementId: string, input: NewRetestInput) => void;
  updateReportConfig: (engagementId: string, patch: Partial<ReportConfiguration>) => void;
  applyReportTemplate: (engagementId: string, template: ReportConfiguration['template']) => void;
  logGeneratedDocument: (
    record: Omit<GeneratedDocumentRecord, 'id' | 'generatedAt'>
  ) => void;
  setExperienceMode: (mode: ExperienceMode) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (language: LanguageCode) => void;
  updateAuthorizationStatus: (
    engagementId: string,
    nextStatus: EngagementAuthorizationStatus
  ) => { ok: boolean; missingRequirements: string[] };
  toggleAuthorizationChecklistItem: (
    engagementId: string,
    key: AuthorizationChecklistKey
  ) => void;
  toggleWorkflowChecklistItem: (
    engagementId: string,
    stageId: string,
    itemId: string
  ) => void;
  setWorkflowStageCompleted: (
    engagementId: string,
    stageId: string,
    completed: boolean
  ) => void;
  updateWorkflowStageNotes: (
    engagementId: string,
    stageId: string,
    notes: string
  ) => void;
  toggleReportingChecklistItem: (
    engagementId: string,
    sectionId: string,
    itemId: string
  ) => void;
  // Authorization & Engagement Governance actions
  updateScopeAssetMatrix: (
    engagementId: string,
    assetId: string,
    patch: Partial<ScopeAsset>
  ) => void;
  addGovernanceDocument: (
    engagementId: string,
    input: {
      docType: AuthorizationDocumentType;
      issuingOrg: string;
      responsibleRep: string;
      effectiveDate: string;
      expirationDate: string;
      notes: string;
    }
  ) => AuthorizationDocumentRecord;
  updateGovernanceDocument: (
    engagementId: string,
    docRecordId: string,
    patch: Partial<AuthorizationDocumentRecord>
  ) => void;
  deleteGovernanceDocument: (engagementId: string, docRecordId: string) => void;
  updateAuthorizationLetter: (
    engagementId: string,
    patch: Partial<AuthorizationLetterData>
  ) => void;
  updateAuthorityVerificationItem: (
    engagementId: string,
    itemId: string,
    patch: Partial<AuthorityVerificationItem>
  ) => void;
  updateApprovalRecord: (
    engagementId: string,
    approvalId: string,
    patch: Partial<ApprovalRecord>
  ) => { ok: boolean; reasons: string[] };
  transitionGovernanceState: (
    engagementId: string,
    targetState: AuthorizationLifecycleState,
    options?: {
      actor?: string;
      reason?: string;
      restartApprovalConfirmed?: boolean;
      revalidatedConditions?: boolean;
      confirmedDestructive?: boolean;
    }
  ) => { ok: boolean; reasons: string[] };
  addChangeRequest: (
    engagementId: string,
    input: {
      changeType: ChangeRequestType;
      reason: string;
      affectedDocuments: AuthorizationDocumentType[];
      previousValue: string;
      proposedValue: string;
      requiredApprovalCategory: ApprovalRecord['category'];
    }
  ) => AuthorizationChangeRequest;
  reviewChangeRequest: (
    engagementId: string,
    changeRequestId: string,
    decision: 'Approved' | 'Rejected' | 'Withdrawn',
    reviewerName: string
  ) => void;
  triggerEmergencyGovernanceAction: (
    engagementId: string,
    input: {
      eventType: EmergencyEventType;
      actor: string;
      reason: string;
      affectedDocIds: string[];
      acknowledgedOngoingWarning: boolean;
      notes: string;
      revalidatedConditions?: boolean;
    }
  ) => { ok: boolean; reasons: string[] };
  addAuthEvidence: (
    engagementId: string,
    input: Omit<AuthorizationEvidenceItem, 'id' | 'evidenceId' | 'uploadedAt'>
  ) => AuthorizationEvidenceItem;
  deleteAuthEvidence: (engagementId: string, evidenceId: string) => void;
  setLastPackageManifest: (
    engagementId: string,
    manifest: DocumentPackageManifest
  ) => void;
  resetAllData: () => void;
}

const OpenROEContext = createContext<OpenROEContextValue | null>(null);

export function OpenROEProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState<AppNavSection>('dashboard');
  // Purely in-memory ephemeral session state: cleared completely on page reload or reset.
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [activeEngagementId, setActiveEngagementId] = useState<string | null>(null);
  const [generatedDocuments, setGeneratedDocuments] = useState<GeneratedDocumentRecord[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(() => createDefaultSettings());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', settings.themeMode === 'dark');
    }
  }, [settings.themeMode]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = settings.language;
    }
  }, [settings.language]);

  const activeEngagement = useMemo(
    () => engagements.find((e) => e.id === activeEngagementId) ?? null,
    [engagements, activeEngagementId]
  );

  const updateSettings = useCallback((patch: Partial<PlatformSettings>) => {
    const cleanPatch = stripDangerousKeys(patch);
    setSettings((prev) => ({ ...prev, ...cleanPatch }));
  }, []);

  const setExperienceMode = useCallback((experienceMode: ExperienceMode) => {
    setSettings((prev) => ({ ...prev, experienceMode }));
  }, []);

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    setSettings((prev) => ({ ...prev, themeMode }));
  }, []);

  const setLanguage = useCallback((language: LanguageCode) => {
    setSettings((prev) => ({ ...prev, language }));
  }, []);

  const createEngagement = useCallback(
    (input: NewEngagementInput) => {
      const cleanInput = stripDangerousKeys(input);
      const created = createNewEngagement(cleanInput, engagements.length + 1, settings);
      setEngagements((prev) => {
        if (prev.length >= SESSION_COLLECTION_LIMITS.MAX_ENGAGEMENTS) {
          return prev;
        }
        return [...prev, created];
      });
      if (engagements.length < SESSION_COLLECTION_LIMITS.MAX_ENGAGEMENTS) {
        setActiveEngagementId(created.id);
      }
      return created;
    },
    [engagements.length, settings]
  );

  const updateEngagement = useCallback((id: string, patch: Partial<Engagement>) => {
    const cleanPatch = stripDangerousKeys(patch);
    const now = new Date().toISOString();
    setEngagements((prev) =>
      prev.map((eng) => {
        if (eng.id !== id) return eng;
        const next: Engagement = {
          ...eng,
          ...cleanPatch,
          updatedAt: now,
        };
        // Keep ROE projectInfo synced with engagement metadata
        next.roe = {
          ...eng.roe,
          ...(cleanPatch.roe ?? {}),
          projectInfo: {
            ...eng.roe.projectInfo,
            ...(cleanPatch.roe?.projectInfo ?? {}),
            projectName: cleanPatch.projectName ?? eng.roe.projectInfo.projectName,
            clientOrganization:
              cleanPatch.clientOrganization ?? eng.roe.projectInfo.clientOrganization,
            testingOrganization:
              cleanPatch.testingOrganization ?? eng.roe.projectInfo.testingOrganization,
            leadTester: cleanPatch.leadTester ?? eng.roe.projectInfo.leadTester,
            clientRepresentative:
              cleanPatch.clientRepresentative ?? eng.roe.projectInfo.clientRepresentative,
            projectStartDate: cleanPatch.startDate ?? eng.roe.projectInfo.projectStartDate,
            projectEndDate: cleanPatch.endDate ?? eng.roe.projectInfo.projectEndDate,
            projectDescription: cleanPatch.description ?? eng.roe.projectInfo.projectDescription,
          },
          methodology: {
            ...eng.roe.methodology,
            ...(cleanPatch.roe?.methodology ?? {}),
            projectObjectives:
              cleanPatch.projectObjectives ?? eng.roe.methodology.projectObjectives,
          },
        };
        return next;
      })
    );
  }, []);

  const deleteEngagement = useCallback((id: string) => {
    const remainingIds = engagements.filter((e) => e.id !== id);
    setEngagements((prev) => prev.filter((e) => e.id !== id));
    setActiveEngagementId((curr) => (curr === id ? remainingIds[0]?.id ?? null : curr));
  }, [engagements]);

  const updateEngagementROE = useCallback(
    (id: string, updater: (prev: ROEDocumentData) => ROEDocumentData) => {
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== id) return eng;
          const nextRoe = stripDangerousKeys(updater(eng.roe));
          const nextScopeAssets = roeScopeToScopeAssets(nextRoe.scope, eng.scopeAssets).slice(
            0,
            SESSION_COLLECTION_LIMITS.MAX_SCOPE_ASSETS
          );
          return {
            ...eng,
            projectName: nextRoe.projectInfo.projectName || eng.projectName,
            clientOrganization:
              nextRoe.projectInfo.clientOrganization || eng.clientOrganization,
            testingOrganization:
              nextRoe.projectInfo.testingOrganization || eng.testingOrganization,
            leadTester: nextRoe.projectInfo.leadTester || eng.leadTester,
            clientRepresentative:
              nextRoe.projectInfo.clientRepresentative || eng.clientRepresentative,
            startDate: nextRoe.projectInfo.projectStartDate || eng.startDate,
            endDate: nextRoe.projectInfo.projectEndDate || eng.endDate,
            description: nextRoe.projectInfo.projectDescription || eng.description,
            projectObjectives:
              nextRoe.methodology.projectObjectives || eng.projectObjectives,
            roe: nextRoe,
            scopeAssets: nextScopeAssets,
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const setScopeAssets = useCallback((engagementId: string, assets: ScopeAsset[]) => {
    const cleanAssets = stripDangerousKeys(assets).slice(
      0,
      SESSION_COLLECTION_LIMITS.MAX_SCOPE_ASSETS
    );
    const now = new Date().toISOString();
    setEngagements((prev) =>
      prev.map((eng) => {
        if (eng.id !== engagementId) return eng;
        const syncedRoeScope = scopeAssetsToRoeScope(cleanAssets);
        return {
          ...eng,
          scopeAssets: cleanAssets,
          roe: {
            ...eng.roe,
            scope: syncedRoeScope,
          },
          updatedAt: now,
        };
      })
    );
  }, []);

  const addFinding = useCallback(
    (engagementId: string, input: NewFindingInput) => {
      const cleanInput = stripDangerousKeys(input);
      const now = new Date().toISOString();
      const target = engagements.find((e) => e.id === engagementId);
      const nextNum = (target?.findings.length ?? 0) + 1;
      const created: VulnerabilityFinding = {
        ...cleanInput,
        id: makeLocalId('fnd'),
        findingId: `FND-${String(nextNum).padStart(3, '0')}`,
        engagementId,
        createdAt: now,
        updatedAt: now,
      };
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          if (eng.findings.length >= SESSION_COLLECTION_LIMITS.MAX_FINDINGS) {
            return eng;
          }
          const resolvedFindingId = `FND-${String(eng.findings.length + 1).padStart(3, '0')}`;
          const finalFinding: VulnerabilityFinding = {
            ...created,
            findingId: resolvedFindingId,
          };
          return {
            ...eng,
            findings: [...eng.findings, finalFinding],
            reportConfig: {
              ...eng.reportConfig,
              selectedFindingIds: [...eng.reportConfig.selectedFindingIds, finalFinding.id],
            },
            updatedAt: now,
          };
        })
      );
      return created;
    },
    [engagements]
  );

  const updateFinding = useCallback(
    (
      engagementId: string,
      findingId: string,
      patch: Partial<VulnerabilityFinding>,
      note = 'Updated via Vulnerability Management'
    ) => {
      const cleanPatch = stripDangerousKeys(patch);
      const safeNote = sanitizeSingleLine(note, 300);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const existing = eng.findings.find((f) => f.id === findingId);
          if (!existing) return eng;

          const statusChanged = cleanPatch.status && cleanPatch.status !== existing.status;
          const nextFindings = eng.findings.map((f) =>
            f.id === findingId ? { ...f, ...cleanPatch, updatedAt: now } : f
          );
          const nextHistory = statusChanged
            ? [
                ...eng.statusHistory,
                {
                  id: makeLocalId('hist'),
                  findingId,
                  changedAt: now,
                  fromStatus: existing.status,
                  toStatus: cleanPatch.status!,
                  source: 'Finding Editor' as const,
                  note: safeNote,
                },
              ].slice(-SESSION_COLLECTION_LIMITS.MAX_RETESTS)
            : eng.statusHistory;

          return {
            ...eng,
            findings: nextFindings,
            statusHistory: nextHistory,
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const duplicateFinding = useCallback(
    (engagementId: string, findingId: string) => {
      const now = new Date().toISOString();
      const copySuffix = settings.language === 'bg' ? '(Копие)' : '(Copy)';
      const target = engagements.find((e) => e.id === engagementId);
      const source = target?.findings.find((f) => f.id === findingId);
      if (!target || !source || target.findings.length >= SESSION_COLLECTION_LIMITS.MAX_FINDINGS) {
        return null;
      }
      const duplicated: VulnerabilityFinding = {
        ...source,
        id: makeLocalId('fnd'),
        findingId: `FND-${String(target.findings.length + 1).padStart(3, '0')}`,
        title: sanitizeSingleLine(`${source.title} ${copySuffix}`, 220),
        createdAt: now,
        updatedAt: now,
      };
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          if (eng.findings.length >= SESSION_COLLECTION_LIMITS.MAX_FINDINGS) return eng;
          return {
            ...eng,
            findings: [...eng.findings, duplicated],
            reportConfig: {
              ...eng.reportConfig,
              selectedFindingIds: [...eng.reportConfig.selectedFindingIds, duplicated.id],
            },
            updatedAt: now,
          };
        })
      );
      return duplicated;
    },
    [engagements, settings.language]
  );

  const deleteFinding = useCallback((engagementId: string, findingId: string) => {
    const now = new Date().toISOString();
    setEngagements((prev) =>
      prev.map((eng) => {
        if (eng.id !== engagementId) return eng;
        return {
          ...eng,
          findings: eng.findings.filter((f) => f.id !== findingId),
          retests: eng.retests.filter((r) => r.findingId !== findingId),
          statusHistory: eng.statusHistory.filter((h) => h.findingId !== findingId),
          evidence: eng.evidence.map((ev) =>
            ev.findingId === findingId ? { ...ev, findingId: null } : ev
          ),
          reportConfig: {
            ...eng.reportConfig,
            selectedFindingIds: eng.reportConfig.selectedFindingIds.filter(
              (id) => id !== findingId
            ),
          },
          updatedAt: now,
        };
      })
    );
  }, []);

  const addEvidence = useCallback((engagementId: string, input: NewEvidenceInput) => {
    const cleanInput = stripDangerousKeys(input);
    const now = new Date().toISOString();
    const created: EvidenceItem = {
      ...cleanInput,
      id: makeLocalId('evd'),
      engagementId,
      uploadedAt: now,
    };
    setEngagements((prev) =>
      prev.map((eng) => {
        if (eng.id !== engagementId) return eng;
        if (eng.evidence.length >= SESSION_COLLECTION_LIMITS.MAX_EVIDENCE_ITEMS) {
          return eng;
        }
        const nextFindings = cleanInput.findingId
          ? eng.findings.map((f) =>
              f.id === cleanInput.findingId
                ? { ...f, evidenceIds: [...f.evidenceIds, created.id], updatedAt: now }
                : f
            )
          : eng.findings;
        return {
          ...eng,
          evidence: [...eng.evidence, created],
          findings: nextFindings,
          reportConfig: cleanInput.includeInReport
            ? {
                ...eng.reportConfig,
                selectedEvidenceIds: [...eng.reportConfig.selectedEvidenceIds, created.id],
              }
            : eng.reportConfig,
          updatedAt: now,
        };
      })
    );
    return created;
  }, []);

  const updateEvidence = useCallback(
    (engagementId: string, evidenceId: string, patch: Partial<EvidenceItem>) => {
      const cleanPatch = stripDangerousKeys(patch);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const nextEvidence = eng.evidence.map((ev) =>
            ev.id === evidenceId ? { ...ev, ...cleanPatch } : ev
          );
          let nextSelectedEvidence = eng.reportConfig.selectedEvidenceIds;
          if (typeof cleanPatch.includeInReport === 'boolean') {
            nextSelectedEvidence = cleanPatch.includeInReport
              ? Array.from(new Set([...nextSelectedEvidence, evidenceId]))
              : nextSelectedEvidence.filter((id) => id !== evidenceId);
          }
          return {
            ...eng,
            evidence: nextEvidence,
            reportConfig: {
              ...eng.reportConfig,
              selectedEvidenceIds: nextSelectedEvidence,
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const deleteEvidence = useCallback((engagementId: string, evidenceId: string) => {
    const now = new Date().toISOString();
    setEngagements((prev) =>
      prev.map((eng) => {
        if (eng.id !== engagementId) return eng;
        return {
          ...eng,
          evidence: eng.evidence.filter((ev) => ev.id !== evidenceId),
          findings: eng.findings.map((f) => ({
            ...f,
            evidenceIds: f.evidenceIds.filter((id) => id !== evidenceId),
          })),
          reportConfig: {
            ...eng.reportConfig,
            selectedEvidenceIds: eng.reportConfig.selectedEvidenceIds.filter(
              (id) => id !== evidenceId
            ),
          },
          updatedAt: now,
        };
      })
    );
  }, []);

  const recordRetest = useCallback((engagementId: string, input: NewRetestInput) => {
    const cleanInput = stripDangerousKeys(input);
    const now = new Date().toISOString();
    setEngagements((prev) =>
      prev.map((eng) => {
        if (eng.id !== engagementId) return eng;
        if (eng.retests.length >= SESSION_COLLECTION_LIMITS.MAX_RETESTS) return eng;
        const finding = eng.findings.find((f) => f.id === cleanInput.findingId);
        if (!finding) return eng;

        const retest = {
          id: makeLocalId('ret'),
          engagementId,
          findingId: cleanInput.findingId,
          retestDate: sanitizeSingleLine(cleanInput.retestDate, 32),
          previousStatus: finding.status,
          newStatus: cleanInput.newStatus,
          outcome: cleanInput.outcome,
          retestNotes: sanitizeText(cleanInput.retestNotes, 4000),
          evidenceIds: cleanInput.evidenceIds,
          testerNotes: sanitizeText(cleanInput.testerNotes, 4000),
          recordedAt: now,
        };

        const historyEntry = {
          id: makeLocalId('hist'),
          findingId: cleanInput.findingId,
          changedAt: now,
          fromStatus: finding.status,
          toStatus: cleanInput.newStatus,
          source: 'Retesting Module' as const,
          note: `${cleanInput.outcome}: ${sanitizeSingleLine(cleanInput.retestNotes, 300)}`,
        };

        return {
          ...eng,
          retests: [...eng.retests, retest],
          statusHistory: [...eng.statusHistory, historyEntry].slice(
            -SESSION_COLLECTION_LIMITS.MAX_RETESTS
          ),
          findings: eng.findings.map((f) =>
            f.id === cleanInput.findingId ? { ...f, status: cleanInput.newStatus, updatedAt: now } : f
          ),
          updatedAt: now,
        };
      })
    );
  }, []);

  const updateReportConfig = useCallback(
    (engagementId: string, patch: Partial<ReportConfiguration>) => {
      const cleanPatch = stripDangerousKeys(patch);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const nextSections = cleanPatch.includedSections
            ? { ...cleanPatch.includedSections }
            : { ...eng.reportConfig.includedSections };
          // Mandatory security & authorization sections cannot be disabled
          for (const key of MANDATORY_SECURITY_SECTIONS) {
            nextSections[key] = true;
          }
          return {
            ...eng,
            reportConfig: {
              ...eng.reportConfig,
              ...cleanPatch,
              includedSections: nextSections,
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const applyReportTemplate = useCallback(
    (engagementId: string, template: ReportConfiguration['template']) => {
      const meta =
        settings.language === 'bg'
          ? REPORT_TEMPLATES_META_BG[template]
          : REPORT_TEMPLATES_META[template];
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const nextSections = { ...eng.reportConfig.includedSections };
          for (const key of MANDATORY_SECURITY_SECTIONS) {
            nextSections[key] = true;
          }
          return {
            ...eng,
            reportConfig: {
              ...eng.reportConfig,
              template,
              testingLimitations: meta.defaultLimitations,
              conclusion: meta.defaultConclusion,
              includedSections: nextSections,
            },
            updatedAt: now,
          };
        })
      );
    },
    [settings.language]
  );

  const logGeneratedDocument = useCallback(
    (record: Omit<GeneratedDocumentRecord, 'id' | 'generatedAt'>) => {
      const cleanRecord = stripDangerousKeys(record);
      setGeneratedDocuments((prev) =>
        [
          {
            ...cleanRecord,
            id: makeLocalId('doc'),
            generatedAt: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, SESSION_COLLECTION_LIMITS.MAX_GENERATED_DOCS)
      );
    },
    []
  );

  const updateAuthorizationStatus = useCallback(
    (
      engagementId: string,
      nextStatus: EngagementAuthorizationStatus
    ): { ok: boolean; missingRequirements: string[] } => {
      const target = engagements.find((e) => e.id === engagementId);
      if (!target) {
        return {
          ok: false,
          missingRequirements: [
            settings.language === 'bg' ? 'Ангажиментът не е намерен.' : 'Engagement not found.',
          ],
        };
      }
      const guard = canSetAuthorizationStatus(target, nextStatus, settings.language);
      if (!guard.allowed) {
        return { ok: false, missingRequirements: guard.missingRequirements };
      }
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) =>
          eng.id === engagementId
            ? { ...eng, authorizationStatus: nextStatus, updatedAt: now }
            : eng
        )
      );
      return { ok: true, missingRequirements: [] };
    },
    [engagements, settings.language]
  );

  const toggleAuthorizationChecklistItem = useCallback(
    (engagementId: string, key: AuthorizationChecklistKey) => {
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const nextChecklist = {
            ...eng.authorizationChecklist,
            [key]: !eng.authorizationChecklist[key],
          };
          // If an item is unchecked while status was Authorized, revoke back to Authorization Pending
          const anyUnchecked = Object.values(nextChecklist).some((v) => !v);
          const nextAuthStatus =
            eng.authorizationStatus === 'Authorized' && anyUnchecked
              ? 'Authorization Pending'
              : eng.authorizationStatus;
          return {
            ...eng,
            authorizationChecklist: nextChecklist,
            authorizationStatus: nextAuthStatus,
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const toggleWorkflowChecklistItem = useCallback(
    (engagementId: string, stageId: string, itemId: string) => {
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const existing = eng.workflowProgress[stageId] ?? {
            checkedItems: [],
            completed: false,
            notes: '',
          };
          const exists = existing.checkedItems.includes(itemId);
          const nextChecked = exists
            ? existing.checkedItems.filter((i) => i !== itemId)
            : [...existing.checkedItems, itemId];
          return {
            ...eng,
            workflowProgress: {
              ...eng.workflowProgress,
              [stageId]: {
                ...existing,
                checkedItems: nextChecked,
              },
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const setWorkflowStageCompleted = useCallback(
    (engagementId: string, stageId: string, completed: boolean) => {
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const existing = eng.workflowProgress[stageId] ?? {
            checkedItems: [],
            completed: false,
            notes: '',
          };
          return {
            ...eng,
            workflowProgress: {
              ...eng.workflowProgress,
              [stageId]: {
                ...existing,
                completed,
              },
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const updateWorkflowStageNotes = useCallback(
    (engagementId: string, stageId: string, notes: string) => {
      const safeNotes = sanitizeText(notes, 4000);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const existing = eng.workflowProgress[stageId] ?? {
            checkedItems: [],
            completed: false,
            notes: '',
          };
          return {
            ...eng,
            workflowProgress: {
              ...eng.workflowProgress,
              [stageId]: {
                ...existing,
                notes: safeNotes,
              },
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const toggleReportingChecklistItem = useCallback(
    (engagementId: string, sectionId: string, itemId: string) => {
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const current = eng.reportingChecklistProgress[sectionId] ?? [];
          const next = current.includes(itemId)
            ? current.filter((i) => i !== itemId)
            : [...current, itemId];
          return {
            ...eng,
            reportingChecklistProgress: {
              ...eng.reportingChecklistProgress,
              [sectionId]: next,
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const updateScopeAssetMatrix = useCallback(
    (engagementId: string, assetId: string, patch: Partial<ScopeAsset>) => {
      const cleanPatch = stripDangerousKeys(patch);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const nextAssets = eng.scopeAssets.map((a) => {
            if (a.id !== assetId) return a;
            const merged = { ...a, ...cleanPatch };
            // Sync ROE asset authorizationStatus cleanly without ever auto-authorizing Out of Scope
            let nextRoeAuth = merged.authorizationStatus;
            if (merged.matrixStatus === 'Authorized') {
              nextRoeAuth = 'Authorized';
            } else if (merged.matrixStatus === 'Restricted') {
              nextRoeAuth = 'Conditional';
            } else if (
              merged.matrixStatus === 'Pending' ||
              merged.matrixStatus === 'Not Authorized' ||
              merged.matrixStatus === 'Expired' ||
              merged.matrixStatus === 'Revoked'
            ) {
              nextRoeAuth = 'Pending Written Approval';
            }
            return { ...merged, authorizationStatus: nextRoeAuth };
          });
          return {
            ...eng,
            scopeAssets: nextAssets,
            roe: {
              ...eng.roe,
              scope: scopeAssetsToRoeScope(nextAssets),
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const addGovernanceDocument = useCallback(
    (
      engagementId: string,
      input: {
        docType: AuthorizationDocumentType;
        issuingOrg: string;
        responsibleRep: string;
        effectiveDate: string;
        expirationDate: string;
        notes: string;
      }
    ): AuthorizationDocumentRecord => {
      const cleanInput = stripDangerousKeys(input);
      const now = new Date().toISOString();
      const createdDate = now.slice(0, 10);
      const target = engagements.find((e) => e.id === engagementId);
      const existingCount = target ? getEngagementGovernance(target).documents.length : 0;
      const created: AuthorizationDocumentRecord = {
        id: makeLocalId('adoc'),
        docId: `AUTH-DOC-${String(existingCount + 1).padStart(2, '0')}`,
        docType: cleanInput.docType,
        requirement: getDefaultDocRequirement(cleanInput.docType),
        version: '1.0',
        createdAt: createdDate,
        effectiveDate: sanitizeSingleLine(cleanInput.effectiveDate, 32),
        expirationDate: sanitizeSingleLine(cleanInput.expirationDate, 32),
        issuingOrg: sanitizeSingleLine(cleanInput.issuingOrg, 200),
        responsibleRep: sanitizeSingleLine(cleanInput.responsibleRep, 200),
        approvalStatus: 'Pending',
        supportingEvidenceIds: [],
        notes: sanitizeText(cleanInput.notes, 2000),
      };
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          if (gov.documents.length >= SESSION_COLLECTION_LIMITS.MAX_GOV_DOCS) {
            return eng;
          }
          const finalDoc: AuthorizationDocumentRecord = {
            ...created,
            docId: `AUTH-DOC-${String(gov.documents.length + 1).padStart(2, '0')}`,
          };
          return {
            ...eng,
            governance: {
              ...gov,
              documents: [...gov.documents, finalDoc],
            },
            updatedAt: now,
          };
        })
      );
      return created;
    },
    [engagements]
  );

  const updateGovernanceDocument = useCallback(
    (engagementId: string, docRecordId: string, patch: Partial<AuthorizationDocumentRecord>) => {
      const cleanPatch = stripDangerousKeys(patch);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          return {
            ...eng,
            governance: {
              ...gov,
              documents: gov.documents.map((d) =>
                d.id === docRecordId ? { ...d, ...cleanPatch } : d
              ),
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const deleteGovernanceDocument = useCallback(
    (engagementId: string, docRecordId: string) => {
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          return {
            ...eng,
            governance: {
              ...gov,
              documents: gov.documents.filter((d) => d.id !== docRecordId),
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const updateAuthorizationLetter = useCallback(
    (engagementId: string, patch: Partial<AuthorizationLetterData>) => {
      const cleanPatch = stripDangerousKeys(patch);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          return {
            ...eng,
            governance: {
              ...gov,
              letter: {
                ...gov.letter,
                ...cleanPatch,
              },
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const updateAuthorityVerificationItem = useCallback(
    (engagementId: string, itemId: string, patch: Partial<AuthorityVerificationItem>) => {
      const cleanPatch = stripDangerousKeys(patch);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          return {
            ...eng,
            governance: {
              ...gov,
              authorityVerification: gov.authorityVerification.map((item) =>
                item.id === itemId ? { ...item, ...cleanPatch } : item
              ),
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const updateApprovalRecord = useCallback(
    (
      engagementId: string,
      approvalId: string,
      patch: Partial<ApprovalRecord>
    ): { ok: boolean; reasons: string[] } => {
      const cleanPatch = stripDangerousKeys(patch);
      const target = engagements.find((e) => e.id === engagementId);
      if (!target) {
        return {
          ok: false,
          reasons: [
            settings.language === 'bg' ? 'Ангажиментът не е намерен.' : 'Engagement not found.',
          ],
        };
      }
      const gov = getEngagementGovernance(target);
      const currentRecord = gov.approvals.find((a) => a.id === approvalId);
      if (!currentRecord) {
        return {
          ok: false,
          reasons: [
            settings.language === 'bg'
              ? 'Записът за одобрение не е намерен.'
              : 'Approval record not found.',
          ],
        };
      }
      const nextStatus = cleanPatch.status ?? currentRecord.status;
      const check = validateApprovalTransition(
        currentRecord,
        nextStatus,
        cleanPatch,
        settings.language
      );
      if (!check.allowed) {
        return { ok: false, reasons: check.reasons };
      }

      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const g = getEngagementGovernance(eng);
          return {
            ...eng,
            governance: {
              ...g,
              approvals: g.approvals.map((a) =>
                a.id === approvalId ? { ...a, ...cleanPatch, updatedAt: now } : a
              ),
            },
            updatedAt: now,
          };
        })
      );
      return { ok: true, reasons: [] };
    },
    [engagements, settings.language]
  );

  const transitionGovernanceState = useCallback(
    (
      engagementId: string,
      targetState: AuthorizationLifecycleState,
      options?: {
        actor?: string;
        reason?: string;
        restartApprovalConfirmed?: boolean;
        revalidatedConditions?: boolean;
        confirmedDestructive?: boolean;
      }
    ): { ok: boolean; reasons: string[] } => {
      const cleanOptions = options ? stripDangerousKeys(options) : undefined;
      const target = engagements.find((e) => e.id === engagementId);
      if (!target) {
        return {
          ok: false,
          reasons: [
            settings.language === 'bg' ? 'Ангажиментът не е намерен.' : 'Engagement not found.',
          ],
        };
      }
      const check = validateStateTransition(target, targetState, cleanOptions, settings.language);
      if (!check.allowed) {
        return { ok: false, reasons: check.reasons };
      }

      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          const historyEntry = {
            id: makeLocalId('st'),
            fromState: gov.lifecycleState,
            toState: targetState,
            timestamp: now,
            actor: sanitizeSingleLine(
              cleanOptions?.actor || eng.leadTester || 'Governance Reviewer',
              200
            ),
            reason: sanitizeText(cleanOptions?.reason || `Transitioned to ${targetState}`, 2000),
            isEmergencyAction: targetState === 'Suspended' || targetState === 'Revoked',
          };
          return {
            ...eng,
            authorizationStatus: mapLifecycleToLegacyAuthStatus(targetState),
            governance: {
              ...gov,
              lifecycleState: targetState,
              stateHistory: [...gov.stateHistory, historyEntry].slice(-200),
            },
            updatedAt: now,
          };
        })
      );
      return { ok: true, reasons: [] };
    },
    [engagements, settings.language]
  );

  const addChangeRequest = useCallback(
    (
      engagementId: string,
      input: {
        changeType: ChangeRequestType;
        reason: string;
        affectedDocuments: AuthorizationDocumentType[];
        previousValue: string;
        proposedValue: string;
        requiredApprovalCategory: ApprovalRecord['category'];
      }
    ): AuthorizationChangeRequest => {
      const cleanInput = stripDangerousKeys(input);
      const now = new Date().toISOString();
      const target = engagements.find((e) => e.id === engagementId);
      const currentCount = target ? getEngagementGovernance(target).changeRequests.length : 0;
      const created: AuthorizationChangeRequest = {
        id: makeLocalId('chg'),
        changeId: `CHG-${String(currentCount + 1).padStart(3, '0')}`,
        changeType: cleanInput.changeType,
        reason: sanitizeText(cleanInput.reason, 2000),
        affectedDocuments: cleanInput.affectedDocuments,
        previousValue: sanitizeText(cleanInput.previousValue, 2000),
        proposedValue: sanitizeText(cleanInput.proposedValue, 2000),
        status: 'Pending Approval',
        requiredApprovalCategory: cleanInput.requiredApprovalCategory,
        approvedBy: '',
        approvedAt: '',
        resultingVersion: '',
        createdAt: now,
      };
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          if (gov.changeRequests.length >= SESSION_COLLECTION_LIMITS.MAX_CHANGE_REQUESTS) {
            return eng;
          }
          const finalCr: AuthorizationChangeRequest = {
            ...created,
            changeId: `CHG-${String(gov.changeRequests.length + 1).padStart(3, '0')}`,
          };
          return {
            ...eng,
            governance: {
              ...gov,
              changeRequests: [...gov.changeRequests, finalCr],
            },
            updatedAt: now,
          };
        })
      );
      return created;
    },
    [engagements]
  );

  const reviewChangeRequest = useCallback(
    (
      engagementId: string,
      changeRequestId: string,
      decision: 'Approved' | 'Rejected' | 'Withdrawn',
      reviewerName: string
    ) => {
      const safeReviewer = sanitizeSingleLine(reviewerName, 200);
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          const cr = gov.changeRequests.find((c) => c.id === changeRequestId);
          if (!cr) return eng;

          let nextDocuments = gov.documents;
          let nextLetter = gov.letter;
          let bumpedSummary = cr.resultingVersion;

          if (decision === 'Approved') {
            const bumpedVersions: string[] = [];
            nextDocuments = gov.documents.map((doc) => {
              if (cr.affectedDocuments.includes(doc.docType)) {
                const nextVer = bumpDocumentVersion(doc.version);
                bumpedVersions.push(`${doc.docType} v${nextVer}`);
                return { ...doc, version: nextVer };
              }
              return doc;
            });
            if (cr.affectedDocuments.includes('Authorization Letter')) {
              const nextLetterVer = bumpDocumentVersion(gov.letter.documentVersion);
              nextLetter = { ...gov.letter, documentVersion: nextLetterVer };
            }
            bumpedSummary =
              bumpedVersions.length > 0
                ? bumpedVersions.join('; ')
                : bumpDocumentVersion(gov.letter.documentVersion);
          }

          return {
            ...eng,
            governance: {
              ...gov,
              documents: nextDocuments,
              letter: nextLetter,
              changeRequests: gov.changeRequests.map((item) =>
                item.id === changeRequestId
                  ? {
                      ...item,
                      status: decision,
                      approvedBy: safeReviewer,
                      approvedAt: now.slice(0, 10),
                      resultingVersion: bumpedSummary,
                    }
                  : item
              ),
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const triggerEmergencyGovernanceAction = useCallback(
    (
      engagementId: string,
      input: {
        eventType: EmergencyEventType;
        actor: string;
        reason: string;
        affectedDocIds: string[];
        acknowledgedOngoingWarning: boolean;
        notes: string;
        revalidatedConditions?: boolean;
      }
    ): { ok: boolean; reasons: string[] } => {
      const cleanInput = stripDangerousKeys(input);
      const safeActor = sanitizeSingleLine(cleanInput.actor || 'Authorized Reviewer', 200);
      const safeReason = sanitizeText(cleanInput.reason, 2000);
      const safeNotes = sanitizeText(cleanInput.notes, 2000);
      const isBg = settings.language === 'bg';
      const target = engagements.find((e) => e.id === engagementId);
      if (!target) {
        return {
          ok: false,
          reasons: [isBg ? 'Ангажиментът не е намерен.' : 'Engagement not found.'],
        };
      }
      if (!safeReason.trim()) {
        return {
          ok: false,
          reasons: [
            isBg
              ? 'Документирана причина е задължителна за всяко спешно действие или отмяна.'
              : 'A documented reason is required for any emergency or revocation action.',
          ],
        };
      }
      const isDestructive =
        cleanInput.eventType === 'Emergency Stop' ||
        cleanInput.eventType === 'Suspension Request' ||
        cleanInput.eventType === 'Authorization Revocation';

      if (isDestructive && !cleanInput.acknowledgedOngoingWarning) {
        return {
          ok: false,
          reasons: [
            isBg
              ? 'Потвърдете предупреждението за текущи тестове и ограничението за външни инструменти.'
              : 'Confirm acknowledgment of the ongoing-testing warning and external-tool control boundary.',
          ],
        };
      }

      if (cleanInput.eventType === 'Restart Approval') {
        const check = validateStateTransition(
          target,
          'Active',
          {
            reason: safeReason,
            restartApprovalConfirmed: cleanInput.acknowledgedOngoingWarning,
            revalidatedConditions: cleanInput.revalidatedConditions,
          },
          settings.language
        );
        if (!check.allowed) {
          return { ok: false, reasons: check.reasons };
        }
      }

      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);

          let nextState: AuthorizationLifecycleState = gov.lifecycleState;
          let nextDocs = gov.documents;
          let nextAssets = eng.scopeAssets;

          if (
            cleanInput.eventType === 'Emergency Stop' ||
            cleanInput.eventType === 'Suspension Request'
          ) {
            nextState = 'Suspended';
          } else if (cleanInput.eventType === 'Authorization Revocation') {
            nextState = 'Revoked';
            nextDocs = gov.documents.map((d) =>
              cleanInput.affectedDocIds.length === 0 || cleanInput.affectedDocIds.includes(d.id)
                ? { ...d, approvalStatus: 'Revoked' }
                : d
            );
            nextAssets = eng.scopeAssets.map((a) => ({
              ...a,
              matrixStatus: 'Revoked',
              authorizationStatus: 'Pending Written Approval',
            }));
          } else if (cleanInput.eventType === 'Restart Approval') {
            nextState = 'Active';
          }

          const eventId = `EMG-${String(gov.emergencyEvents.length + 1).padStart(3, '0')}`;
          const recordSummary = `[${eventId}] ${cleanInput.eventType} at ${now} by ${safeActor}. Reason: ${safeReason}. State: ${gov.lifecycleState} -> ${nextState}. Notice: Documentation governance record only; does not stop external testing tools.`;

          const newEvent: EmergencyGovernanceEvent = {
            id: makeLocalId('emg'),
            eventId,
            eventType: cleanInput.eventType,
            timestamp: now,
            actor: safeActor,
            reason: safeReason,
            affectedDocIds: cleanInput.affectedDocIds,
            acknowledgedOngoingWarning: cleanInput.acknowledgedOngoingWarning,
            notes: safeNotes,
            generatedRecordSummary: recordSummary,
          };

          const stateHistory =
            nextState !== gov.lifecycleState
              ? [
                  ...gov.stateHistory,
                  {
                    id: makeLocalId('st'),
                    fromState: gov.lifecycleState,
                    toState: nextState,
                    timestamp: now,
                    actor: safeActor,
                    reason: `${cleanInput.eventType}: ${safeReason}`,
                    isEmergencyAction: true,
                  },
                ].slice(-200)
              : gov.stateHistory;

          // Emergency controls must never be blocked by audit array cap; retain newest entries.
          const boundedEvents = [...gov.emergencyEvents, newEvent].slice(
            -SESSION_COLLECTION_LIMITS.MAX_EMERGENCY_EVENTS
          );

          return {
            ...eng,
            authorizationStatus: mapLifecycleToLegacyAuthStatus(nextState),
            scopeAssets: nextAssets,
            governance: {
              ...gov,
              lifecycleState: nextState,
              documents: nextDocs,
              emergencyEvents: boundedEvents,
              stateHistory,
            },
            updatedAt: now,
          };
        })
      );

      return { ok: true, reasons: [] };
    },
    [engagements, settings.language]
  );

  const addAuthEvidence = useCallback(
    (
      engagementId: string,
      input: Omit<AuthorizationEvidenceItem, 'id' | 'evidenceId' | 'uploadedAt'>
    ): AuthorizationEvidenceItem => {
      const cleanInput = stripDangerousKeys(input);
      const now = new Date().toISOString();
      const target = engagements.find((e) => e.id === engagementId);
      const currentCount = target ? getEngagementGovernance(target).authEvidence.length : 0;
      const created: AuthorizationEvidenceItem = {
        ...cleanInput,
        id: makeLocalId('authev'),
        evidenceId: `AEV-${String(currentCount + 1).padStart(3, '0')}`,
        uploadedAt: now,
      };
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          if (gov.authEvidence.length >= SESSION_COLLECTION_LIMITS.MAX_AUTH_EVIDENCE) {
            return eng;
          }
          const finalEv: AuthorizationEvidenceItem = {
            ...created,
            evidenceId: `AEV-${String(gov.authEvidence.length + 1).padStart(3, '0')}`,
          };
          return {
            ...eng,
            governance: {
              ...gov,
              authEvidence: [...gov.authEvidence, finalEv],
            },
            updatedAt: now,
          };
        })
      );
      return created;
    },
    [engagements]
  );

  const deleteAuthEvidence = useCallback((engagementId: string, evidenceId: string) => {
    const now = new Date().toISOString();
    setEngagements((prev) =>
      prev.map((eng) => {
        if (eng.id !== engagementId) return eng;
        const gov = getEngagementGovernance(eng);
        return {
          ...eng,
          governance: {
            ...gov,
            authEvidence: gov.authEvidence.filter((e) => e.id !== evidenceId),
          },
          updatedAt: now,
        };
      })
    );
  }, []);

  const setLastPackageManifest = useCallback(
    (engagementId: string, manifest: DocumentPackageManifest) => {
      const now = new Date().toISOString();
      setEngagements((prev) =>
        prev.map((eng) => {
          if (eng.id !== engagementId) return eng;
          const gov = getEngagementGovernance(eng);
          return {
            ...eng,
            governance: {
              ...gov,
              lastManifest: manifest,
            },
            updatedAt: now,
          };
        })
      );
    },
    []
  );

  const resetAllData = useCallback(() => {
    setEngagements([]);
    setActiveEngagementId(null);
    setGeneratedDocuments([]);
    setSettings(createDefaultSettings());
    setActiveSection('dashboard');
  }, []);

  const value: OpenROEContextValue = {
    activeSection,
    setActiveSection,
    engagements,
    activeEngagementId,
    activeEngagement,
    setActiveEngagementId,
    generatedDocuments,
    settings,
    updateSettings,
    createEngagement,
    updateEngagement,
    deleteEngagement,
    updateEngagementROE,
    setScopeAssets,
    addFinding,
    updateFinding,
    duplicateFinding,
    deleteFinding,
    addEvidence,
    updateEvidence,
    deleteEvidence,
    recordRetest,
    updateReportConfig,
    applyReportTemplate,
    logGeneratedDocument,
    setExperienceMode,
    setThemeMode,
    setLanguage,
    updateAuthorizationStatus,
    toggleAuthorizationChecklistItem,
    toggleWorkflowChecklistItem,
    setWorkflowStageCompleted,
    updateWorkflowStageNotes,
    toggleReportingChecklistItem,
    updateScopeAssetMatrix,
    addGovernanceDocument,
    updateGovernanceDocument,
    deleteGovernanceDocument,
    updateAuthorizationLetter,
    updateAuthorityVerificationItem,
    updateApprovalRecord,
    transitionGovernanceState,
    addChangeRequest,
    reviewChangeRequest,
    triggerEmergencyGovernanceAction,
    addAuthEvidence,
    deleteAuthEvidence,
    setLastPackageManifest,
    resetAllData,
  };

  return <OpenROEContext.Provider value={value}>{children}</OpenROEContext.Provider>;
}

export function useOpenROE(): OpenROEContextValue {
  const ctx = useContext(OpenROEContext);
  if (!ctx) {
    throw new Error('useOpenROE must be used inside OpenROEProvider.');
  }
  return ctx;
}
