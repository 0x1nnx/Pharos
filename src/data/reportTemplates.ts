import type { ReportSectionKey, ReportTemplateType } from '../types/platform';

export interface ReportTemplateMeta {
  type: ReportTemplateType;
  subtitle: string;
  methodologyGuidance: string;
  defaultLimitations: string;
  defaultConclusion: string;
  mandatorySections: ReportSectionKey[];
}

export const REPORT_SECTION_LABELS: Record<ReportSectionKey, string> = {
  coverPage: '1. Cover Page',
  documentInfo: '2. Document Information',
  executiveSummary: '3. Executive Summary',
  engagementOverview: '4. Engagement Overview',
  objectives: '5. Objectives',
  scopeOfAssessment: '6. Scope of Assessment',
  outOfScopeAssets: '7. Out-of-Scope Assets',
  testingMethodology: '8. Testing Methodology',
  testingLimitations: '9. Testing Limitations',
  summaryOfFindings: '10. Summary of Findings',
  riskAssessment: '11. Risk Assessment',
  detailedTechnicalFindings: '12. Detailed Technical Findings',
  evidenceAndScreenshots: '13. Evidence and Screenshots',
  businessImpact: '14. Business Impact',
  remediationRecommendations: '15. Remediation Recommendations',
  retestingStatus: '16. Retesting Status',
  conclusion: '17. Conclusion',
  appendices: '18. Appendices',
  references: '19. References',
};

export const MANDATORY_SECURITY_SECTIONS: ReportSectionKey[] = [
  'coverPage',
  'documentInfo',
  'scopeOfAssessment',
  'outOfScopeAssets',
  'appendices',
];

export const REPORT_TEMPLATES_META: Record<ReportTemplateType, ReportTemplateMeta> = {
  'Web Application Penetration Test': {
    type: 'Web Application Penetration Test',
    subtitle: 'OWASP WSTG & Application Logic Security Assessment Report',
    methodologyGuidance:
      'Evaluated authentication, session management, access control, input validation, business logic, and client-side security controls aligned with OWASP WSTG.',
    defaultLimitations:
      'Assessment was conducted strictly within authorized testing windows, test user roles, and explicit URL/application scope defined in the approved Rules of Engagement.',
    defaultConclusion:
      'Prioritize remediation of Critical and High severity access-control and injection findings, followed by verification retesting prior to production release.',
    mandatorySections: MANDATORY_SECURITY_SECTIONS,
  },
  'External Network Penetration Test': {
    type: 'External Network Penetration Test',
    subtitle: 'Internet-Facing Perimeter & Edge Infrastructure Assessment Report',
    methodologyGuidance:
      'Assessed external IP ranges, perimeter services, exposed TLS/VPN gateways, and public web entry points in accordance with PTES and NIST SP 800-115.',
    defaultLimitations:
      'Denial-of-Service testing and third-party CDN/SaaS upstream infrastructure were excluded unless explicitly authorized in the ROE.',
    defaultConclusion:
      'Reduce external attack surface by hardening exposed administrative services, patching edge appliances, and verifying network segmentation.',
    mandatorySections: MANDATORY_SECURITY_SECTIONS,
  },
  'Internal Network Penetration Test': {
    type: 'Internal Network Penetration Test',
    subtitle: 'Internal Enterprise Network & Lateral Movement Assessment Report',
    methodologyGuidance:
      'Evaluated internal subnet segmentation, host hardening, credential hygiene, internal service configurations, and lateral movement paths.',
    defaultLimitations:
      'Testing operated strictly from approved internal jump hosts/subnets during authorized maintenance and testing windows.',
    defaultConclusion:
      'Strengthen network segmentation, eliminate legacy protocol exposure, and enforce tiered administrative access controls.',
    mandatorySections: MANDATORY_SECURITY_SECTIONS,
  },
  'API Security Assessment': {
    type: 'API Security Assessment',
    subtitle: 'OWASP API Security Top 10 & Endpoint Authorization Report',
    methodologyGuidance:
      'Evaluated API authentication tokens, object/function-level authorization (BOLA/BFLA), rate limiting, schema validation, and data exposure.',
    defaultLimitations:
      'Testing covered documented API routes and test tenant credentials provided under the authorized engagement scope.',
    defaultConclusion:
      'Enforce consistent object-level authorization checks, strict payload validation, and token lifecycle governance across all API gateways.',
    mandatorySections: MANDATORY_SECURITY_SECTIONS,
  },
  'Active Directory Assessment': {
    type: 'Active Directory Assessment',
    subtitle: 'Identity Infrastructure, Kerberos & Privilege Path Assessment Report',
    methodologyGuidance:
      'Reviewed Active Directory delegation, Group Policy security, Kerberos/LDAP configurations, certificate templates, and Tier-0 privilege boundaries.',
    defaultLimitations:
      'Destructive directory modifications and account lockouts were avoided per ROE safeguards; analysis focused on verifiable misconfigurations.',
    defaultConclusion:
      'Implement Tier-0 isolation, remediate risky delegation/ADCS paths, and enforce strong service account credential rotation.',
    mandatorySections: MANDATORY_SECURITY_SECTIONS,
  },
  'Cloud Security Assessment': {
    type: 'Cloud Security Assessment',
    subtitle: 'Cloud Control Plane, IAM & Workload Posture Assessment Report',
    methodologyGuidance:
      'Evaluated IAM least privilege, storage exposure, network security groups, secrets management, and metadata service protections.',
    defaultLimitations:
      'Assessment covered designated cloud accounts/subscriptions and excluded underlying cloud provider shared-responsibility layers.',
    defaultConclusion:
      'Apply least-privilege IAM policies, enforce private network endpoints, and automate continuous cloud configuration guardrails.',
    mandatorySections: MANDATORY_SECURITY_SECTIONS,
  },
  'Mobile Application Security Assessment': {
    type: 'Mobile Application Security Assessment',
    subtitle: 'OWASP MASVS Mobile Client, Storage & Backend API Assessment Report',
    methodologyGuidance:
      'Evaluated mobile binary protections, local data storage, inter-process communication, certificate pinning, and mobile backend APIs.',
    defaultLimitations:
      'Testing was performed on approved build artifacts and non-production or isolated test accounts as specified in the ROE.',
    defaultConclusion:
      'Eliminate insecure local storage, enforce strong TLS validation, and harden backend API authorization independent of client controls.',
    mandatorySections: MANDATORY_SECURITY_SECTIONS,
  },
  'General Vulnerability Assessment': {
    type: 'General Vulnerability Assessment',
    subtitle: 'Comprehensive Vulnerability Identification & Prioritization Report',
    methodologyGuidance:
      'Combined structured configuration review and non-destructive vulnerability verification across the authorized target environment.',
    defaultLimitations:
      'Assessment focused on vulnerability identification and risk verification without invasive persistence or service-disruptive exploitation.',
    defaultConclusion:
      'Address prioritized remediation items based on CVSS severity and operational exposure, followed by targeted verification retesting.',
    mandatorySections: MANDATORY_SECURITY_SECTIONS,
  },
};

export function createDefaultIncludedSections(): Record<ReportSectionKey, boolean> {
  return {
    coverPage: true,
    documentInfo: true,
    executiveSummary: true,
    engagementOverview: true,
    objectives: true,
    scopeOfAssessment: true,
    outOfScopeAssets: true,
    testingMethodology: true,
    testingLimitations: true,
    summaryOfFindings: true,
    riskAssessment: true,
    detailedTechnicalFindings: true,
    evidenceAndScreenshots: true,
    businessImpact: true,
    remediationRecommendations: true,
    retestingStatus: true,
    conclusion: true,
    appendices: true,
    references: true,
  };
}
