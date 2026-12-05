import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  AUTHORITY_VERIFICATION_QUESTIONS,
  getEffectiveScopeMatrixStatus,
  getEngagementGovernance,
} from '../data/defaultGovernance';
import type {
  DocumentManifestEntry,
  DocumentPackageManifest,
  PackageDocumentKey,
} from '../types/governance';
import { PACKAGE_DOCUMENT_KEYS } from '../types/governance';
import { AUTHORIZATION_CHECKLIST_ITEMS, type Engagement } from '../types/platform';
import {
  displayOrNotSpecified,
  sanitizeFilename,
  sanitizeSingleLine,
  sanitizeText,
} from '../utils/sanitization';
import { resolveVerifiedManifestForExport, safeExportText } from '../utils/exportGuards';
import { computeTextSha256Hex } from './authorizationEvidenceService';
import { validateEngagementGovernance } from './governanceValidationService';

type DocWithTable = jsPDF & { lastAutoTable?: { finalY: number } };

const MARGIN_LEFT = 18;
const MARGIN_RIGHT = 18;
const TOP_Y = 22;
const BOTTOM_MARGIN = 22;

const NAVY: [number, number, number] = [20, 11, 36];
const PURPLE: [number, number, number] = [126, 34, 206];
const SLATE_DARK: [number, number, number] = [30, 41, 59];
const SLATE_MUTED: [number, number, number] = [100, 116, 139];
const BORDER_LIGHT: [number, number, number] = [203, 213, 225];

const NAVY_HEX = '140B24';
const PURPLE_HEX = '7E22CE';
const HEADER_BG_HEX = '1E1136';
const ROW_ALT_HEX = 'F8FAFC';
const BORDER_HEX = 'CBD5E1';
const TEXT_DARK_HEX = '1E293B';
const TEXT_MUTED_HEX = '64748B';

export interface PackageDocumentMeta {
  key: PackageDocumentKey;
  titleEn: string;
  titleBg: string;
  descriptionEn: string;
  descriptionBg: string;
}

export const PACKAGE_DOCUMENTS_META: PackageDocumentMeta[] = [
  {
    key: 'authorization-letter',
    titleEn: 'Authorization Letter',
    titleBg: 'Писмо за оторизация',
    descriptionEn:
      'Formal authorization template with legal entities, personnel, explicit scope reference, schedule, restrictions, and signature placeholders.',
    descriptionBg:
      'Официален шаблон за писмо за оторизация с юридически лица, персонал, обхват, график, ограничения и полета за подпис.',
  },
  {
    key: 'scope-authorization-annex',
    titleEn: 'Scope Authorization Annex',
    titleBg: 'Приложение за оторизация на обхвата',
    descriptionEn:
      'Per-asset authorization matrix listing owner organizations, authorization document references, permitted/prohibited activities, and validity.',
    descriptionBg:
      'Матрица по активи със собственици, документи за оторизация, разрешени/забранени дейности и срокове на валидност.',
  },
  {
    key: 'rules-of-engagement',
    titleEn: 'Rules of Engagement',
    titleBg: 'Правила за ангажимент (ROE)',
    descriptionEn:
      'Summary of methodology, allowed/prohibited techniques, schedule windows, emergency stop, and data handling rules.',
    descriptionBg:
      'Обобщение на методология, разрешени/забранени техники, часови прозорци, спешно спиране и обработка на данни.',
  },
  {
    key: 'approval-summary',
    titleEn: 'Approval Summary',
    titleBg: 'Обобщение на одобренията',
    descriptionEn:
      'Structured record across Client, Technical, Security, Legal, Third-Party, and Final Engagement approval categories.',
    descriptionBg:
      'Структуриран запис по категории: клиентско, техническо, по сигурност, правно, от трета страна и финално одобрение.',
  },
  {
    key: 'third-party-permission-summary',
    titleEn: 'Third-Party Permission Summary',
    titleBg: 'Обобщение на разрешения от трети страни',
    descriptionEn:
      'Tracks third-party infrastructure, cloud provider notifications, subsidiary coverage, and external approval status.',
    descriptionBg:
      'Проследява инфраструктура на трети страни, облачни доставчици, дъщерни дружества и външни одобрения.',
  },
  {
    key: 'emergency-contact-plan',
    titleEn: 'Emergency Contact Plan',
    titleBg: 'План за спешни контакти',
    descriptionEn:
      'Primary/secondary emergency contacts, escalation SLA, emergency stop triggers, and incident/revocation event log.',
    descriptionBg:
      'Основни/вторични спешни контакти, SLA за ескалация, условия за незабавно спиране и журнал на събитията.',
  },
  {
    key: 'change-authorization-record',
    titleEn: 'Change Authorization Record',
    titleBg: 'Запис за оторизация на промени',
    descriptionEn:
      'Audit trail of requested changes to scope, schedule, techniques, personnel, and resulting document versions.',
    descriptionBg:
      'Одитна следа на заявки за промяна на обхват, дати, техники, персонал и версии на документите.',
  },
  {
    key: 'engagement-authorization-checklist',
    titleEn: 'Engagement Authorization Checklist',
    titleBg: 'Контролен списък за оторизация',
    descriptionEn:
      'Authority & ownership verification items, assurance levels, 7-gate legal checklist, and readiness validation status.',
    descriptionBg:
      'Проверка на собственост и правомощия, нива на увереност, 7-точков правен списък и статус на готовност.',
  },
];

export interface StructuredPackageDocument {
  key: PackageDocumentKey;
  title: string;
  version: string;
  disclaimer: string;
  kvRows: Array<[string, string]>;
  tableHeaders?: string[];
  tableRows?: string[][];
  notes?: string;
}

export function buildStructuredPackageDocument(
  engagement: Engagement,
  key: PackageDocumentKey
): StructuredPackageDocument {
  const gov = getEngagementGovernance(engagement);
  const letter = gov.letter;
  const validation = validateEngagementGovernance(engagement, 'en');

  switch (key) {
    case 'authorization-letter': {
      const docRec = gov.documents.find((d) => d.docType === 'Authorization Letter');
      return {
        key,
        title: 'Authorization Letter',
        version: displayOrNotSpecified(letter.documentVersion || docRec?.version || '1.0'),
        disclaimer:
          'IMPORTANT NOTICE: Generating or exporting this Authorization Letter template does NOT constitute legal authorization or a verified digital signature. Formal review and handwritten or qualified written signature by authorized legal representatives are required before any testing activity.',
        kvRows: [
          ['Engagement Code', engagement.engagementCode],
          ['Governance State', gov.lifecycleState],
          ['Document Version', displayOrNotSpecified(letter.documentVersion)],
          ['Client Legal Entity', displayOrNotSpecified(letter.clientLegalEntity)],
          ['Authorized Representative', displayOrNotSpecified(letter.authorizedRepresentative)],
          ['Representative Position', displayOrNotSpecified(letter.representativePosition)],
          ['Testing Organization', displayOrNotSpecified(letter.testingOrganization)],
          ['Lead Penetration Tester', displayOrNotSpecified(letter.leadPenetrationTester)],
          ['Authorized Personnel', displayOrNotSpecified(letter.authorizedPersonnel)],
          ['Engagement Purpose', displayOrNotSpecified(letter.engagementPurpose)],
          ['Authorized Activities', displayOrNotSpecified(letter.authorizedActivities)],
          ['Explicit Scope Reference', displayOrNotSpecified(letter.explicitScopeReference)],
          ['Authorization Start Date', displayOrNotSpecified(letter.startDate)],
          ['Authorization End Date', displayOrNotSpecified(letter.endDate)],
          ['Testing Schedule', displayOrNotSpecified(letter.testingSchedule)],
          ['Special Restrictions', displayOrNotSpecified(letter.specialRestrictions)],
          ['Emergency Termination Conditions', displayOrNotSpecified(letter.emergencyTerminationConditions)],
          ['Target Approval Date', displayOrNotSpecified(letter.approvalDate)],
          ['Client Signature Placeholder', displayOrNotSpecified(letter.clientSignaturePlaceholder)],
          ['Tester Signature Placeholder', displayOrNotSpecified(letter.testerSignaturePlaceholder)],
        ],
      };
    }

    case 'scope-authorization-annex': {
      const docRec = gov.documents.find((d) => d.docType === 'Scope Authorization');
      return {
        key,
        title: 'Scope Authorization Annex',
        version: displayOrNotSpecified(docRec?.version || '1.0'),
        disclaimer:
          'Inclusion of an asset identifier in this annex does NOT imply authorization unless Matrix Status is explicitly Authorized or Restricted with a valid Authorization Document Reference.',
        kvRows: [
          ['Engagement Code', engagement.engagementCode],
          ['Total Assets Listed', String(engagement.scopeAssets.length)],
          [
            'Explicitly Authorized / Restricted',
            String(
              engagement.scopeAssets.filter((a) => {
                const s = getEffectiveScopeMatrixStatus(a);
                return s === 'Authorized' || s === 'Restricted';
              }).length
            ),
          ],
          [
            'Out of Scope / Not Authorized',
            String(
              engagement.scopeAssets.filter(
                (a) =>
                  a.classification === 'Out of Scope' ||
                  getEffectiveScopeMatrixStatus(a) === 'Not Authorized'
              ).length
            ),
          ],
        ],
        tableHeaders: [
          'Asset ID',
          'Identifier',
          'Type',
          'Owner Org',
          'Matrix Status',
          'Doc Ref',
          'Validity',
          '3rd Party',
        ],
        tableRows: engagement.scopeAssets.map((a) => [
          a.assetCode,
          a.identifier,
          a.assetType,
          displayOrNotSpecified(a.ownerOrganization),
          getEffectiveScopeMatrixStatus(a),
          displayOrNotSpecified(a.authorizationDocRef),
          a.validityStart || a.validityEnd
            ? `${displayOrNotSpecified(a.validityStart)} to ${displayOrNotSpecified(a.validityEnd)}`
            : 'Not Specified',
          a.thirdPartyDependency
            ? `${a.thirdPartyDependency} (${a.thirdPartyApproved ? 'Approved' : 'Unapproved'})`
            : 'None',
        ]),
      };
    }

    case 'rules-of-engagement': {
      const docRec = gov.documents.find((d) => d.docType === 'Rules of Engagement');
      return {
        key,
        title: 'Rules of Engagement Summary',
        version: displayOrNotSpecified(engagement.roe.projectInfo.documentVersion || docRec?.version || '1.0'),
        disclaimer:
          'This summary reflects documented ROE boundaries and does not replace formal signed ROE and Authorization Letter execution.',
        kvRows: [
          ['Project Name', displayOrNotSpecified(engagement.projectName)],
          ['ROE Version', displayOrNotSpecified(engagement.roe.projectInfo.documentVersion)],
          ['Classification', displayOrNotSpecified(engagement.roe.projectInfo.documentClassification)],
          ['Methodologies', engagement.roe.methodology.selectedMethodologies.join(', ') || 'Not Specified'],
          ['Testing Window', `${displayOrNotSpecified(engagement.roe.schedule.startDate)} to ${displayOrNotSpecified(engagement.roe.schedule.endDate)} (${engagement.roe.schedule.timeZone})`],
          ['Permitted Hours', displayOrNotSpecified(engagement.roe.schedule.permittedHours)],
          ['ROE Preparation Authority Confirmed', engagement.roe.authorization.hasPreparationAuthority ? 'Confirmed' : 'Not Confirmed'],
        ],
        tableHeaders: ['Testing Activity', 'Rule Status', 'Conditions / Safeguards'],
        tableRows: engagement.roe.rules.activities.map((act) => [
          act.activity,
          act.status,
          displayOrNotSpecified(act.restrictions || act.description),
        ]),
      };
    }

    case 'approval-summary':
      return {
        key,
        title: 'Approval Summary',
        version: '1.0',
        disclaimer:
          'Typed approver names and workflow statuses in Pharos represent administrative documentation tracking only and are NOT cryptographic or legally binding digital signatures.',
        kvRows: [
          ['Engagement Code', engagement.engagementCode],
          ['Governance Lifecycle State', gov.lifecycleState],
          [
            'Approved Categories',
            `${gov.approvals.filter((a) => a.status === 'Approved').length} / ${gov.approvals.length}`,
          ],
        ],
        tableHeaders: ['Approval ID', 'Category', 'Status', 'Approver', 'Role', 'Date', 'Document Ref'],
        tableRows: gov.approvals.map((a) => [
          a.approvalId,
          a.category,
          a.status,
          displayOrNotSpecified(a.approverName),
          displayOrNotSpecified(a.role),
          displayOrNotSpecified(a.approvalDate),
          displayOrNotSpecified(a.documentReference),
        ]),
      };

    case 'third-party-permission-summary': {
      const thirdPartyDoc = gov.documents.find((d) => d.docType === 'Third-Party Authorization');
      const thirdPartyApproval = gov.approvals.find((a) => a.category === 'Third-Party Approval');
      const dependentAssets = engagement.scopeAssets.filter((a) => sanitizeText(a.thirdPartyDependency));
      return {
        key,
        title: 'Third-Party Permission Summary',
        version: displayOrNotSpecified(thirdPartyDoc?.version || '1.0'),
        disclaimer:
          'Testing third-party hosted, shared, or cloud provider assets without documented permission from the third-party owner or cloud provider is strictly prohibited.',
        kvRows: [
          ['Third-Party Authorization Doc Status', thirdPartyDoc?.approvalStatus ?? 'Not Specified'],
          ['Third-Party Doc Reference', thirdPartyDoc?.docId ?? 'Not Specified'],
          ['Third-Party Approval Workflow', thirdPartyApproval?.status ?? 'Not Requested'],
          ['Assets With Third-Party Dependencies', String(dependentAssets.length)],
        ],
        tableHeaders: ['Asset ID', 'Identifier', 'Third-Party Dependency', 'Approved?'],
        tableRows:
          dependentAssets.length > 0
            ? dependentAssets.map((a) => [
                a.assetCode,
                a.identifier,
                displayOrNotSpecified(a.thirdPartyDependency),
                a.thirdPartyApproved ? 'Confirmed' : 'Not Confirmed',
              ])
            : [['—', 'No assets list external third-party dependencies', '—', '—']],
      };
    }

    case 'emergency-contact-plan': {
      const emergencyDoc = gov.documents.find((d) => d.docType === 'Emergency Contact Plan');
      return {
        key,
        title: 'Emergency Contact Plan',
        version: displayOrNotSpecified(emergencyDoc?.version || '1.0'),
        disclaimer:
          'Pharos emergency and revocation controls manage engagement documentation state only and do NOT interact with external scanning tools or testing networks.',
        kvRows: [
          ['Primary Emergency Contact', displayOrNotSpecified(engagement.roe.emergency.emergencyContactName)],
          ['Primary Phone', displayOrNotSpecified(engagement.roe.emergency.emergencyContactPhone)],
          ['Primary Email', displayOrNotSpecified(engagement.roe.emergency.emergencyContactEmail)],
          ['Secondary Contact', displayOrNotSpecified(engagement.roe.emergency.secondaryEmergencyContact)],
          ['Incident Escalation Procedure', displayOrNotSpecified(engagement.roe.emergency.incidentEscalationProcedure)],
          ['Emergency Stop Conditions', displayOrNotSpecified(engagement.roe.emergency.emergencyStopConditions)],
          ['Test Termination Procedure', displayOrNotSpecified(engagement.roe.emergency.testTerminationProcedure)],
        ],
        tableHeaders: ['Event ID', 'Type', 'Timestamp', 'Actor', 'Reason'],
        tableRows:
          gov.emergencyEvents.length > 0
            ? gov.emergencyEvents.map((ev) => [
                ev.eventId,
                ev.eventType,
                ev.timestamp,
                displayOrNotSpecified(ev.actor),
                displayOrNotSpecified(ev.reason),
              ])
            : [['—', 'No emergency or revocation events recorded', '—', '—', '—']],
      };
    }

    case 'change-authorization-record': {
      const changeDoc = gov.documents.find((d) => d.docType === 'Change Authorization');
      return {
        key,
        title: 'Change Authorization Record',
        version: displayOrNotSpecified(changeDoc?.version || '1.0'),
        disclaimer:
          'Scope additions or technique expansions logged in Change Management never inherit prior authorization automatically and require explicit approval.',
        kvRows: [
          ['Engagement Code', engagement.engagementCode],
          ['Total Change Requests', String(gov.changeRequests.length)],
          ['Approved Changes', String(gov.changeRequests.filter((c) => c.status === 'Approved').length)],
          ['Pending Changes', String(gov.changeRequests.filter((c) => c.status === 'Pending Approval').length)],
        ],
        tableHeaders: ['Change ID', 'Type', 'Status', 'Affected Docs', 'Reason', 'Version'],
        tableRows:
          gov.changeRequests.length > 0
            ? gov.changeRequests.map((cr) => [
                cr.changeId,
                cr.changeType,
                cr.status,
                cr.affectedDocuments.join(', ') || 'Not Specified',
                displayOrNotSpecified(cr.reason),
                displayOrNotSpecified(cr.resultingVersion),
              ])
            : [['—', 'No change requests recorded', '—', '—', '—', '—']],
      };
    }

    case 'engagement-authorization-checklist':
      return {
        key,
        title: 'Engagement Authorization Checklist',
        version: '1.0',
        disclaimer:
          'This checklist reflects in-session documentation verification status and readiness checks; it does not replace legal counsel review.',
        kvRows: [
          ['Governance State', gov.lifecycleState],
          ['Blocking Errors Count', String(validation.blockingErrors.length)],
          ['Warnings Count', String(validation.warnings.length)],
          ['Ready for Active Testing', validation.isReadyForActive ? 'Yes (Zero Blockers)' : 'No (Blockers Present)'],
          ...AUTHORIZATION_CHECKLIST_ITEMS.map((item): [string, string] => [
            `Legal Gate: ${item.label}`,
            engagement.authorizationChecklist[item.key] ? 'Confirmed' : 'Pending',
          ]),
        ],
        tableHeaders: ['Authority / Ownership Verification', 'Checked', 'Assurance Level', 'Owner / Approver', 'Evidence Ref'],
        tableRows: gov.authorityVerification.map((item) => {
          const meta = AUTHORITY_VERIFICATION_QUESTIONS.find((q) => q.key === item.questionKey);
          return [
            meta?.en ?? item.questionKey,
            item.checked ? 'Yes' : 'No',
            item.assuranceLevel,
            displayOrNotSpecified(item.ownerOrApprover),
            displayOrNotSpecified(item.evidenceReference),
          ];
        }),
      };
  }
}

function serializeForHash(doc: StructuredPackageDocument): string {
  return JSON.stringify({
    key: doc.key,
    title: doc.title,
    version: doc.version,
    kvRows: doc.kvRows,
    tableHeaders: doc.tableHeaders ?? [],
    tableRows: doc.tableRows ?? [],
  });
}

export async function generatePackageManifest(
  engagement: Engagement,
  generatedAt = new Date()
): Promise<DocumentPackageManifest> {
  const timestamp = generatedAt.toISOString();
  const entries: DocumentManifestEntry[] = [];

  for (const key of PACKAGE_DOCUMENT_KEYS) {
    const structured = buildStructuredPackageDocument(engagement, key);
    const hash = await computeTextSha256Hex(serializeForHash(structured));
    entries.push({
      documentKey: key,
      documentName: structured.title,
      version: structured.version,
      generatedAt: timestamp,
      sha256Hash: hash,
    });
  }

  return {
    manifestId: `MAN-${engagement.engagementCode}-${format(generatedAt, 'yyyyMMdd-HHmmss')}`,
    engagementCode: engagement.engagementCode,
    generatedAt: timestamp,
    entries,
  };
}

function renderStructuredSectionToPdf(
  doc: DocWithTable,
  structured: StructuredPackageDocument,
  engagement: Engagement,
  startOnNewPage: boolean
): void {
  if (startOnNewPage) {
    doc.addPage();
  }
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - MARGIN_LEFT - MARGIN_RIGHT;

  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(...PURPLE);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(216, 180, 254);
  doc.text(`PHAROS AUTHORIZATION GOVERNANCE · ${engagement.engagementCode}`, MARGIN_LEFT, 13);

  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(sanitizeSingleLine(structured.title, 80), MARGIN_LEFT, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(185, 28, 28);
  const discLines = doc.splitTextToSize(structured.disclaimer, contentWidth) as string[];
  let y = 43;
  for (const line of discLines) {
    doc.text(line, MARGIN_LEFT, y);
    y += 4.2;
  }
  y += 3;

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.8,
      cellPadding: 2.6,
      textColor: SLATE_DARK,
      lineColor: BORDER_LIGHT,
      lineWidth: 0.2,
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 58, fillColor: [248, 250, 252] },
      1: { cellWidth: contentWidth - 58 },
    },
    body: structured.kvRows,
  });

  y = (doc.lastAutoTable?.finalY ?? y) + 7;

  if (structured.tableHeaders && structured.tableRows && structured.tableRows.length > 0) {
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.2 },
      styles: {
        font: 'helvetica',
        fontSize: 7.8,
        cellPadding: 2.2,
        textColor: SLATE_DARK,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.2,
        overflow: 'linebreak',
      },
      head: [structured.tableHeaders],
      body: structured.tableRows,
    });
  }
}

export function buildGovernanceDocumentPdf(
  engagement: Engagement,
  key: PackageDocumentKey,
  generatedAt = new Date()
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }) as DocWithTable;
  const structured = buildStructuredPackageDocument(engagement, key);
  renderStructuredSectionToPdf(doc, structured, engagement, false);

  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const ts = format(generatedAt, 'yyyy-MM-dd HH:mm:ss');
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(
      `${engagement.engagementCode} · ${structured.title} v${structured.version} · ${ts}`,
      MARGIN_LEFT,
      pageHeight - 10
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - MARGIN_RIGHT, pageHeight - 10, {
      align: 'right',
    });
  }

  return doc;
}

export function buildFullGovernancePackagePdf(
  engagement: Engagement,
  manifest?: DocumentPackageManifest | null,
  generatedAt = new Date()
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }) as DocWithTable;

  PACKAGE_DOCUMENT_KEYS.forEach((key, idx) => {
    const structured = buildStructuredPackageDocument(engagement, key);
    renderStructuredSectionToPdf(doc, structured, engagement, idx > 0);
  });

  const verifiedManifest = resolveVerifiedManifestForExport(engagement, manifest);
  if (verifiedManifest && verifiedManifest.entries.length > 0) {
    doc.addPage();
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, pageWidth, 34, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(255, 255, 255);
    doc.text('Document Package Manifest & Integrity Hashes', MARGIN_LEFT, 22);

    autoTable(doc, {
      startY: 42,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.2 },
      styles: { font: 'helvetica', fontSize: 7.5, cellPadding: 2.2, overflow: 'linebreak' },
      head: [['Document Name', 'Version', 'Generated Timestamp', 'SHA-256 Digest']],
      body: verifiedManifest.entries.map((e) => [
        safeExportText(e.documentName, 200),
        safeExportText(e.version, 40),
        safeExportText(e.generatedAt, 60),
        safeExportText(e.sha256Hash, 128),
      ]),
    });
  }

  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const ts = format(generatedAt, 'yyyy-MM-dd HH:mm:ss');
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(`${engagement.engagementCode} · Authorization Package · ${ts}`, MARGIN_LEFT, pageHeight - 10);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - MARGIN_RIGHT, pageHeight - 10, {
      align: 'right',
    });
  }

  return doc;
}

export function downloadGovernanceDocumentPdf(
  engagement: Engagement,
  key: PackageDocumentKey
): string {
  const doc = buildGovernanceDocumentPdf(engagement, key);
  const raw = `${engagement.engagementCode}-${key}`;
  const filename = sanitizeFilename(raw, 'pdf', 'pharos-authorization-doc');
  doc.save(filename);
  return filename;
}

export function downloadFullGovernancePackagePdf(
  engagement: Engagement,
  manifest?: DocumentPackageManifest | null
): string {
  const doc = buildFullGovernancePackagePdf(engagement, manifest);
  const raw = `${engagement.engagementCode}-authorization-governance-package`;
  const filename = sanitizeFilename(raw, 'pdf', 'pharos-governance-package');
  doc.save(filename);
  return filename;
}

function makeDocxCell(
  text: string,
  opts?: { bold?: boolean; fill?: string; color?: string; widthPct?: number }
): TableCell {
  return new TableCell({
    width: opts?.widthPct ? { size: opts.widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: opts?.fill ? { type: ShadingType.CLEAR, fill: opts.fill, color: 'auto' } : undefined,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
      left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
      right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_HEX },
    },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold: opts?.bold ?? false,
            size: 18,
            color: opts?.color ?? TEXT_DARK_HEX,
          }),
        ],
      }),
    ],
  });
}

function buildDocxChildrenForStructured(structured: StructuredPackageDocument): Array<Paragraph | Table> {
  const nodes: Array<Paragraph | Table> = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 260, after: 100 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: PURPLE_HEX } },
      children: [
        new TextRun({
          text: `${structured.title} (v${structured.version})`,
          bold: true,
          size: 28,
          color: NAVY_HEX,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 140 },
      children: [new TextRun({ text: structured.disclaimer, italics: true, size: 18, color: 'B91C1C' })],
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: structured.kvRows.map(
        ([k, v]) =>
          new TableRow({
            children: [
              makeDocxCell(k, { bold: true, fill: ROW_ALT_HEX, widthPct: 34 }),
              makeDocxCell(v, { widthPct: 66 }),
            ],
          })
      ),
    }),
  ];

  if (structured.tableHeaders && structured.tableRows && structured.tableRows.length > 0) {
    nodes.push(
      new Paragraph({ spacing: { before: 140, after: 80 }, children: [] }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            tableHeader: true,
            children: structured.tableHeaders.map((h) =>
              makeDocxCell(h, { bold: true, fill: HEADER_BG_HEX, color: 'FFFFFF' })
            ),
          }),
          ...structured.tableRows.map(
            (row, idx) =>
              new TableRow({
                children: row.map((cell) =>
                  makeDocxCell(cell, { fill: idx % 2 === 1 ? ROW_ALT_HEX : undefined })
                ),
              })
          ),
        ],
      })
    );
  }

  return nodes;
}

export function buildGovernanceDocumentDocx(
  engagement: Engagement,
  key: PackageDocumentKey
): Document {
  const structured = buildStructuredPackageDocument(engagement, key);
  return new Document({
    title: `${engagement.engagementCode} - ${structured.title}`,
    creator: 'Pharos Platform',
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `${engagement.engagementCode} | ${structured.title} v${structured.version}`,
                    size: 16,
                    color: TEXT_MUTED_HEX,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: 'Pharos Authorization Governance | Page ', size: 16, color: TEXT_MUTED_HEX }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: TEXT_MUTED_HEX }),
                  new TextRun({ text: ' of ', size: 16, color: TEXT_MUTED_HEX }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: TEXT_MUTED_HEX }),
                ],
              }),
            ],
          }),
        },
        children: buildDocxChildrenForStructured(structured),
      },
    ],
  });
}

export function buildFullGovernancePackageDocx(
  engagement: Engagement,
  manifest?: DocumentPackageManifest | null
): Document {
  const children: Array<Paragraph | Table> = [];
  for (const key of PACKAGE_DOCUMENT_KEYS) {
    children.push(...buildDocxChildrenForStructured(buildStructuredPackageDocument(engagement, key)));
  }

  const verifiedManifest = resolveVerifiedManifestForExport(engagement, manifest);
  if (verifiedManifest && verifiedManifest.entries.length > 0) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 300, after: 120 },
        children: [new TextRun({ text: 'Document Package Manifest & SHA-256 Hashes', bold: true, size: 28, color: NAVY_HEX })],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            tableHeader: true,
            children: ['Document Name', 'Version', 'Generated At', 'SHA-256'].map((h) =>
              makeDocxCell(h, { bold: true, fill: HEADER_BG_HEX, color: 'FFFFFF' })
            ),
          }),
          ...verifiedManifest.entries.map((e) =>
            new TableRow({
              children: [
                makeDocxCell(safeExportText(e.documentName, 200)),
                makeDocxCell(safeExportText(e.version, 40)),
                makeDocxCell(safeExportText(e.generatedAt, 60)),
                makeDocxCell(safeExportText(e.sha256Hash, 128)),
              ],
            })
          ),
        ],
      })
    );
  }

  return new Document({
    title: `${engagement.engagementCode} - Authorization Governance Package`,
    creator: 'Pharos Platform',
    sections: [{ children }],
  });
}

export async function generateGovernanceDocxBuffer(
  engagement: Engagement,
  key: PackageDocumentKey
): Promise<Uint8Array> {
  const doc = buildGovernanceDocumentDocx(engagement, key);
  return new Uint8Array(await Packer.toArrayBuffer(doc));
}

export async function downloadGovernanceDocumentDocx(
  engagement: Engagement,
  key: PackageDocumentKey
): Promise<string> {
  const doc = buildGovernanceDocumentDocx(engagement, key);
  const blob = await Packer.toBlob(doc);
  const filename = sanitizeFilename(`${engagement.engagementCode}-${key}`, 'docx', 'pharos-authorization-doc');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  try {
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
  } finally {
    if (a.parentNode) {
      a.parentNode.removeChild(a);
    }
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return filename;
}

export async function downloadFullGovernancePackageDocx(
  engagement: Engagement,
  manifest?: DocumentPackageManifest | null
): Promise<string> {
  const doc = buildFullGovernancePackageDocx(engagement, manifest);
  const blob = await Packer.toBlob(doc);
  const filename = sanitizeFilename(
    `${engagement.engagementCode}-authorization-governance-package`,
    'docx',
    'pharos-governance-package'
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  try {
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
  } finally {
    if (a.parentNode) {
      a.parentNode.removeChild(a);
    }
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return filename;
}
