# Pharos

**Client-side penetration testing documentation, authorization governance, and report generation platform.**

Pharos supports the full security assessment documentation lifecycle—from pre-engagement preparation, authorization governance, and Rules of Engagement (ROE) drafting to scope validation, CVSS 4.0 finding management, retesting verification, and local PDF/DOCX deliverable generation.

All workspace data lives **strictly in ephemeral browser memory**. There is no backend, no database, no user accounts, no browser persistence (`localStorage`, `sessionStorage`, `IndexedDB`, or cookies), and zero external network transmission or telemetry.

> **Responsible Use Notice:** Pharos is strictly a documentation and engagement management workspace—not a vulnerability scanner or exploitation tool. Generating documents or updating statuses inside Pharos does not grant legal authorization. Always obtain signed written permission from an authorized representative before testing any system.

---

## Highlights

- **Zero-Persistence Architecture:** Refreshing or closing the browser tab permanently clears all session state; use **Reset All Data** to wipe memory immediately.
- **Beginner & Professional Modes:** Switch seamlessly between a guided 13-stage educational workflow with field tips and a streamlined workspace without losing session data.
- **Bilingual Interface (`EN` / `БГ`):** Instant switching between English and Bulgarian across navigation, forms, governance workflows, curriculum guides, and validation messages.
- **EU `Europe/Sofia` Timezone Support:** Built-in `Europe/Sofia` (`EET`/`EEST`) scheduling alongside international timezones.
- **Local Export Only:** Compile print-ready `.pdf` and editable `.docx` deliverables directly in the browser with zero external API calls.
- **Dark Purple & Light Themes:** High-contrast dark purple cybersecurity palette with full light-mode support.

---

## Platform Modules

### Guidance & Validation
- **Dashboard:** Live session overview across active engagements, authorization posture, documented findings, severity distribution, remediation progress, and exported files.
- **Guided Workflow:** Interactive 13-stage learning and documentation path—from understanding penetration testing and legal prerequisites through reporting, retesting, and engagement closure—with checklists, common mistakes, and `.txt` completeness checklist export.
- **Legal & Authorization:** 12 compliance pillars and a mandatory 7-item authorization sign-off gate that prevents marking an engagement as `Authorized` when required fields or confirmations are missing.
- **Reporting Assistant:** Reference guide covering 11 penetration testing report sections and 14 finding documentation fields (including Root Cause analysis).
- **Quality Checker:** Read-only diagnostic engine checking authorization completeness, scope conflicts, CVSS 4.0 consistency, missing root cause/remediation, evidence captions, retest logs, inverted dates, and unsupported report claims.

### Engagement Workspace
- **Engagements:** Manage multiple isolated in-memory engagements (`ENG-YYYY-XXX`) across 10 assessment types and full lifecycle statuses.
- **Auth Governance:** Dedicated Authorization & Engagement Governance Framework:
  - **Lifecycle State Machine:** 8 states (`Draft`, `Pending Approval`, `Approved`, `Active`, `Suspended`, `Completed`, `Expired`, `Revoked`) with strict transition rules and audit history.
  - **Document Register:** Track 10 document types (`Authorization Letter`, `Scope Authorization`, `Rules of Engagement`, `Statement of Work`, `Third-Party Authorization`, `NDA References`, `Emergency Contact Plan`, `Data Handling Agreement`, `Change Authorization`, `Test Completion Certificate`).
  - **Authorization Letter Generator:** Create and export formal PDF/DOCX authorization letter templates with signature blocks and non-legal-binding disclaimers.
  - **Authority & Ownership Verification:** 7-point verification checklist distinguishing `Unverified`, `Self-declared`, `Documented`, and `Independently verified` information.
  - **Scope Authorization Matrix:** Per-asset owner organization, document references, permitted/prohibited activities, validity dates, and third-party dependency approvals.
  - **Approvals & Change Management:** 6 approval categories (`Client Authorization`, `Technical Approval`, `Security Approval`, `Legal Approval`, `Third-Party Approval`, `Final Engagement Approval`) and versioned change requests.
  - **Emergency & Revocation Controls:** Log emergency stops, suspensions, revocations, incident escalations, and explicit restart approvals (documentation state only).
  - **Evidence & Governance Package:** Upload supporting authorization evidence with client-side SHA-256 digests and export an 8-document governance package + SHA-256 manifest in PDF or DOCX.
- **ROE Generator:** 10-step Rules of Engagement builder covering 14 structured ROE sections, high-impact activity safeguards, blackout periods, and readiness checks.
- **Scope Management:** Unified inventory for 13 asset types (`IPv4 Address`, `IPv6 Address`, `CIDR Range`, `Domain`, `Subdomain`, `URL`, `Web Application`, `API`, `Internal Network`, `External Asset`, `Cloud Resource`, `Mobile Application`, `Other Explicitly Authorized Asset`) with offline CIDR/IP/domain overlap detection synchronized across ROE and reports.
- **Vulnerability Management:** Full finding lifecycle with an official **FIRST CVSS 4.0** calculator (`ae-cvss-calculator`), manual severity override disclosure, 14 customizable finding templates, CWE/CVE verification tracking, and validated evidence attachments.
- **Risk Assessment:** Severity/status breakdowns, 5×5 Impact vs. Likelihood matrix, and prioritized remediation queue.
- **Pentest Reports:** 8 assessment templates, 19 structured report sections (with mandatory scope/authorization sections locked on), selective finding/evidence inclusion, and live preview.
- **Retesting:** Log verification outcomes (`Successfully Remediated`, `Partially Remediated`, `Not Remediated`, `Unable to Verify`, `Risk Accepted`), link proof artifacts, and maintain a chronological status audit trail.

### Exports & Preferences
- **Document Center:** Generate, preview, and download local `.pdf` and `.docx` files for ROE documents, Full Penetration Testing Reports, Executive Summaries, Technical Findings Reports, Retesting Reports, Remediation Summaries, and Governance Packages.
- **Settings:** Configure session defaults (experience mode, theme, interface language, classification, default timezone, testing organization, data minimization, and scope mismatch warnings) and clear all session memory.

---

## Security & Privacy Controls

- **In-Memory React State:** Zero `localStorage`, `sessionStorage`, `IndexedDB`, cookies, databases, or server endpoints.
- **Zero External Network Calls:** No telemetry, analytics, scanners, or external AI API requests (`connect-src 'self'` CSP in `index.html`).
- **Evidence File Validation:** Uploaded files are verified by magic bytes (`PNG`, `JPEG`, `WebP`, safe `.txt`/`.log`) with 5 MB per-file and 25 MB per-engagement limits; `SVG`, `HTML`, scripts, and executables are rejected.
- **Injection & Export Hardening:** Safe React JSX rendering (no `dangerouslySetInnerHTML`), control/bidi character stripping, spreadsheet formula neutralization, and filename path-traversal/reserved-name sanitization.

---

## Tech Stack

- **Frontend:** React 19, TypeScript 7, Vite 8, Tailwind CSS 4
- **UI & Forms:** Radix UI (`Checkbox`, `Dialog`, `Slot`, `Tabs`), Lucide Icons, React Hook Form, Zod
- **Security & Calculations:** `ae-cvss-calculator` (FIRST CVSS 4.0), Web Crypto API (`SHA-256`), `date-fns`
- **Document Export:** `jspdf`, `jspdf-autotable`, `docx`
- **Testing:** Vitest

---

## Project Structure

```text
├── index.html
├── src/
│   ├── components/       # UI primitives, wizard forms, governance tabs, previews, layout
│   ├── context/          # Central in-memory workspace state provider
│   ├── data/             # Default templates, EN/BG translations, curriculum, templates
│   ├── pages/            # Platform views (Dashboard, Governance, ROE, Scope, Reports, etc.)
│   ├── schemas/          # Zod validation schemas
│   ├── services/         # CVSS 4.0, PDF/DOCX exporters, quality/governance validators
│   ├── types/            # TypeScript domain models
│   └── utils/            # Offline IP/CIDR/domain parsers and sanitization helpers
└── tests/                # Automated unit and security-invariant test suites (Vitest)
```

---

## Getting Started

### Prerequisites

- Node.js 20+ (or 18+)
- npm 9+

### Installation & Scripts

```bash
# Install dependencies
npm install

# Start the local development server on port 3000
npm run dev

# Run strict TypeScript type-checking
npm run lint

# Run the automated Vitest suite
npm run test

# Build the production bundle
npm run build
```

---

## Disclaimer

Pharos provides structured penetration testing documentation workflows and client-side document generation only. It does **not** perform network scanning or exploitation, verify legal ownership automatically, or replace formal legal review and signed written authorization.
