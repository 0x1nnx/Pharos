import type { AppNavSection } from '../types/platform';

export type WorkflowRequirementLevel = 'Required' | 'Recommended' | 'Optional';

export interface WorkflowStageChecklistItem {
  id: string;
  label: string;
}

export interface GuidedWorkflowStage {
  id: string;
  number: number;
  title: string;
  requirement: WorkflowRequirementLevel;
  prerequisiteIds: string[];
  targetSection: AppNavSection;
  targetSectionLabel: string;
  explanation: string;
  whyItMatters: string;
  requiredInformation: string[];
  checklist: WorkflowStageChecklistItem[];
  commonMistakes: string[];
  recommendations: string[];
  exampleDocumentation: string;
  completionCriteria: string;
}

export interface LegalGuidanceTopic {
  id: string;
  title: string;
  summary: string;
  whyRequired: string;
  keyRequirements: string[];
  avoidPitfalls: string[];
}

export const PERSISTENT_LEGAL_NOTICE =
  'Only perform security testing on systems for which you have explicit authorization. Pharos provides documentation assistance and does not itself grant legal authorization.';

export const GUIDED_WORKFLOW_STAGES: GuidedWorkflowStage[] = [
  {
    id: 'stage-01-understanding',
    number: 1,
    title: 'Understanding Penetration Testing',
    requirement: 'Recommended',
    prerequisiteIds: [],
    targetSection: 'dashboard',
    targetSectionLabel: 'Open Dashboard',
    explanation:
      'Penetration testing is an authorized, controlled simulation of real-world security threats designed to identify, validate, and prioritize weaknesses before adversaries can exploit them. Unlike automated vulnerability scanning, it involves careful verification, business-impact analysis, and strict adherence to rules agreed upon with the asset owner.',
    whyItMatters:
      'Confusing an authorized penetration test with ad-hoc scanning or unauthorized probing creates operational outages, inaccurate findings, and serious legal exposure.',
    requiredInformation: [
      'Clear engagement type (e.g., Web Application, External Network, API, Internal)',
      'Defined assessment goals (compliance verification, risk discovery, or remediation validation)',
      'Understanding of tester ethical and confidentiality duties',
    ],
    checklist: [
      { id: 's1-c1', label: 'Confirm the engagement goal (risk validation vs. compliance vs. retest)' },
      { id: 's1-c2', label: 'Verify whether testing perspective is Black Box, Grey Box, or White Box' },
      { id: 's1-c3', label: 'Confirm Pharos is strictly a documentation platform and not a scanner' },
    ],
    commonMistakes: [
      'Running noisy automated scanners without understanding target architecture or availability impact.',
      'Assuming a bug bounty policy or public website grants blanket permission for aggressive testing.',
      'Reporting unverified scanner output as confirmed vulnerabilities.',
    ],
    recommendations: [
      'Clarify business objectives with the client sponsor before choosing testing techniques.',
      'Adopt a recognized framework such as OWASP WSTG, PTES, or NIST SP 800-115.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nEngagement Type: Grey-Box Web Application Penetration Test\nPrimary Objective: Evaluate authentication, role-based access control, and API input validation on the staging customer portal prior to release.',
    completionCriteria:
      'Assessment type, testing perspective, and core objectives are understood and initialized in Engagements.',
  },
  {
    id: 'stage-02-authorization',
    number: 2,
    title: 'Client Authorization and Legal Requirements',
    requirement: 'Required',
    prerequisiteIds: [],
    targetSection: 'legal-guidance',
    targetSectionLabel: 'Open Legal & Authorization',
    explanation:
      'No security testing activity may begin without explicit, written, signed permission from a representative legally empowered to authorize testing on the target systems. Verbal approval or email threads from non-executive staff do not provide adequate legal protection.',
    whyItMatters:
      'Testing networks or applications without documented permission violates computer misuse laws (such as the CFAA, UK Computer Misuse Act, or EU directives) and exposes testers and organizations to civil and criminal liability.',
    requiredInformation: [
      'Signed Statement of Work (SOW), Master Services Agreement (MSA), or Letter of Authorization',
      'Full name, title, and contact details of the authorizing client representative',
      'Third-party hosting/cloud notifications if shared infrastructure is involved',
    ],
    checklist: [
      { id: 's2-c1', label: 'Confirm written authorization has been signed by an empowered client executive' },
      { id: 's2-c2', label: 'Verify third-party infrastructure rules (AWS, Azure, Cloudflare, SaaS vendors)' },
      { id: 's2-c3', label: 'Complete all mandatory items in the Pharos Authorization Checklist' },
    ],
    commonMistakes: [
      'Starting reconnaissance or port scanning while awaiting final signature ("we will sign tomorrow").',
      'Testing vendor-hosted SaaS subdomains owned by third parties without separate consent.',
      'Treating a generated ROE draft as legal permission before the client signs it.',
    ],
    recommendations: [
      'Keep Authorization Status as "Not Authorized" or "Authorization Pending" until signed paperwork is in hand.',
      'Verify who owns DNS, CDN, and authentication providers before touching them.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nAuthorization Reference: SOW-2026-SEC-014 signed by VP of Engineering on 2026-11-01.\nAuthorized Representative: Morgan Lee, VP of Information Security.\nThird-Party Restriction: Do not test upstream payment processor endpoints.',
    completionCriteria:
      'Engagement Authorization Status reaches "Authorized" with all mandatory authorization checklist items confirmed.',
  },
  {
    id: 'stage-03-roe',
    number: 3,
    title: 'Rules of Engagement (ROE)',
    requirement: 'Required',
    prerequisiteIds: ['stage-02-authorization'],
    targetSection: 'roe-generator',
    targetSectionLabel: 'Open ROE Generator',
    explanation:
      'The Rules of Engagement document defines exactly how testing is conducted: permitted and prohibited techniques, testing schedules, blackout windows, emergency stop criteria, communication channels, and sensitive data rules.',
    whyItMatters:
      'Clear operational boundaries prevent accidental service disruptions, define how critical issues are escalated immediately, and ensure client SOC/blue teams know how to contact testers during an alert.',
    requiredInformation: [
      'Permitted, prohibited, and approval-required testing activities',
      'Authorized dates, time zone, daily testing hours, and blackout dates',
      'Primary/secondary emergency contacts and Emergency Stop conditions',
      'Data minimization, encryption, retention, and disposal requirements',
    ],
    checklist: [
      { id: 's3-c1', label: 'Review all 14 testing activities and ensure high-impact actions stay Prohibited unless explicitly approved' },
      { id: 's3-c2', label: 'Define permitted testing windows, time zone, and blackout dates' },
      { id: 's3-c3', label: 'Specify emergency contact reachability and stop conditions' },
      { id: 's3-c4', label: 'Verify ROE Readiness Checker shows zero blocking errors' },
    ],
    commonMistakes: [
      'Leaving Denial-of-Service, Social Engineering, or Production Data Exfiltration unmarked or unrestricted.',
      'Forgetting to specify the time zone for permitted testing hours.',
      'Omitting an out-of-band emergency phone number for urgent test suspension.',
    ],
    recommendations: [
      'Enable Data Minimization by default so testers only collect the minimum proof necessary.',
      'Export the finalized ROE PDF/DOCX for joint client/tester sign-off before testing begins.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nPermitted Hours: Monday-Friday 09:00-17:00 UTC.\nProhibited: Denial of Service Testing, Social Engineering, Physical Intrusion.\nEmergency Stop Trigger: Any HTTP 5xx spike exceeding 2% or client SOC stop call.',
    completionCriteria:
      'All 10 steps in the ROE Generator are populated with zero blocking readiness errors.',
  },
  {
    id: 'stage-04-scope',
    number: 4,
    title: 'Scope Definition and Validation',
    requirement: 'Required',
    prerequisiteIds: ['stage-02-authorization'],
    targetSection: 'scope-management',
    targetSectionLabel: 'Open Scope Management',
    explanation:
      'Scope definition translates written authorization into an unambiguous technical inventory of in-scope assets (IPs, CIDRs, domains, URLs, APIs, cloud resources) and explicit out-of-scope exclusions.',
    whyItMatters:
      'A single typo in a CIDR mask or wildcard domain can lead a tester to attack unrelated systems or critical production databases.',
    requiredInformation: [
      'Exact IPv4/IPv6 addresses, CIDR ranges, hostnames, URLs, or cloud ARNs',
      'Explicit Out-of-Scope systems, third-party integrations, and production exclusions',
      'Per-asset Authorization Status (Authorized, Conditional, Pending Written Approval)',
    ],
    checklist: [
      { id: 's4-c1', label: 'Add every authorized target asset with correct format validation' },
      { id: 's4-c2', label: 'Document explicit Out-of-Scope exclusions (legacy/prod/third-party hosts)' },
      { id: 's4-c3', label: 'Confirm zero In-Scope vs. Out-of-Scope overlaps or duplicate entries' },
    ],
    commonMistakes: [
      'Adding a broad CIDR block (e.g., /16) without excluding out-of-scope production subnets inside it.',
      'Testing a domain wildcard (*.example.com) when only one subdomain (staging.example.com) was authorized.',
      'Leaving the Out-of-Scope list blank.',
    ],
    recommendations: [
      'Review Scope Management conflicts carefully whenever adding CIDRs or domains.',
      'Verify scope synchronization with the ROE Generator before sharing documents.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nIn Scope: AST-001 · Web Application · https://staging-portal.example.com (Authorized)\nOut of Scope: AST-002 · CIDR Range · 10.20.99.0/24 (Payment HSM cluster — strictly excluded)',
    completionCriteria:
      'At least one verified In-Scope asset exists, exclusions are documented, and zero scope conflicts remain.',
  },
  {
    id: 'stage-05-planning',
    number: 5,
    title: 'Test Planning and Methodology',
    requirement: 'Required',
    prerequisiteIds: ['stage-03-roe', 'stage-04-scope'],
    targetSection: 'roe-generator',
    targetSectionLabel: 'Open Methodology Step',
    explanation:
      'Test planning establishes a structured, repeatable assessment strategy mapped to recognized standards (OWASP WSTG, OWASP API Top 10, PTES, NIST SP 800-115, MASVS) rather than random trial-and-error.',
    whyItMatters:
      'Methodical planning guarantees balanced coverage across authentication, authorization, business logic, configuration, and cryptography—and demonstrates rigor to clients and auditors.',
    requiredInformation: [
      'Selected testing frameworks and assessment methodologies',
      'Test user accounts/roles (standard user, admin user, unauthenticated)',
      'Assessment constraints and non-destructive test rules',
    ],
    checklist: [
      { id: 's5-c1', label: 'Select applicable assessment methodologies in ROE Generator (Step 3)' },
      { id: 's5-c2', label: 'Document role matrix and test credentials handling expectations' },
      { id: 's5-c3', label: 'Define testing limitations honestly (e.g., staging vs. production parity)' },
    ],
    commonMistakes: [
      'Focusing solely on automated injection checks while skipping authorization and business-logic flows.',
      'Failing to request at least two distinct test accounts to check cross-tenant IDOR/BOLA.',
    ],
    recommendations: [
      'Build a checklist of target workflows and security controls prior to active testing.',
      'Align Pentest Report Template in Pentest Reports with the engagement type.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nMethodology: OWASP WSTG v4.2 & OWASP API Security Top 10\nTest Roles: Unauthenticated, Standard Customer (user_a, user_b), Tenant Admin.',
    completionCriteria:
      'Methodology is selected and customized in ROE Methodology and Report Configuration.',
  },
  {
    id: 'stage-06-preparation',
    number: 6,
    title: 'Pre-Engagement Preparation',
    requirement: 'Recommended',
    prerequisiteIds: ['stage-02-authorization', 'stage-03-roe', 'stage-04-scope'],
    targetSection: 'engagements',
    targetSectionLabel: 'Open Engagements',
    explanation:
      'Pre-engagement preparation verifies that test accounts work, VPN/allowlisting is ready, kick-off communication succeeded, and both teams understand emergency stop procedures before testing starts.',
    whyItMatters:
      'Catching broken credentials, wrong IP allowlists, or missing kickoff notices early prevents wasted testing days.',
    requiredInformation: [
      'Confirmed test window start date and kick-off verification',
      'Working test environment access and test user accounts',
      'Verified emergency contact and communication channel readiness',
    ],
    checklist: [
      { id: 's6-c1', label: 'Confirm kick-off notice sent to authorized client representatives' },
      { id: 's6-c2', label: 'Verify test environment availability and test user roles' },
      { id: 's6-c3', label: 'Update Engagement Status appropriately once authorized testing begins' },
    ],
    commonMistakes: [
      'Setting Engagement Status to "In Progress" before authorization status is "Authorized".',
      'Starting tests without confirming whether the SOC expects source IP allowlisting.',
    ],
    recommendations: [
      'Log the exact start time and source IP expectations in your session notes.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nKick-off completed 2026-11-02 09:00 UTC with Client Lead. Staging credentials verified for standard and admin roles.',
    completionCriteria:
      'Engagement metadata, dates, and kickoff readiness are confirmed.',
  },
  {
    id: 'stage-07-activity-doc',
    number: 7,
    title: 'Testing Activity Documentation',
    requirement: 'Recommended',
    prerequisiteIds: ['stage-02-authorization', 'stage-04-scope'],
    targetSection: 'engagements',
    targetSectionLabel: 'Open Engagements',
    explanation:
      'Consistent contemporaneous notes record what was tested, when it was tested, which user context was used, and any anomalies or testing blockers encountered.',
    whyItMatters:
      'If a client outage or security alert occurs during the test window, accurate timestamps and activity logs quickly prove what your team did—and did not—touch.',
    requiredInformation: [
      'Chronological log of tested components and test windows',
      'Notes on blocked endpoints, WAF throttling, or environment downtime',
      'Documented scope constraints encountered during testing',
    ],
    checklist: [
      { id: 's7-c1', label: 'Record testing limitations or unavailable features transparently' },
      { id: 's7-c2', label: 'Log any unexpected errors or potential incidents immediately via Emergency Procedures' },
    ],
    commonMistakes: [
      'Relying on memory at the end of a two-week test instead of documenting daily progress.',
      'Omitting untested modules from the final report’s Testing Limitations section.',
    ],
    recommendations: [
      'Update Section 9 (Testing Limitations) in Pentest Reports whenever an endpoint cannot be tested.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\n2026-11-03 10:15-12:00 UTC: Assessed OAuth login and password reset flows on https://staging-portal.example.com. Payment webhook endpoint excluded per ROE.',
    completionCriteria:
      'Testing scope coverage and any operational limitations are recorded cleanly.',
  },
  {
    id: 'stage-08-vuln-id',
    number: 8,
    title: 'Vulnerability Identification and Validation',
    requirement: 'Required',
    prerequisiteIds: ['stage-04-scope'],
    targetSection: 'vulnerabilities',
    targetSectionLabel: 'Open Vulnerability Management',
    explanation:
      'Every potential weakness must be manually reproduced and verified on an explicitly in-scope asset. Document the root cause, clear reproduction steps, affected endpoint, and accurate CWE/CVE metadata (only if verified against exact target versions).',
    whyItMatters:
      'Unverified findings and speculative CVEs erode credibility and waste engineering time.',
    requiredInformation: [
      'Unique Finding ID (e.g., FND-001), clear title, and affected in-scope asset/endpoint',
      'Technical description, root cause, and step-by-step Proof of Concept',
      'Verified CWE classification and (only if confirmed) verified CVE identifier',
    ],
    checklist: [
      { id: 's8-c1', label: 'Confirm affected asset matches an In-Scope target (never an Out-of-Scope asset)' },
      { id: 's8-c2', label: 'Document Root Cause, Technical Details, and deterministic reproduction steps' },
      { id: 's8-c3', label: 'Verify any referenced CVE against exact observed software version' },
    ],
    commonMistakes: [
      'Copying a finding template verbatim without customizing the affected asset, root cause, or PoC.',
      'Listing a CVE solely because an older port/header banner looked similar.',
      'Assigning findings to an Out-of-Scope system.',
    ],
    recommendations: [
      'Use the 14 Finding Templates as starting structures only, then replace every detail with verified target observations.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nFND-001: Broken Object Level Authorization on Invoice Download\nRoot Cause: Missing tenant_id ownership check in GET /api/v1/invoices/{id}.\nVerification: Replayed request with User B bearer token for User A invoice ID and received HTTP 200.',
    completionCriteria:
      'Every discovered issue is logged in Vulnerability Management with verified asset scope, description, root cause, and remediation.',
  },
  {
    id: 'stage-09-evidence',
    number: 9,
    title: 'Evidence Collection and Handling',
    requirement: 'Required',
    prerequisiteIds: ['stage-08-vuln-id'],
    targetSection: 'vulnerabilities',
    targetSectionLabel: 'Open Evidence Manager',
    explanation:
      'Evidence substantiates findings without exposing sensitive personal data, live secrets, or unrelated customer records. Screenshots and text HTTP traces must be sanitized and explicitly described before attaching.',
    whyItMatters:
      'Unredacted screenshots containing session cookies, API keys, or PII turn the penetration test report itself into a high-risk breach artifact.',
    requiredInformation: [
      'Minimal, redacted PNG/JPEG/WebP screenshots or plain-text HTTP traces',
      'Clear human-readable description explaining what each artifact proves',
      'Explicit association to the corresponding finding and report opt-in flag',
    ],
    checklist: [
      { id: 's9-c1', label: 'Redact passwords, bearer tokens, cookies, and personal data from all screenshots/logs' },
      { id: 's9-c2', label: 'Write a clear evidence description for every uploaded artifact' },
      { id: 's9-c3', label: 'Link each artifact to its finding and mark Include in Report only when needed' },
    ],
    commonMistakes: [
      'Uploading full-screen captures showing unrelated browser tabs, internal tokens, or PII.',
      'Uploading files without descriptions so readers cannot understand what the screenshot demonstrates.',
    ],
    recommendations: [
      'Follow Data Minimization: capture only the minimum response fields proving exploitability.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nArtifact: fnd001-redacted-invoice-response.png\nDescription: Redacted HTTP 200 response showing cross-tenant access to User A invoice metadata while logged in as User B (Bearer token masked).',
    completionCriteria:
      'All findings have clear evidence references or sanitized artifacts attached with descriptive captions.',
  },
  {
    id: 'stage-10-risk',
    number: 10,
    title: 'Risk Assessment and CVSS 4.0',
    requirement: 'Required',
    prerequisiteIds: ['stage-08-vuln-id'],
    targetSection: 'risk-assessment',
    targetSectionLabel: 'Open Risk Assessment',
    explanation:
      'Risk assessment evaluates both technical severity (via the official FIRST CVSS 4.0 specification) and contextual business impact (Likelihood vs. Impact). If you override a calculated CVSS rating due to compensating controls or business context, document the rationale transparently.',
    whyItMatters:
      'Consistent scoring ensures engineering teams fix truly urgent risks first rather than treating every theoretical issue as Critical.',
    requiredInformation: [
      'Complete CVSS 4.0 Base metric vector (or documented manual override rationale)',
      'Assessed Likelihood and Impact rating per finding',
      'Clear Business Impact statement explaining organizational consequences',
    ],
    checklist: [
      { id: 's10-c1', label: 'Compute CVSS 4.0 vector and score for each technical finding' },
      { id: 's10-c2', label: 'Verify Likelihood, Impact, and Business Impact reflect real target context' },
      { id: 's10-c3', label: 'Review the Risk Assessment matrix and priority queue for consistency' },
    ],
    commonMistakes: [
      'Inflating CVSS metrics (e.g., setting User Interaction to None when victim interaction is required) to make findings look higher.',
      'Writing generic "hackers can compromise the company" impact statements instead of specific asset consequences.',
    ],
    recommendations: [
      'Use the built-in CVSS 4.0 Calculator so severity strings and scores stay mathematically valid.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nVector: CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N (Score: 7.1 High)\nBusiness Impact: Authenticated external attackers can enumerate customer billing PDFs.',
    completionCriteria:
      'Every finding has a valid CVSS 4.0 vector/score (or explicit manual rationale), Likelihood, Impact, and Business Impact.',
  },
  {
    id: 'stage-11-reporting',
    number: 11,
    title: 'Professional Report Writing',
    requirement: 'Required',
    prerequisiteIds: ['stage-08-vuln-id', 'stage-10-risk'],
    targetSection: 'reporting-assistant',
    targetSectionLabel: 'Open Reporting Assistant',
    explanation:
      'A professional report serves two audiences simultaneously: executives who need clear risk posture and business impact, and engineers who need reproducible steps and actionable remediation guidance.',
    whyItMatters:
      'Poorly written reports leave critical vulnerabilities unpatched because engineers cannot reproduce them or executives do not grasp the business risk.',
    requiredInformation: [
      'Tailored Executive Summary, Scope/Exclusions, Methodology, and Testing Limitations',
      'Actionable Remediation Recommendations per finding',
      'Documentation Quality Checker verification with zero blocking errors',
    ],
    checklist: [
      { id: 's11-c1', label: 'Review guidance for all 11 report sections in the Reporting Assistant' },
      { id: 's11-c2', label: 'Run the Documentation Quality Checker and resolve all Blocking Errors' },
      { id: 's11-c3', label: 'Preview and export PDF/DOCX deliverables in Pentest Reports or Document Center' },
    ],
    commonMistakes: [
      'Claiming "the application is 100% secure" or "no vulnerabilities exist" when testing had scope or time limits.',
      'Leaving template placeholders or "Not Specified" values in Executive Summary or Remediation fields.',
    ],
    recommendations: [
      'Ensure Executive Summary severity counts and status claims strictly match the findings table.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nConclusion: Remediation should focus first on the 1 High authorization issue (FND-001) and 2 Medium configuration findings prior to retesting.',
    completionCriteria:
      'Documentation Quality Checker passes with zero Blocking Errors and final report preview is verified.',
  },
  {
    id: 'stage-12-retesting',
    number: 12,
    title: 'Retesting and Remediation Verification',
    requirement: 'Recommended',
    prerequisiteIds: ['stage-11-reporting'],
    targetSection: 'retesting',
    targetSectionLabel: 'Open Retesting',
    explanation:
      'After engineering deploys fixes, retesting verifies whether each vulnerability is genuinely resolved or only partially mitigated. Never mark a finding as Remediated without performing and recording an explicit verification retest.',
    whyItMatters:
      'Partial fixes (such as client-side validation or blocklists) frequently fail under bypass testing. Explicit retest logs maintain an auditable chain of verification.',
    requiredInformation: [
      'Retest date, verification outcome, and retest observations',
      'Updated finding status matching the verification outcome',
      'Optional verification screenshot/log evidence',
    ],
    checklist: [
      { id: 's12-c1', label: 'Re-execute original reproduction steps against the patched target' },
      { id: 's12-c2', label: 'Log verification observations and outcome in the Retesting module' },
      { id: 's12-c3', label: 'Export updated Retesting Report or Remediation Summary from Document Center' },
    ],
    commonMistakes: [
      'Changing finding status directly to "Remediated" based solely on a developer saying "it is fixed".',
      'Forgetting to test bypass variations when retesting input validation or access-control fixes.',
    ],
    recommendations: [
      'Require a "Successfully Remediated" retest record before closing any Critical or High finding.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nRetest Date: 2026-11-18 · Outcome: Successfully Remediated\nObservation: Re-tested GET /api/v1/invoices/1001 using User B token; API now returns HTTP 403 Forbidden.',
    completionCriteria:
      'All remediated findings have matching "Successfully Remediated" retest records.',
  },
  {
    id: 'stage-13-closure',
    number: 13,
    title: 'Engagement Closure',
    requirement: 'Optional',
    prerequisiteIds: ['stage-11-reporting'],
    targetSection: 'document-center',
    targetSectionLabel: 'Open Document Center',
    explanation:
      'Engagement closure ensures final deliverables are exported cleanly, client sign-off/debrief occurs, test credentials/VPN access are revoked, and sensitive temporary artifacts are securely destroyed according to ROE data handling rules.',
    whyItMatters:
      'Lingering test accounts, unrevoked API keys, or retained client data after an engagement ends create unnecessary long-term security exposure.',
    requiredInformation: [
      'Downloaded final ROE, Pentest Report, and Retesting/Remediation deliverables',
      'Confirmation that temporary test data/evidence has been handled per ROE policy',
      'Updated Authorization/Engagement status reflecting completion',
    ],
    checklist: [
      { id: 's13-c1', label: 'Export and verify all required PDF/DOCX deliverables from Document Center' },
      { id: 's13-c2', label: 'Confirm temporary test accounts/VPN access revocation with client' },
      { id: 's13-c3', label: 'Mark Authorization Status as Completed and reset session memory when finished' },
    ],
    commonMistakes: [
      'Leaving temporary admin test users active in client environments after engagement completion.',
      'Forgetting to clear sensitive session screenshots or notes from local workstations.',
    ],
    recommendations: [
      'Use "Reset All Data" in Pharos after downloading and securely storing final deliverables.',
    ],
    exampleDocumentation:
      '[ILLUSTRATIVE EXAMPLE]\nClosure Summary: Final Report v1.0 & Retesting Report delivered via encrypted portal; test credentials revoked 2026-11-20; local session memory cleared.',
    completionCriteria:
      'Deliverables exported locally, engagement status finalized, and ephemeral session cleared.',
  },
];

export const LEGAL_GUIDANCE_TOPICS: LegalGuidanceTopic[] = [
  {
    id: 'written-authorization',
    title: '1. Written Authorization',
    summary:
      'Testing must be backed by a signed written instrument (Master Services Agreement, Statement of Work, or formal Letter of Authorization) executed prior to any reconnaissance or active probing.',
    whyRequired:
      'Unauthorized access laws criminalize probing systems without explicit permission—even with benign intent.',
    keyRequirements: [
      'Identifies the exact legal entity authorizing the assessment',
      'Explicitly grants permission for security assessment techniques within agreed bounds',
      'Includes effective dates and authorized signatures before testing starts',
    ],
    avoidPitfalls: [
      'Never rely on verbal permission or informal chat messages.',
      'Never treat blank fields in Pharos or an unsigned draft ROE as legal authorization.',
    ],
  },
  {
    id: 'authorized-representatives',
    title: '2. Authorized Representatives',
    summary:
      'Only individuals with organizational authority over the target infrastructure (such as a CISO, VP of Engineering, or Legal Officer) can grant valid permission.',
    whyRequired:
      'A junior developer or third-party contractor rarely possesses legal authority to authorize testing across corporate assets.',
    keyRequirements: [
      'Document full name, title, organization, and direct contact details of the client signer',
      'Confirm escalation contacts who can validate tester identity during SOC alerts',
    ],
    avoidPitfalls: [
      'Accepting scope additions verbally from non-authorized contacts mid-engagement.',
    ],
  },
  {
    id: 'defined-testing-scope',
    title: '3. Defined Testing Scope',
    summary:
      'Every authorized IP address, CIDR block, hostname, URL, API endpoint, and cloud account must be explicitly enumerated.',
    whyRequired:
      'Ambiguous boundaries ("test our website") risk accidentally targeting third-party vendors or unapproved production systems.',
    keyRequirements: [
      'List exact target identifiers with asset type and authorization status',
      'Re-confirm any newly discovered subdomain before testing if not covered by an explicit wildcard authorization',
    ],
    avoidPitfalls: [
      'Assuming adjacent IPs on the same subnet or linked external domains are automatically in scope.',
    ],
  },
  {
    id: 'out-of-scope-assets',
    title: '4. Out-of-Scope Assets',
    summary:
      'Explicit exclusions identify critical, fragile, shared, or unowned systems that testers must never scan, probe, or pivot into.',
    whyRequired:
      'Explicit exclusions protect business continuity, safety-critical infrastructure, and legally restricted environments.',
    keyRequirements: [
      'Maintain an explicit Out-of-Scope register inside Scope Management and ROE Section 6',
      'Resolve any IP/CIDR overlap between In-Scope and Out-of-Scope before testing starts',
    ],
    avoidPitfalls: [
      'Leaving Out-of-Scope blank or allowing a broad CIDR range to overlap an excluded host.',
    ],
  },
  {
    id: 'third-party-infra',
    title: '5. Third-Party Infrastructure Restrictions',
    summary:
      'Cloud providers (AWS, Azure, GCP), CDNs (Cloudflare, Akamai), DNS registrars, and SaaS vendors enforce Acceptable Use Policies that restrict certain testing activities.',
    whyRequired:
      'Client permission does not grant permission to stress-test multi-tenant third-party platforms or unrelated customer tenants.',
    keyRequirements: [
      'Document third-party vendor exclusions and shared-responsibility boundaries',
      'Verify provider testing policies prior to assessing cloud control planes or edge WAFs',
    ],
    avoidPitfalls: [
      'Performing DoS, brute-force, or infrastructure scans against shared SaaS or ISP hops.',
    ],
  },
  {
    id: 'testing-windows',
    title: '6. Testing Time Windows & Blackout Periods',
    summary:
      'Authorized testing may only occur within approved start/end dates, daily hours, time zones, and outside restricted blackout periods.',
    whyRequired:
      'Protects peak business hours, financial close windows, and scheduled maintenance operations.',
    keyRequirements: [
      'Specify exact start/end dates, time zone (e.g., UTC, US/Eastern), permitted days, and hours',
      'Document blackout periods when all automated and manual testing must pause',
    ],
    avoidPitfalls: [
      'Running tests after the engagement end date expires without a signed written extension.',
    ],
  },
  {
    id: 'permitted-prohibited',
    title: '7. Permitted & Prohibited Techniques',
    summary:
      'Each testing category (port scanning, web testing, social engineering, DoS, persistence, data exfiltration) must have a clear Allowed, Prohibited, or Requires Prior Written Approval posture.',
    whyRequired:
      'High-impact techniques can degrade availability, trigger compliance incidents, or alter production data.',
    keyRequirements: [
      'Keep high-impact activities Prohibited by default unless explicitly authorized with documented safeguards',
      'Specify concrete rate limits and safety rules for permitted intrusive checks',
    ],
    avoidPitfalls: [
      'Leaving rule statuses blank or assuming high-impact actions are permitted if unmentioned.',
    ],
  },
  {
    id: 'prior-written-approval',
    title: '8. Prior Written Approval Requirements',
    summary:
      'Actions marked "Requires Prior Written Approval" (such as exploiting a fragile production flaw or pivoting deeper into internal networks) require explicit real-time sign-off before execution.',
    whyRequired:
      'Provides a formal checkpoint whenever testing uncovers destructive risk or unexpected sensitive systems.',
    keyRequirements: [
      'Define the exact approval workflow and named approver before attempting sensitive validation',
      'Pause and request written confirmation if exploitation could alter or disrupt production state',
    ],
    avoidPitfalls: [
      'Dumping entire database tables to "prove" SQL injection when retrieving `SELECT version()` suffices.',
    ],
  },
  {
    id: 'emergency-contacts',
    title: '9. Emergency Contacts & Escalation Procedures',
    summary:
      'Both client and testing teams require verified direct emergency contacts, escalation SLAs, and clear Emergency Stop protocols.',
    whyRequired:
      'Enables immediate cessation of testing if production degradation, unintended impact, or an active real-world breach is observed.',
    keyRequirements: [
      'Name, direct phone, and email for primary and secondary emergency contacts',
      'Documented Emergency Stop conditions and immediate test termination procedure',
    ],
    avoidPitfalls: [
      'Listing a generic support alias instead of an on-call decision maker.',
    ],
  },
  {
    id: 'data-protection',
    title: '10. Data Protection & Confidentiality',
    summary:
      'Strict data minimization, encryption in transit/at rest, and non-disclosure rules govern any client data observed during authorized testing.',
    whyRequired:
      'Protects regulated PII, PHI, payment data, credentials, and trade secrets from unintended exposure.',
    keyRequirements: [
      'Enforce Data Minimization: capture only minimal redacted proof',
      'Prohibit copying sensitive client datasets onto unauthorized personal devices or cloud services',
    ],
    avoidPitfalls: [
      'Uploading sensitive screenshots to external AI tools, public paste sites, or unencrypted chats.',
    ],
  },
  {
    id: 'evidence-retention',
    title: '11. Evidence Retention & Deletion Requirements',
    summary:
      'Define exactly how long findings, logs, and evidence screenshots are retained after report delivery and how they are securely purged.',
    whyRequired:
      'Reduces long-term breach liability and satisfies regulatory/contractual retention schedules.',
    keyRequirements: [
      'Explicit retention window (e.g., 30 or 90 days post-acceptance) and verified destruction procedure',
      'In Pharos, all evidence stays in volatile browser memory and clears on page refresh or Reset All Data',
    ],
    avoidPitfalls: [
      'Retaining client vulnerability captures indefinitely on local laptops.',
    ],
  },
  {
    id: 'incident-reporting',
    title: '12. Incident & Critical Finding Reporting',
    summary:
      'Establishes rapid out-of-band reporting rules when testers discover Critical actively exploitable risks or evidence of an ongoing real-world compromise.',
    whyRequired:
      'Critical findings or active attacker indicators cannot wait until final report delivery weeks later.',
    keyRequirements: [
      'Immediate notification timeline (e.g., within 2 hours for Critical risks or suspected active intrusion)',
      'Encrypted delivery channel and named recipients',
    ],
    avoidPitfalls: [
      'Sending unencrypted PoCs or credentials over standard plaintext email.',
    ],
  },
];
