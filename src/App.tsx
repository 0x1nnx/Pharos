import { OpenROEProvider, useOpenROE } from './context/OpenROEContext';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { PlatformLayout } from './components/layout/PlatformLayout';
import { AuthorizationGovernancePage } from './pages/AuthorizationGovernancePage';
import { DocumentCenterPage } from './pages/DocumentCenterPage';
import { EngagementsPage } from './pages/EngagementsPage';
import { GuidedWorkflowPage } from './pages/GuidedWorkflowPage';
import { LegalGuidancePage } from './pages/LegalGuidancePage';
import { PentestReportsPage } from './pages/PentestReportsPage';
import { PlatformDashboard } from './pages/PlatformDashboard';
import { QualityCheckerPage } from './pages/QualityCheckerPage';
import { ReportingAssistantPage } from './pages/ReportingAssistantPage';
import { RetestingPage } from './pages/RetestingPage';
import { RiskAssessmentPage } from './pages/RiskAssessmentPage';
import { ROEGeneratorPage } from './pages/ROEGeneratorPage';
import { ScopeManagementPage } from './pages/ScopeManagementPage';
import { SettingsPage } from './pages/SettingsPage';
import { VulnerabilityManagementPage } from './pages/VulnerabilityManagementPage';

function OpenROEWorkspace() {
  const { activeSection, activeEngagementId } = useOpenROE();
  const scopeKey = `${activeSection}:${activeEngagementId ?? 'none'}`;

  return (
    <PlatformLayout>
      {activeSection === 'dashboard' && <PlatformDashboard />}
      {activeSection === 'guided-workflow' && <GuidedWorkflowPage key={scopeKey} />}
      {activeSection === 'legal-guidance' && <LegalGuidancePage key={scopeKey} />}
      {activeSection === 'engagements' && <EngagementsPage />}
      {activeSection === 'authorization-governance' && (
        <AuthorizationGovernancePage key={scopeKey} />
      )}
      {activeSection === 'roe-generator' && <ROEGeneratorPage key={scopeKey} />}
      {activeSection === 'scope-management' && <ScopeManagementPage key={scopeKey} />}
      {activeSection === 'vulnerabilities' && <VulnerabilityManagementPage key={scopeKey} />}
      {activeSection === 'risk-assessment' && <RiskAssessmentPage key={scopeKey} />}
      {activeSection === 'reporting-assistant' && <ReportingAssistantPage key={scopeKey} />}
      {activeSection === 'pentest-reports' && <PentestReportsPage key={scopeKey} />}
      {activeSection === 'retesting' && <RetestingPage key={scopeKey} />}
      {activeSection === 'quality-checker' && <QualityCheckerPage key={scopeKey} />}
      {activeSection === 'document-center' && <DocumentCenterPage key={scopeKey} />}
      {activeSection === 'settings' && <SettingsPage />}
    </PlatformLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <OpenROEProvider>
        <OpenROEWorkspace />
      </OpenROEProvider>
    </ErrorBoundary>
  );
}
