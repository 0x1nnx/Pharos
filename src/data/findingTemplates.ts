import type { CVSS4Metrics, FindingSeverity, ImpactLevel, LikelihoodLevel } from '../types/platform';

export interface FindingTemplate {
  id: string;
  name: string;
  category: string;
  exampleDisclaimer: string;
  exampleDescription: string;
  typicalImpact: string;
  recommendedRemediation: string;
  cweId: string;
  suggestedEvidenceRequirements: string;
  defaultLikelihood: LikelihoodLevel;
  defaultImpact: ImpactLevel;
  suggestedSeverity: FindingSeverity;
  suggestedCvssMetrics: CVSS4Metrics;
}

export const FINDING_TEMPLATES: FindingTemplate[] = [
  {
    id: 'tpl-sqli',
    name: 'SQL Injection',
    category: 'Injection',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'User-supplied input is concatenated directly into a backend database query without parameterized bindings, allowing an attacker to alter query logic and read or modify unauthorized records.',
    typicalImpact:
      'Unauthorized read/write access to application databases, exposure of sensitive customer or credential records, and potential authentication bypass.',
    recommendedRemediation:
      'Replace dynamic SQL string concatenation with parameterized queries (prepared statements) or ORM bound parameters, enforce strict input allowlists, and apply least-privilege database accounts.',
    cweId: 'CWE-89',
    suggestedEvidenceRequirements:
      'Sanitized HTTP request/response pair showing deterministic behavioral/boolean difference or redacted schema proof without dumping bulk production PII.',
    defaultLikelihood: 'High',
    defaultImpact: 'Severe',
    suggestedSeverity: 'Critical',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'N', UI: 'N', VC: 'H', VI: 'H', VA: 'L', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-xss',
    name: 'Cross-Site Scripting',
    category: 'Client-Side Injection',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Untrusted input is reflected or stored and rendered in a browser DOM context without context-aware output encoding, enabling arbitrary JavaScript execution in victim sessions.',
    typicalImpact:
      'Session hijacking, unauthorized actions performed on behalf of authenticated users, and credential harvesting via DOM manipulation.',
    recommendedRemediation:
      'Apply context-sensitive output encoding (HTML body, attribute, JavaScript, URL), adopt strict Content Security Policy (CSP) headers without unsafe-inline, and mark session cookies HttpOnly.',
    cweId: 'CWE-79',
    suggestedEvidenceRequirements:
      'Screenshot showing benign proof-of-execution (e.g., document.domain alert or DOM marker) and raw HTTP reflection trace.',
    defaultLikelihood: 'High',
    defaultImpact: 'Moderate',
    suggestedSeverity: 'Medium',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'N', UI: 'A', VC: 'L', VI: 'L', VA: 'N', SC: 'L', SI: 'L', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-bac',
    name: 'Broken Access Control',
    category: 'Authorization',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Server-side endpoints fail to enforce role-based or ownership checks consistently, allowing low-privileged users to invoke privileged administrative or cross-tenant operations.',
    typicalImpact:
      'Privilege escalation, cross-tenant data modification or disclosure, and bypass of business workflow controls.',
    recommendedRemediation:
      'Enforce server-side authorization checks on every protected route and API handler using deny-by-default policies tied to the authenticated server session.',
    cweId: 'CWE-284',
    suggestedEvidenceRequirements:
      'Comparison of HTTP requests executed with standard user vs. privileged tokens demonstrating unauthorized 200 OK state change.',
    defaultLikelihood: 'High',
    defaultImpact: 'Major',
    suggestedSeverity: 'High',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'L', UI: 'N', VC: 'H', VI: 'H', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-idor-short',
    name: 'IDOR',
    category: 'Authorization',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Application endpoints accept client-supplied object identifiers (numeric IDs or predictable keys) to fetch or mutate records without verifying caller ownership.',
    typicalImpact:
      'Horizontal or vertical unauthorized access to other users’ records, invoices, or profile attributes.',
    recommendedRemediation:
      'Validate object ownership against the authenticated principal on the server for every object lookup, and prefer non-enumerable UUIDs alongside strict access checks.',
    cweId: 'CWE-639',
    suggestedEvidenceRequirements:
      'Redacted request/response showing Account A retrieving a test record belonging to Account B using an identifier parameter.',
    defaultLikelihood: 'High',
    defaultImpact: 'Major',
    suggestedSeverity: 'High',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'L', UI: 'N', VC: 'H', VI: 'L', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-ssrf',
    name: 'SSRF',
    category: 'Server-Side Request Forgery',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'A server-side component fetches user-supplied URLs or hostnames without destination validation, allowing attackers to induce requests toward internal services or cloud metadata endpoints.',
    typicalImpact:
      'Internal service port/banner discovery, access to cloud instance metadata credentials, or interaction with unauthenticated internal APIs.',
    recommendedRemediation:
      'Implement strict URL scheme/hostname allowlists, resolve and block private/link-local/loopback IP ranges (RFC 1918, 169.254.169.254) prior to connection, and enforce IMDSv2.',
    cweId: 'CWE-918',
    suggestedEvidenceRequirements:
      'Controlled out-of-band callback trace or non-destructive internal response banner confirming server-originated request.',
    defaultLikelihood: 'Medium',
    defaultImpact: 'Major',
    suggestedSeverity: 'High',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'L', UI: 'N', VC: 'L', VI: 'N', VA: 'N', SC: 'H', SI: 'L', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-auth-weakness',
    name: 'Authentication Weaknesses',
    category: 'Authentication',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Authentication workflows exhibit weaknesses such as missing brute-force rate limiting, predictable password reset tokens, or improper MFA enforcement.',
    typicalImpact:
      'Account takeover through credential stuffing, password spraying, or authentication flow bypass.',
    recommendedRemediation:
      'Implement adaptive rate limiting and account lockout controls, enforce phishing-resistant MFA, and generate cryptographically random single-use reset tokens.',
    cweId: 'CWE-287',
    suggestedEvidenceRequirements:
      'Rate-limit test telemetry or redacted authentication token flow demonstrating missing lockout/validation.',
    defaultLikelihood: 'Medium',
    defaultImpact: 'Major',
    suggestedSeverity: 'High',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'P', PR: 'N', UI: 'N', VC: 'H', VI: 'H', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-sec-misconfig',
    name: 'Security Misconfiguration',
    category: 'Configuration',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Systems or application frameworks are deployed with insecure default settings, exposed diagnostic endpoints, verbose stack traces, or unnecessary services enabled.',
    typicalImpact:
      'Disclosure of internal environment details, framework versions, or administrative consoles that facilitate further attacks.',
    recommendedRemediation:
      'Harden deployment baselines using repeatable IaC templates, disable debug modes and verbose error pages in production, and restrict administrative endpoints by network ACL.',
    cweId: 'CWE-16',
    suggestedEvidenceRequirements:
      'Screenshot or HTTP response showing exposed diagnostic page, default configuration banner, or verbose stack trace.',
    defaultLikelihood: 'Medium',
    defaultImpact: 'Moderate',
    suggestedSeverity: 'Medium',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'N', UI: 'N', VC: 'L', VI: 'N', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-idor-full',
    name: 'Insecure Direct Object References',
    category: 'Authorization',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Direct references to internal files, storage keys, or database objects are exposed in request parameters without server-side access control validation.',
    typicalImpact:
      'Unauthorized retrieval or modification of sensitive attachments, reports, or internal document keys.',
    recommendedRemediation:
      'Map indirect user-scoped references or enforce explicit object-level ACL validation for every file and record download endpoint.',
    cweId: 'CWE-639',
    suggestedEvidenceRequirements:
      'Redacted request/response demonstrating unauthorized retrieval of a test file/object key belonging to another test account.',
    defaultLikelihood: 'High',
    defaultImpact: 'Major',
    suggestedSeverity: 'High',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'L', UI: 'N', VC: 'H', VI: 'N', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-info-disclosure',
    name: 'Sensitive Information Disclosure',
    category: 'Data Exposure',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Application responses, client-side bundles, or publicly accessible endpoints leak sensitive internal metadata, configuration details, or excessive user attributes.',
    typicalImpact:
      'Exposure of internal architecture, PII over-fetching, or leaked configuration identifiers aiding downstream compromise.',
    recommendedRemediation:
      'Apply strict response DTO filtering so endpoints return only required fields, strip secrets/internal comments from build artifacts, and disable directory listings.',
    cweId: 'CWE-200',
    suggestedEvidenceRequirements:
      'Redacted HTTP response snippet or screenshot highlighting exposed fields (never include raw unredacted secrets in the report).',
    defaultLikelihood: 'Medium',
    defaultImpact: 'Moderate',
    suggestedSeverity: 'Medium',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'N', UI: 'N', VC: 'L', VI: 'N', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-weak-password',
    name: 'Weak Password Policy',
    category: 'Authentication',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'The application permits short, common, or previously breached passwords without enforcing minimum length, complexity, or breach-dictionary screening.',
    typicalImpact:
      'Increased susceptibility to credential stuffing and password-spraying attacks against user and administrative accounts.',
    recommendedRemediation:
      'Enforce NIST SP 800-63B aligned password guidelines (minimum 12+ characters, compromised password list checks, no arbitrary composition limits that weaken entropy).',
    cweId: 'CWE-521',
    suggestedEvidenceRequirements:
      'Screenshot or HTTP response confirming acceptance of a weak test password (e.g., "password123") during test account creation.',
    defaultLikelihood: 'Medium',
    defaultImpact: 'Minor',
    suggestedSeverity: 'Low',
    suggestedCvssMetrics: { AV: 'N', AC: 'H', AT: 'P', PR: 'N', UI: 'N', VC: 'L', VI: 'N', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-missing-headers',
    name: 'Missing Security Headers',
    category: 'Hardening',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'HTTP responses lack defense-in-depth browser security headers such as Content-Security-Policy, Strict-Transport-Security (HSTS), X-Content-Type-Options, or frame-ancestors.',
    typicalImpact:
      'Reduced client-side resilience against clickjacking, MIME-type confusion, and XSS exploitation.',
    recommendedRemediation:
      'Configure reverse proxy or application middleware to emit HSTS, strict CSP, X-Content-Type-Options: nosniff, and Referrer-Policy on all HTTP responses.',
    cweId: 'CWE-693',
    suggestedEvidenceRequirements:
      'Raw HTTP response headers captured via curl or proxy showing absent security headers.',
    defaultLikelihood: 'Low',
    defaultImpact: 'Negligible',
    suggestedSeverity: 'Informational',
    suggestedCvssMetrics: { AV: 'N', AC: 'H', AT: 'P', PR: 'N', UI: 'A', VC: 'N', VI: 'N', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-insecure-session',
    name: 'Insecure Session Management',
    category: 'Session Management',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Session tokens lack Secure/HttpOnly/SameSite attributes, fail to rotate upon privilege change or login, or remain valid on the server after user logout.',
    typicalImpact:
      'Session fixation, prolonged window for stolen token reuse, and elevated exposure to CSRF or XSS cookie theft.',
    recommendedRemediation:
      'Regenerate session identifiers on authentication, set Secure, HttpOnly, and SameSite=Lax/Strict flags, enforce idle/absolute timeouts, and invalidate tokens server-side on logout.',
    cweId: 'CWE-613',
    suggestedEvidenceRequirements:
      'Set-Cookie header capture and pre/post-logout replay verification using a test account.',
    defaultLikelihood: 'Medium',
    defaultImpact: 'Moderate',
    suggestedSeverity: 'Medium',
    suggestedCvssMetrics: { AV: 'N', AC: 'H', AT: 'N', PR: 'N', UI: 'P', VC: 'L', VI: 'L', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-server-misconfig',
    name: 'Server-Side Misconfiguration',
    category: 'Infrastructure Configuration',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'Web servers, reverse proxies, or cloud containers expose administrative interfaces, overly permissive CORS policies, or outdated TLS ciphers.',
    typicalImpact:
      'Unauthorized cross-origin data reads, downgraded transport security, or administrative surface exposure.',
    recommendedRemediation:
      'Restrict CORS Access-Control-Allow-Origin to explicit trusted origins, enforce TLS 1.2+/1.3 strong cipher suites, and isolate server management ports.',
    cweId: 'CWE-942',
    suggestedEvidenceRequirements:
      'Captured CORS preflight response or TLS configuration scan summary from an approved test run.',
    defaultLikelihood: 'Medium',
    defaultImpact: 'Moderate',
    suggestedSeverity: 'Medium',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'N', UI: 'P', VC: 'L', VI: 'N', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
  {
    id: 'tpl-api-authz',
    name: 'API Authorization Issues',
    category: 'API Security',
    exampleDisclaimer: 'Example Template Only — Verify manually against authorized target evidence before reporting.',
    exampleDescription:
      'REST or GraphQL API endpoints fail to enforce Function-Level or Object-Level Authorization (BFLA/BOLA), or permit mass assignment of privileged JSON fields.',
    typicalImpact:
      'Unauthorized execution of administrative API mutations, unintended role upgrades, or cross-account data access.',
    recommendedRemediation:
      'Enforce explicit scope/claim checks per API operation, implement strict schema allowlisting against mass assignment, and validate object ownership in service layers.',
    cweId: 'CWE-285',
    suggestedEvidenceRequirements:
      'Sanitized API request/response payload demonstrating unauthorized endpoint access or field mutation.',
    defaultLikelihood: 'High',
    defaultImpact: 'Major',
    suggestedSeverity: 'High',
    suggestedCvssMetrics: { AV: 'N', AC: 'L', AT: 'N', PR: 'L', UI: 'N', VC: 'H', VI: 'H', VA: 'N', SC: 'N', SI: 'N', SA: 'N', E: 'X' },
  },
];
