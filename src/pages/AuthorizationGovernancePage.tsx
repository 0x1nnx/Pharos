import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  FileSignature,
  Gavel,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { getEngagementGovernance } from '../data/defaultGovernance';
import { getTranslations } from '../data/i18n';
import { trGovLifecycle } from '../data/i18nGovernance';
import { validateEngagementGovernance } from '../services/governanceValidationService';
import type { AuthorizationLifecycleState, GovernanceTabId } from '../types/governance';
import { NoEngagementPrompt } from '../components/layout/NoEngagementPrompt';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ApprovalsAndChangesTab } from '../components/governance/ApprovalsAndChangesTab';
import { AuthorityVerificationTab } from '../components/governance/AuthorityVerificationTab';
import { AuthorizationDocumentsTab } from '../components/governance/AuthorizationDocumentsTab';
import { AuthorizationLetterTab } from '../components/governance/AuthorizationLetterTab';
import { EmergencyRevocationTab } from '../components/governance/EmergencyRevocationTab';
import { EvidenceAndPackageTab } from '../components/governance/EvidenceAndPackageTab';
import { GovernanceOverviewTab } from '../components/governance/GovernanceOverviewTab';
import { ScopeMatrixTab } from '../components/governance/ScopeMatrixTab';

function lifecycleBadgeStyle(state: AuthorizationLifecycleState): string {
  switch (state) {
    case 'Active':
    case 'Completed':
      return 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300';
    case 'Approved':
      return 'border-[#7E22CE]/40 bg-[#7E22CE]/12 text-[#7E22CE] dark:text-[#C084FC]';
    case 'Pending Approval':
      return 'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300';
    case 'Suspended':
    case 'Expired':
    case 'Revoked':
      return 'border-[#EF4444]/40 bg-[#B91C1C]/12 text-[#B91C1C] dark:text-red-300';
    default:
      return 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-[#1B1B1F] text-zinc-700 dark:text-zinc-300';
  }
}

export function AuthorizationGovernancePage() {
  const { activeEngagement, setActiveSection, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const t = getTranslations(lang);

  const [activeTab, setActiveTab] = useState<GovernanceTabId>('overview');

  const validation = useMemo(
    () => (activeEngagement ? validateEngagementGovernance(activeEngagement, lang) : null),
    [activeEngagement, lang]
  );

  if (!activeEngagement || !validation) {
    return (
      <NoEngagementPrompt
        moduleName={t.layout.navItems['authorization-governance']}
        description={
          isBg
            ? 'Създайте или изберете ангажимент, за да управлявате документите за оторизация, писмото за оторизация, проверката на собствеността, матрицата на обхвата, одобренията, промените и спешното оттегляне.'
            : 'Create or select an engagement to manage authorization documents, authorization letter generation, ownership verification, scope authorization matrix, approvals, changes, and revocation controls.'
        }
      />
    );
  }

  const gov = getEngagementGovernance(activeEngagement);
  const blockersCount = validation.blockingErrors.length;
  const warningsCount = validation.warnings.length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <FileSignature className="h-6 w-6 text-[#7E22CE] dark:text-[#C084FC] shrink-0" />
            <h1 className="text-2xl font-display font-bold text-zinc-900 dark:text-[#F4F4F5]">
              {isBg
                ? `Управление на оторизации и ангажимент (${activeEngagement.engagementCode})`
                : `Authorization & Engagement Governance (${activeEngagement.engagementCode})`}
            </h1>
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${lifecycleBadgeStyle(
                gov.lifecycleState
              )}`}
            >
              {trGovLifecycle(gov.lifecycleState, lang)}
            </span>
          </div>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
            {isBg
              ? `Централизирана рамка за оторизация на „${activeEngagement.projectName || activeEngagement.engagementCode}“. Всички проверки на готовността, доказателства и експорти работят изцяло в паметта на браузъра.`
              : `Centralized authorization governance lifecycle for ${activeEngagement.projectName || activeEngagement.engagementCode}. All readiness checks, evidence records, and exports stay strictly in browser memory.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1B1B1F] px-3 py-1.5 text-xs">
            {blockersCount > 0 ? (
              <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
            )}
            <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
              {isBg
                ? `${blockersCount} блокиращи · ${warningsCount} предупреждения`
                : `${blockersCount} blocker(s) · ${warningsCount} warning(s)`}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActiveSection('legal-guidance')}
          >
            <Gavel className="h-4 w-4" />
            {isBg ? 'Правни насоки' : 'Legal Guidance'}
          </Button>
        </div>
      </div>

      {/* Persistent Non-Legal Overclaim Notice */}
      <Alert variant="warning">
        <div className="flex items-start gap-2.5 text-xs">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              {isBg
                ? 'Управленска документация — НЕ представлява автоматично правно разрешение или цифров подпис'
                : 'Governance Documentation Only — Does NOT Constitute Legal Authorization or Cryptographic Signing'}
            </p>
            <p className="text-zinc-700 dark:text-zinc-300">
              {isBg
                ? 'Генерирането на писма, записът на одобрения, изчисляването на SHA-256 или задействането на спешни контроли документира процеса в паметта на сесията. Официално писмено пълномощно, правен преглед и реално спиране на външни инструменти трябва да се извършват извън Pharos.'
                : 'Generating letters, recording approvals, computing SHA-256 digests, or logging emergency actions documents governance state only. Signed legal authorization, ownership verification, and halting external testing tools must occur outside Pharos.'}
            </p>
          </div>
        </div>
      </Alert>

      {/* Main 8-Tab Governance Workspace */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as GovernanceTabId)}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="overview">
            {isBg ? '1. Преглед и състояние' : '1. Overview & State'}
          </TabsTrigger>
          <TabsTrigger value="documents">
            {isBg ? `2. Документи (${gov.documents.length})` : `2. Documents (${gov.documents.length})`}
          </TabsTrigger>
          <TabsTrigger value="letter">
            {isBg ? '3. Писмо за оторизация' : '3. Authorization Letter'}
          </TabsTrigger>
          <TabsTrigger value="authority">
            {isBg ? '4. Правомощия и собственост' : '4. Authority & Ownership'}
          </TabsTrigger>
          <TabsTrigger value="scope-matrix">
            {isBg
              ? `5. Матрица на обхвата (${activeEngagement.scopeAssets.length})`
              : `5. Scope Matrix (${activeEngagement.scopeAssets.length})`}
          </TabsTrigger>
          <TabsTrigger value="approvals-changes">
            {isBg
              ? `6. Одобрения и промени (${gov.changeRequests.length})`
              : `6. Approvals & Changes (${gov.changeRequests.length})`}
          </TabsTrigger>
          <TabsTrigger value="emergency">
            {isBg ? '7. Спешен контрол и оттегляне' : '7. Emergency & Revocation'}
          </TabsTrigger>
          <TabsTrigger value="evidence-package">
            {isBg
              ? `8. Доказателства и пакет (${gov.authEvidence.length})`
              : `8. Evidence & Package (${gov.authEvidence.length})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <GovernanceOverviewTab
            key={activeEngagement.id}
            engagement={activeEngagement}
            onNavigateTab={setActiveTab}
          />
        </TabsContent>

        <TabsContent value="documents">
          <AuthorizationDocumentsTab key={activeEngagement.id} engagement={activeEngagement} />
        </TabsContent>

        <TabsContent value="letter">
          <AuthorizationLetterTab key={activeEngagement.id} engagement={activeEngagement} />
        </TabsContent>

        <TabsContent value="authority">
          <AuthorityVerificationTab key={activeEngagement.id} engagement={activeEngagement} />
        </TabsContent>

        <TabsContent value="scope-matrix">
          <ScopeMatrixTab key={activeEngagement.id} engagement={activeEngagement} />
        </TabsContent>

        <TabsContent value="approvals-changes">
          <ApprovalsAndChangesTab key={activeEngagement.id} engagement={activeEngagement} />
        </TabsContent>

        <TabsContent value="emergency">
          <EmergencyRevocationTab key={activeEngagement.id} engagement={activeEngagement} />
        </TabsContent>

        <TabsContent value="evidence-package">
          <EvidenceAndPackageTab key={activeEngagement.id} engagement={activeEngagement} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
