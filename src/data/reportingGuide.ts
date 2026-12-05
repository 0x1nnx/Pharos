export interface ReportSectionGuide {
  id: string;
  sectionNumber: number;
  title: string;
  purpose: string;
  intendedAudience: string;
  requiredInformation: string[];
  writingInstructions: string[];
  exampleStructure: string;
  commonMistakes: string[];
  qualityChecklist: { id: string; label: string }[];
}

export interface FindingFieldGuide {
  field: string;
  explanation: string;
  goodPractice: string;
  commonMistake: string;
  exampleFormat: string;
}

export const REPORT_WRITING_GUIDES: ReportSectionGuide[] = [
  {
    id: 'executive-summary',
    sectionNumber: 1,
    title: 'Executive Summary',
    purpose:
      'Summarizes engagement objectives, scope posture, key security themes, overall risk exposure, and strategic priorities without overwhelming readers with low-level payloads.',
    intendedAudience: 'Executives, CISOs, legal counsel, business owners, and audit committees.',
    requiredInformation: [
      'Assessment timeframe, testing organization, and target environment name',
      'Accurate finding counts by severity matching the Findings Summary table',
      'High-level root causes and immediate 30/60/90-day strategic priorities',
    ],
    writingInstructions: [
      'Lead with what was assessed, why, and the overall security posture observed within the tested boundaries.',
      'Explain business consequences in plain language (data exposure, account takeover, operational disruption).',
      'Keep numeric finding counts strictly aligned with the verified findings register.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE — ADAPT TO YOUR VERIFIED DATA]\n1. Engagement Context: Between [Start Date] and [End Date], [Testing Org] conducted an authorized [Engagement Type] of [Target System].\n2. Key Results: [X] findings were verified ([C] Critical, [H] High, [M] Medium, [L] Low).\n3. Strategic Priority: Address broken object-level authorization checks first, followed by session hardening.',
    commonMistakes: [
      'Stating "zero risk" or "the application is completely secure" when time or scope constraints applied.',
      'Listing severity numbers that contradict the Findings Summary table.',
      'Dumping raw HTTP requests or code snippets into the Executive Summary.',
    ],
    qualityChecklist: [
      { id: 'es-1', label: 'Contains zero unsupported claims of total security' },
      { id: 'es-2', label: 'Finding counts match the documented findings register exactly' },
      { id: 'es-3', label: 'Written clearly for non-technical leadership' },
    ],
  },
  {
    id: 'engagement-overview',
    sectionNumber: 2,
    title: 'Engagement Overview',
    purpose:
      'Establishes factual engagement metadata: participating organizations, testing team, client sponsors, assessment type, and agreed timeline.',
    intendedAudience: 'Project managers, security leads, internal auditors, and engineering managers.',
    requiredInformation: [
      'Engagement ID, project name, client organization, and testing organization',
      'Lead tester and authorized client representative names',
      'Exact assessment start and end dates and environment designation (e.g., staging vs. production)',
    ],
    writingInstructions: [
      'State factual engagement parameters clearly and concisely.',
      'Clarify testing perspective (Black, Grey, or White Box) and whether test credentials were supplied.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\nClient: [Client Org] | Assessor: [Testing Org]\nAssessment Type: Grey-Box Web Application Assessment\nEnvironment: Isolated Staging Cluster ([Start Date] – [End Date])',
    commonMistakes: [
      'Leaving placeholder organization names or conflicting start/end dates.',
      'Failing to clarify whether testing targeted staging or production.',
    ],
    qualityChecklist: [
      { id: 'eo-1', label: 'Dates match the approved ROE and Engagement record' },
      { id: 'eo-2', label: 'Named leads and organizations are accurate' },
    ],
  },
  {
    id: 'scope-and-exclusions',
    sectionNumber: 3,
    title: 'Scope and Exclusions',
    purpose:
      'Records every authorized target included in the test alongside explicit out-of-scope exclusions so readers understand exact assessment boundaries.',
    intendedAudience: 'Security governance teams, auditors, compliance officers, and SOC engineers.',
    requiredInformation: [
      'Verified In-Scope asset inventory (Asset ID, Type, Identifier, Authorization Status)',
      'Explicit Out-of-Scope exclusions and rationale',
    ],
    writingInstructions: [
      'Mirror the exact approved scope defined in the Rules of Engagement and Scope Management.',
      'Explain clearly why excluded assets (e.g., third-party payment gateways, production HSMs) were omitted.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\nIn-Scope Targets:\n- AST-001 | Web Application | https://staging-portal.example.com | Authorized\nOut-of-Scope Exclusions:\n- AST-002 | CIDR Range | 10.90.0.0/16 | Production core banking network',
    commonMistakes: [
      'Omitting Out-of-Scope exclusions from the report.',
      'Documenting findings against assets not listed in the In-Scope table.',
    ],
    qualityChecklist: [
      { id: 'sc-1', label: 'All findings map cleanly to In-Scope assets' },
      { id: 'sc-2', label: 'Out-of-Scope exclusions are explicitly documented' },
    ],
  },
  {
    id: 'methodology',
    sectionNumber: 4,
    title: 'Methodology',
    purpose:
      'Explains the systematic testing phases and industry standards applied during the assessment so readers understand how coverage was achieved.',
    intendedAudience: 'Security engineers, auditors, and technical managers.',
    requiredInformation: [
      'Referenced frameworks (OWASP WSTG, OWASP API Top 10, PTES, NIST SP 800-115, MASVS)',
      'Phased workflow summary (Reconnaissance, Mapping, Vulnerability Analysis, Validation, Reporting)',
    ],
    writingInstructions: [
      'List only techniques and frameworks genuinely used during the engagement.',
      'Describe how manual validation supplemented any automated discovery.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\nThe assessment followed OWASP WSTG v4.2 phases covering: (1) Information Gathering, (2) Authentication & Session Testing, (3) Authorization/Access Control Verification, (4) Input/Business Logic Testing.',
    commonMistakes: [
      'Listing frameworks (e.g., Red Teaming or Physical Intrusion) that were prohibited or never performed.',
    ],
    qualityChecklist: [
      { id: 'mt-1', label: 'Methodologies accurately reflect permitted ROE rules' },
    ],
  },
  {
    id: 'testing-limitations',
    sectionNumber: 5,
    title: 'Testing Limitations',
    purpose:
      'Provides transparent disclosure of constraints, environmental differences, blocked endpoints, or time limits that prevented complete inspection of any area.',
    intendedAudience: 'All stakeholders, risk committees, and external auditors.',
    requiredInformation: [
      'Unreachable systems, rate-limited endpoints, or unavailable user roles',
      'Differences between tested staging environment and production controls',
      'Prohibited test categories from the ROE (e.g., DoS excluded)',
    ],
    writingInstructions: [
      'Document limitations candidly so stakeholders do not assume un-tested modules were certified vulnerability-free.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\n1. Testing occurred against a staging environment where upstream WAF rules differed from production.\n2. Denial-of-Service testing was prohibited per ROE Section 8.',
    commonMistakes: [
      'Leaving Testing Limitations blank or pretending no constraints existed.',
    ],
    qualityChecklist: [
      { id: 'tl-1', label: 'Environmental, time, and ROE restrictions are transparently disclosed' },
    ],
  },
  {
    id: 'findings-summary',
    sectionNumber: 6,
    title: 'Findings Summary',
    purpose:
      'Provides an at-a-glance master index mapping every Finding ID, title, severity, CVSS 4.0 score, affected asset, and current remediation status.',
    intendedAudience: 'Engineering leads, security operations, and executives.',
    requiredInformation: [
      'Unique Finding IDs (e.g., FND-001, FND-002)',
      'Severity rating, CVSS 4.0 score (or Manual disclosure), affected asset, and status',
    ],
    writingInstructions: [
      'Sort findings consistently by severity (Critical -> High -> Medium -> Low -> Informational).',
      'Ensure every Finding ID in the summary table matches the Detailed Technical Findings section.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE TABLE]\n| Finding ID | Title | Severity | CVSS 4.0 | Asset | Status |\n| FND-001 | Broken Object Level Auth | High | 7.1 | https://staging-portal.example.com | Open |',
    commonMistakes: [
      'Duplicate Finding IDs or mismatched statuses between summary and detail sections.',
    ],
    qualityChecklist: [
      { id: 'fs-1', label: 'Finding IDs are unique and consistent across the entire report' },
      { id: 'fs-2', label: 'Severity and status values match Detailed Technical Findings' },
    ],
  },
  {
    id: 'detailed-technical-findings',
    sectionNumber: 7,
    title: 'Detailed Technical Findings',
    purpose:
      'Supplies developers and system administrators with complete technical context, root cause, reproduction steps, and evidence required to understand and fix each issue.',
    intendedAudience: 'Developers, DevOps, cloud engineers, and security analysts.',
    requiredInformation: [
      'All 14 finding documentation elements (ID, title, severity, CVSS 4.0, CWE/CVE, asset, description, root cause, PoC, evidence, impact, remediation, references, status)',
    ],
    writingInstructions: [
      'Write reproduction steps deterministically so another engineer can verify the issue without guessing.',
      'Explain the underlying architectural root cause—not just the symptom.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\nFND-001: Broken Object Level Authorization\nRoot Cause: Controller fetches invoice record by URL parameter without checking current_user.tenant_id.\nReproduction: 1. Log in as User B. 2. Replay GET /api/v1/invoices/1001. 3. Observe HTTP 200 response.',
    commonMistakes: [
      'Pasting unedited scanner descriptions without target-specific reproduction steps.',
      'Including unredacted bearer tokens or passwords inside Proof of Concept blocks.',
    ],
    qualityChecklist: [
      { id: 'dt-1', label: 'Every finding explains Root Cause and actionable reproduction steps' },
      { id: 'dt-2', label: 'Proof-of-Concept traces are sanitized of live secrets/PII' },
    ],
  },
  {
    id: 'risk-assessment',
    sectionNumber: 8,
    title: 'Risk Assessment',
    purpose:
      'Contextualizes vulnerability severity distributions using CVSS 4.0 metrics alongside assessed Likelihood and Impact ratings.',
    intendedAudience: 'Risk management teams, engineering managers, and CISOs.',
    requiredInformation: [
      'Accurate severity and status counts',
      'Exploitability/Likelihood and Business Impact factors',
    ],
    writingInstructions: [
      'Distinguish between CVSS 4.0 calculated technical severity and organizational business impact.',
      'Never fabricate arbitrary aggregate percentage "security grades" or ungrounded risk formulas.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\nRisk Distribution: 0 Critical, 1 High, 2 Medium, 1 Low.\nPrimary Risk Driver: External API authorization bypass exposing multi-tenant customer records.',
    commonMistakes: [
      'Inventing arbitrary scores like "Overall Security Grade: B-" without factual basis.',
    ],
    qualityChecklist: [
      { id: 'ra-1', label: 'Severity metrics accurately match documented findings without fabricated grades' },
    ],
  },
  {
    id: 'remediation-recommendations',
    sectionNumber: 9,
    title: 'Remediation Recommendations',
    purpose:
      'Delivers concrete, prioritized engineering fixes mapped directly to each finding’s root cause and defensive guidance.',
    intendedAudience: 'Software engineers, infrastructure teams, and security architects.',
    requiredInformation: [
      'Specific technical remediation steps per finding',
      'Long-term systemic improvements (e.g., central authorization middleware)',
    ],
    writingInstructions: [
      'Provide actionable, implementation-ready guidance rather than generic advice like "sanitize inputs".',
      'Specify exact defensive controls (parameterized queries, server-side ownership checks, CSP headers, least privilege).',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\nFor FND-001: Enforce tenant_id ownership validation inside the shared authorization middleware before querying invoice records, and add integration tests asserting HTTP 403 for cross-tenant IDs.',
    commonMistakes: [
      'Recommending WAF block rules as a permanent substitute for fixing application code.',
    ],
    qualityChecklist: [
      { id: 'rr-1', label: 'Every finding has concrete, root-cause remediation guidance' },
    ],
  },
  {
    id: 'retesting-results',
    sectionNumber: 10,
    title: 'Retesting Results',
    purpose:
      'Documents formal post-remediation verification outcomes, retest dates, status changes, and supporting verification evidence.',
    intendedAudience: 'Compliance auditors, CISOs, and engineering leads.',
    requiredInformation: [
      'Retest date, previous status, new status, verification outcome, and retest notes',
    ],
    writingInstructions: [
      'Record only retests that were explicitly executed and observed.',
      'If no retest has occurred yet, state clearly that remediation remains unverified.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\nFND-001 | Retested 2026-11-18 | Open -> Remediated | Outcome: Successfully Remediated | Verified HTTP 403 returned on cross-tenant replay.',
    commonMistakes: [
      'Marking issues "Remediated" based on verbal assurances without recording a retest.',
    ],
    qualityChecklist: [
      { id: 'rt-1', label: 'Every Remediated finding has a matching Successfully Remediated retest record' },
    ],
  },
  {
    id: 'conclusion',
    sectionNumber: 11,
    title: 'Conclusion',
    purpose:
      'Provides a concise closing assessment summarizing overall security posture observed within scope, key takeaways, and recommended next verification steps.',
    intendedAudience: 'All report stakeholders.',
    requiredInformation: [
      'Balanced posture summary grounded strictly in tested assets and findings',
      'Recommended follow-up timeline (retesting, architectural hardening)',
    ],
    writingInstructions: [
      'Avoid absolute guarantees ("100% secure") and ensure closing statements agree with open findings and testing limitations.',
    ],
    exampleStructure:
      '[ILLUSTRATIVE EXAMPLE]\nWithin the authorized scope and testing window, key risks centered on API object-level authorization. Addressing FND-001 and completing verification retesting will materially strengthen tenant isolation.',
    commonMistakes: [
      'Claiming "all issues resolved" while Open or Needs Retesting findings remain in the register.',
    ],
    qualityChecklist: [
      { id: 'cn-1', label: 'Conclusion contains zero contradictions with open findings or testing limits' },
    ],
  },
];

export const FINDING_FIELD_GUIDES: FindingFieldGuide[] = [
  {
    field: 'Finding Title',
    explanation: 'Concise, descriptive title naming both the weakness type and affected component.',
    goodPractice: 'Use clear security terminology without hyperbole.',
    commonMistake: 'Writing vague titles like "Security Bug" or "Critical Hack".',
    exampleFormat: 'Broken Object Level Authorization in Invoice Download API',
  },
  {
    field: 'Unique Finding ID',
    explanation: 'Stable sequential identifier used across tables, retest logs, and client tickets.',
    goodPractice: 'Use consistent zero-padded IDs such as FND-001, FND-002.',
    commonMistake: 'Duplicate IDs or renumbering IDs mid-retest after clients filed Jira tickets.',
    exampleFormat: 'FND-001',
  },
  {
    field: 'Severity',
    explanation: 'Standardized risk tier (Critical, High, Medium, Low, Informational).',
    goodPractice: 'Derive from CVSS 4.0 and disclose clearly if a manual override is applied.',
    commonMistake: 'Marking Low informational observations as High to inflate impact.',
    exampleFormat: 'High (Calculated via CVSS 4.0)',
  },
  {
    field: 'CVSS Version, Score & Vector',
    explanation: 'Reproducible numeric score and base metric vector per FIRST CVSS 4.0 specification.',
    goodPractice: 'Include the complete 11-metric Base vector string so clients can audit every selection.',
    commonMistake: 'Providing a score without its vector string or modifying scores manually.',
    exampleFormat: 'CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N (7.1)',
  },
  {
    field: 'CWE / CVE References',
    explanation: 'CWE classifies the software weakness; CVE identifies a specific known vulnerable software version.',
    goodPractice: 'Include CWE for every weakness; include CVE ONLY when verified against exact observed version.',
    commonMistake: 'Attaching unverified CVEs from noisy banner-matching scanners.',
    exampleFormat: 'CWE-639 · CVE only if exact target build is verified',
  },
  {
    field: 'Affected Asset',
    explanation: 'Exact authorized hostname, IP, URL, or resource from Scope Management.',
    goodPractice: 'Reference the exact In-Scope identifier and endpoint/method.',
    commonMistake: 'Referencing Out-of-Scope or ambiguous assets.',
    exampleFormat: 'https://staging-portal.example.com · GET /api/v1/invoices/{id}',
  },
  {
    field: 'Technical Description',
    explanation: 'Objective explanation of what the vulnerability is and what security control failed.',
    goodPractice: 'Focus on observable behavior and technical impact.',
    commonMistake: 'Leaving boilerplate template text unchanged.',
    exampleFormat: 'The invoice export endpoint retrieves records using an untrusted path ID without tenant checks.',
  },
  {
    field: 'Root Cause',
    explanation: 'Underlying code, design, or configuration flaw causing the vulnerability.',
    goodPractice: 'Pinpoint the missing guard, insecure default, or architectural gap.',
    commonMistake: 'Restating the symptom instead of why the code/config allowed it.',
    exampleFormat: 'InvoiceController.download() queries by primary key without filtering by req.user.tenantId.',
  },
  {
    field: 'Reproduction Steps (Proof of Concept)',
    explanation: 'Minimal, repeatable steps enabling engineers to confirm the issue locally or in staging.',
    goodPractice: 'Use numbered steps and redact all real passwords, bearer tokens, or PII.',
    commonMistake: 'Including live admin tokens or missing prerequisite authentication context.',
    exampleFormat: '1. Authenticate as User B. 2. Request GET /api/v1/invoices/1001. 3. Observe HTTP 200.',
  },
  {
    field: 'Evidence',
    explanation: 'Sanitized screenshots or plain-text HTTP traces proving the vulnerability occurred.',
    goodPractice: 'Mask sensitive fields and write a caption explaining what the image/log shows.',
    commonMistake: 'Attaching unredacted PII or leaving evidence descriptions blank.',
    exampleFormat: 'fnd001-redacted-response.png — HTTP 200 showing masked User A invoice metadata.',
  },
  {
    field: 'Business Impact',
    explanation: 'Concrete organizational, regulatory, or operational consequences if exploited.',
    goodPractice: 'Tie technical access directly to confidentiality, integrity, or availability harm.',
    commonMistake: 'Generic fear-mongering unrelated to the tested system.',
    exampleFormat: 'Any authenticated tenant could enumerate and download confidential invoices of other organizations.',
  },
  {
    field: 'Remediation',
    explanation: 'Clear, durable engineering fix addressing the root cause.',
    goodPractice: 'Recommend structural fixes and regression tests.',
    commonMistake: 'Proposing fragile client-side checks or hiding UI buttons.',
    exampleFormat: 'Enforce server-side tenant ownership checks in middleware and add automated authorization tests.',
  },
  {
    field: 'References',
    explanation: 'Authoritative remediation standards (OWASP Cheat Sheets, vendor advisories, NIST).',
    goodPractice: 'Link directly to relevant OWASP/CWE guidance.',
    commonMistake: 'Using broken or irrelevant external links.',
    exampleFormat: 'OWASP API Security Top 10 (API1:2023) · CWE-639',
  },
  {
    field: 'Retesting Status',
    explanation: 'Current lifecycle state (Open, Confirmed, Needs Retesting, Remediated, Accepted Risk, False Positive).',
    goodPractice: 'Only transition to Remediated after an explicit Successfully Remediated retest record.',
    commonMistake: 'Marking findings Remediated without retesting.',
    exampleFormat: 'Open (or Remediated with matching Retest Record)',
  },
];
