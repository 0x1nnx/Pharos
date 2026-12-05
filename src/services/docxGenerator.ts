import { format } from 'date-fns';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableOfContents,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { ReadinessReport, ROEDocumentData, RuleStatus } from '../types/roe';
import { displayOrNotSpecified, sanitizeFilename, sanitizeSingleLine, sanitizeText } from '../utils/sanitization';

const NAVY_HEX = '140B24';
const CYAN_HEX = '9333EA';
const HEADER_BG_HEX = '1E1136';
const ROW_ALT_HEX = 'F8FAFC';
const BORDER_HEX = 'CBD5E1';
const TEXT_DARK_HEX = '1E293B';
const TEXT_MUTED_HEX = '64748B';

function statusStyling(status: RuleStatus): { color: string; fill: string } {
  switch (status) {
    case 'Allowed':
      return { color: '15803D', fill: 'F0FDF4' };
    case 'Prohibited':
      return { color: 'B91C1C', fill: 'FEF2F2' };
    case 'Requires Prior Written Approval':
      return { color: 'B45309', fill: 'FFFBEB' };
  }
}

function makeHeading(num: string, title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 140 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 8, color: CYAN_HEX },
    },
    children: [
      new TextRun({
        text: `${num}. ${title}`,
        bold: true,
        size: 28,
        color: NAVY_HEX,
      }),
    ],
  });
}

function makeSubHeading(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        size: 22,
        color: TEXT_DARK_HEX,
      }),
    ],
  });
}

function makeBodyParagraph(text: string, fallback = 'Not Specified'): Paragraph {
  const clean = sanitizeText(text) || fallback;
  return new Paragraph({
    spacing: { after: 120 },
    children: [
      new TextRun({
        text: clean,
        size: 20,
        color: TEXT_DARK_HEX,
      }),
    ],
  });
}

function makeTableCell(
  text: string,
  opts?: { bold?: boolean; fill?: string; color?: string; widthPct?: number; font?: string }
): TableCell {
  return new TableCell({
    width: opts?.widthPct ? { size: opts.widthPct, type: WidthType.PERCENTAGE } : undefined,
    shading: opts?.fill ? { type: ShadingType.CLEAR, fill: opts.fill, color: 'auto' } : undefined,
    margins: { top: 90, bottom: 90, left: 110, right: 110 },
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
            font: opts?.font,
          }),
        ],
      }),
    ],
  });
}

function makeKeyValueTable(rows: [string, string][]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      ([label, value]) =>
        new TableRow({
          children: [
            makeTableCell(label, { bold: true, fill: ROW_ALT_HEX, widthPct: 32 }),
            makeTableCell(value, { widthPct: 68 }),
          ],
        })
    ),
  });
}

function makeDataTable(
  headers: string[],
  rows: string[][],
  headerBg = HEADER_BG_HEX,
  colWidths?: number[]
): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: headers.map((h, i) =>
          makeTableCell(h, {
            bold: true,
            fill: headerBg,
            color: 'FFFFFF',
            widthPct: colWidths?.[i],
          })
        ),
      }),
      ...rows.map(
        (row, rowIdx) =>
          new TableRow({
            children: row.map((cell, i) =>
              makeTableCell(cell, {
                fill: rowIdx % 2 === 1 ? ROW_ALT_HEX : undefined,
                widthPct: colWidths?.[i],
              })
            ),
          })
      ),
    ],
  });
}

export function buildROEDocx(
  data: ROEDocumentData,
  readiness?: ReadinessReport,
  generatedAt = new Date()
): Document {
  const timestampStr = format(generatedAt, 'yyyy-MM-dd HH:mm:ss zzz');
  const classification = sanitizeSingleLine(data.projectInfo.documentClassification || 'Confidential', 60);
  const version = displayOrNotSpecified(data.projectInfo.documentVersion);
  const projectName = displayOrNotSpecified(data.projectInfo.projectName);
  const clientOrg = displayOrNotSpecified(data.projectInfo.clientOrganization);
  const testingOrg = displayOrNotSpecified(data.projectInfo.testingOrganization);

  const children: Array<Paragraph | Table | TableOfContents> = [];

  // 1. COVER PAGE
  children.push(
    new Paragraph({
      spacing: { before: 400, after: 120 },
      children: [
        new TextRun({
          text: `CLASSIFICATION: ${classification.toUpperCase()}`,
          bold: true,
          size: 20,
          color: CYAN_HEX,
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 120, after: 100 },
      children: [
        new TextRun({
          text: 'RULES OF ENGAGEMENT',
          bold: true,
          size: 48,
          color: NAVY_HEX,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 320 },
      children: [
        new TextRun({
          text: 'Authorized Penetration Testing & Security Assessment Governance Document',
          size: 24,
          color: TEXT_MUTED_HEX,
        }),
      ],
    }),
    makeKeyValueTable([
      ['Project Name', projectName],
      ['Client / Organization', clientOrg],
      ['Testing Organization', testingOrg],
      ['Lead Penetration Tester', displayOrNotSpecified(data.projectInfo.leadTester)],
      ['Client Representative', displayOrNotSpecified(data.projectInfo.clientRepresentative)],
      [
        'Engagement Window',
        `${displayOrNotSpecified(data.projectInfo.projectStartDate)} to ${displayOrNotSpecified(data.projectInfo.projectEndDate)}`,
      ],
      ['Document Version', version],
      ['Document Classification', classification],
      ['Generated Timestamp', timestampStr],
    ]),
    new Paragraph({
      spacing: { before: 320, after: 120 },
      shading: { type: ShadingType.CLEAR, fill: 'FFFBEB', color: 'auto' },
      border: {
        top: { style: BorderStyle.SINGLE, size: 6, color: 'D97706' },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: 'D97706' },
        left: { style: BorderStyle.SINGLE, size: 6, color: 'D97706' },
        right: { style: BorderStyle.SINGLE, size: 6, color: 'D97706' },
      },
      children: [
        new TextRun({
          text: 'AUTHORIZATION & LEGAL NOTICE: ',
          bold: true,
          size: 18,
          color: '92400E',
        }),
        new TextRun({
          text: 'This document establishes operational boundaries for authorized testing. Generating this file does NOT constitute legal authorization or a legally binding agreement. Written approval from an authorized client representative is mandatory before testing begins.',
          size: 18,
          color: '78350F',
        }),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // Table of Contents
  children.push(
    makeHeading('1', 'Table of Contents'),
    new TableOfContents('Table of Contents', {
      hyperlink: true,
      headingStyleRange: '1-2',
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // 2. Document Information
  children.push(
    makeHeading('2', 'Document Information'),
    makeKeyValueTable([
      ['Document Title', `Rules of Engagement — ${projectName}`],
      ['Project Description', displayOrNotSpecified(data.projectInfo.projectDescription)],
      ['Document Version', version],
      ['Document Classification', classification],
      ['Generation Timestamp', timestampStr],
      ['Generation Mode', 'Client-side in-memory processing only (zero external transmission)'],
    ])
  );

  // 3. Executive Summary
  children.push(
    makeHeading('3', 'Executive Summary'),
    makeBodyParagraph(data.projectInfo.executiveSummary || data.projectInfo.projectDescription)
  );

  // 4. Project Objectives
  children.push(
    makeHeading('4', 'Project Objectives'),
    makeBodyParagraph(data.methodology.projectObjectives)
  );

  // 5. Scope of Engagement
  children.push(makeHeading('5', 'Scope of Engagement'));
  if (data.scope.inScope.length === 0) {
    children.push(
      makeBodyParagraph(
        'No in-scope assets have been specified. Testing must NOT commence without an explicitly approved target scope.'
      )
    );
  } else {
    children.push(
      makeDataTable(
        ['Asset Type', 'Asset Identifier', 'Authorization Status', 'Description', 'Notes'],
        data.scope.inScope.map((entry) => [
          displayOrNotSpecified(entry.assetType),
          displayOrNotSpecified(entry.assetIdentifier),
          displayOrNotSpecified(entry.authorizationStatus),
          displayOrNotSpecified(entry.description),
          displayOrNotSpecified(entry.notes),
        ]),
        HEADER_BG_HEX,
        [18, 24, 18, 22, 18]
      )
    );
  }

  // 6. Out of Scope Assets
  children.push(makeHeading('6', 'Out of Scope Assets'));
  if (data.scope.outOfScope.length === 0) {
    children.push(
      makeBodyParagraph(
        'No explicit out-of-scope exclusions specified. Any asset not explicitly listed in Section 5 remains strictly out of scope.'
      )
    );
  } else {
    children.push(
      makeDataTable(
        ['Asset Type', 'Excluded Identifier', 'Exclusion Reason', 'Notes'],
        data.scope.outOfScope.map((entry) => [
          displayOrNotSpecified(entry.assetType),
          displayOrNotSpecified(entry.assetIdentifier),
          displayOrNotSpecified(entry.reason),
          displayOrNotSpecified(entry.notes),
        ]),
        '7F1D1D',
        [20, 28, 30, 22]
      )
    );
  }

  // 7. Testing Methodology
  children.push(
    makeHeading('7', 'Testing Methodology'),
    makeSubHeading('Selected Assessment Methodologies')
  );
  if (data.methodology.selectedMethodologies.length === 0) {
    children.push(makeBodyParagraph('Not Specified'));
  } else {
    for (const m of data.methodology.selectedMethodologies) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 60 },
          children: [new TextRun({ text: sanitizeSingleLine(m, 120), size: 20, color: TEXT_DARK_HEX })],
        })
      );
    }
  }
  children.push(
    makeSubHeading('Custom Methodology Details'),
    makeBodyParagraph(data.methodology.customMethodologyDetails)
  );

  // 8. Rules and Restrictions
  children.push(
    makeHeading('8', 'Rules and Restrictions'),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            makeTableCell('Testing Activity', { bold: true, fill: HEADER_BG_HEX, color: 'FFFFFF', widthPct: 22 }),
            makeTableCell('Authorization Status', { bold: true, fill: HEADER_BG_HEX, color: 'FFFFFF', widthPct: 22 }),
            makeTableCell('Description', { bold: true, fill: HEADER_BG_HEX, color: 'FFFFFF', widthPct: 28 }),
            makeTableCell('Restrictions & Safeguards', { bold: true, fill: HEADER_BG_HEX, color: 'FFFFFF', widthPct: 28 }),
          ],
        }),
        ...data.rules.activities.map((rule) => {
          const style = statusStyling(rule.status);
          return new TableRow({
            children: [
              makeTableCell(rule.activity, { bold: true, widthPct: 22 }),
              makeTableCell(rule.status, { bold: true, fill: style.fill, color: style.color, widthPct: 22 }),
              makeTableCell(displayOrNotSpecified(rule.description), { widthPct: 28 }),
              makeTableCell(displayOrNotSpecified(rule.restrictions), { widthPct: 28 }),
            ],
          });
        }),
      ],
    }),
    makeSubHeading('General Operational Restrictions'),
    makeBodyParagraph(data.rules.generalRestrictions)
  );

  // 9. Testing Schedule
  children.push(
    makeHeading('9', 'Testing Schedule'),
    makeKeyValueTable([
      ['Schedule Start Date', displayOrNotSpecified(data.schedule.startDate)],
      ['Schedule End Date', displayOrNotSpecified(data.schedule.endDate)],
      ['Time Zone', displayOrNotSpecified(data.schedule.timeZone)],
      [
        'Permitted Testing Days',
        data.schedule.permittedDays.length > 0 ? data.schedule.permittedDays.join(', ') : 'Not Specified',
      ],
      ['Permitted Testing Hours', displayOrNotSpecified(data.schedule.permittedHours)],
      ['Maintenance Windows', displayOrNotSpecified(data.schedule.maintenanceWindows)],
      ['Scheduled Interruptions', displayOrNotSpecified(data.schedule.scheduledInterruptions)],
    ])
  );
  if (data.schedule.testingWindows.length > 0) {
    children.push(
      makeSubHeading('Configured Testing Windows'),
      makeDataTable(
        ['Window Label', 'Days', 'Time Range', 'Notes'],
        data.schedule.testingWindows.map((w) => [
          displayOrNotSpecified(w.label),
          w.days.join(', ') || 'Not Specified',
          `${w.startTime} - ${w.endTime}`,
          displayOrNotSpecified(w.notes),
        ])
      )
    );
  }
  if (data.schedule.blackoutPeriods.length > 0) {
    children.push(
      makeSubHeading('Blackout Periods (No Testing Permitted)'),
      makeDataTable(
        ['Blackout Period', 'Start Date', 'End Date', 'Reason'],
        data.schedule.blackoutPeriods.map((b) => [
          displayOrNotSpecified(b.title),
          displayOrNotSpecified(b.startDate),
          displayOrNotSpecified(b.endDate),
          displayOrNotSpecified(b.reason),
        ]),
        '7F1D1D'
      )
    );
  }

  // 10. Emergency Procedures
  children.push(
    makeHeading('10', 'Emergency Procedures'),
    makeKeyValueTable([
      ['Primary Emergency Contact', displayOrNotSpecified(data.emergency.emergencyContactName)],
      ['Emergency Email', displayOrNotSpecified(data.emergency.emergencyContactEmail)],
      ['Emergency Phone', displayOrNotSpecified(data.emergency.emergencyContactPhone)],
      ['Secondary Contact', displayOrNotSpecified(data.emergency.secondaryEmergencyContact)],
      ['Incident Escalation Procedure', displayOrNotSpecified(data.emergency.incidentEscalationProcedure)],
      ['Emergency Stop Conditions', displayOrNotSpecified(data.emergency.emergencyStopConditions)],
      ['Test Termination Procedure', displayOrNotSpecified(data.emergency.testTerminationProcedure)],
      ['Communication Requirements', displayOrNotSpecified(data.emergency.communicationRequirements)],
      ['Reporting Process', displayOrNotSpecified(data.emergency.reportingProcess)],
    ])
  );

  // 11. Communication Plan
  children.push(
    makeHeading('11', 'Communication Plan'),
    makeKeyValueTable([
      ['Primary Channel', displayOrNotSpecified(data.communication.primaryChannel)],
      ['Secondary Channel', displayOrNotSpecified(data.communication.secondaryChannel)],
      ['Reporting Frequency', displayOrNotSpecified(data.communication.reportingFrequency)],
      ['Incident Reporting Requirements', displayOrNotSpecified(data.communication.incidentReportingRequirements)],
      ['Severity Escalation Requirements', displayOrNotSpecified(data.communication.severityEscalationRequirements)],
    ])
  );
  if (data.communication.representatives.length > 0) {
    children.push(
      makeSubHeading('Authorized Representatives'),
      makeDataTable(
        ['Name', 'Role', 'Organization', 'Email', 'Phone'],
        data.communication.representatives.map((r) => [
          displayOrNotSpecified(r.name),
          displayOrNotSpecified(r.role),
          displayOrNotSpecified(r.organization),
          displayOrNotSpecified(r.email),
          displayOrNotSpecified(r.phone),
        ])
      )
    );
  }

  // 12. Data Handling Requirements
  children.push(
    makeHeading('12', 'Data Handling Requirements'),
    makeKeyValueTable([
      ['Data Minimization Enforced', data.dataHandling.dataMinimizationEnabled ? 'Yes (Enabled)' : 'No (Disabled)'],
      ['Sensitive Data Handling Rules', displayOrNotSpecified(data.dataHandling.sensitiveDataHandlingRules)],
      ['Data Retention Period', displayOrNotSpecified(data.dataHandling.dataRetentionPeriod)],
      ['Evidence Storage Requirements', displayOrNotSpecified(data.dataHandling.evidenceStorageRequirements)],
      ['Encryption Requirements', displayOrNotSpecified(data.dataHandling.encryptionRequirements)],
      ['Data Destruction Procedure', displayOrNotSpecified(data.dataHandling.dataDestructionProcedure)],
      ['Confidentiality Requirements', displayOrNotSpecified(data.dataHandling.confidentialityRequirements)],
      ['Copying / Transfer Restrictions', displayOrNotSpecified(data.dataHandling.transferRestrictions)],
    ])
  );

  // 13. Authorization and Approval
  children.push(
    makeHeading('13', 'Authorization and Approval'),
    makeSubHeading('Client Authorization Statement'),
    makeBodyParagraph(data.authorization.clientAuthorizationStatement),
    makeKeyValueTable([
      [
        'Authorized Testing Organization',
        displayOrNotSpecified(data.authorization.authorizedTestingOrganization || data.projectInfo.testingOrganization),
      ],
      ['Authorized Personnel', displayOrNotSpecified(data.authorization.authorizedPersonnel)],
      ['Authorized Assets Summary', displayOrNotSpecified(data.authorization.authorizedAssetsSummary)],
      ['Approval Date', displayOrNotSpecified(data.authorization.approvalDate)],
      [
        'Preparer Authority Confirmed',
        data.authorization.hasPreparationAuthority ? 'Confirmed by Preparer' : 'Not Confirmed',
      ],
    ]),
    new Paragraph({ spacing: { before: 180 }, children: [] }),
    makeDataTable(
      ['Client Representative Sign-Off', 'Lead Penetration Tester Sign-Off'],
      [
        [
          `Name: ${displayOrNotSpecified(data.authorization.clientRepresentativeName || data.projectInfo.clientRepresentative)}\nTitle: ${displayOrNotSpecified(data.authorization.clientRepresentativeTitle)}\n\n_______________________________\n${displayOrNotSpecified(data.authorization.clientSignaturePlaceholder)}\nDate: ___________________`,
          `Name: ${displayOrNotSpecified(data.authorization.penetrationTesterName || data.projectInfo.leadTester)}\nTitle: ${displayOrNotSpecified(data.authorization.penetrationTesterTitle)}\n\n_______________________________\n${displayOrNotSpecified(data.authorization.penetrationTesterSignaturePlaceholder)}\nDate: ___________________`,
        ],
      ],
      HEADER_BG_HEX,
      [50, 50]
    )
  );

  // 14. Appendices
  children.push(
    makeHeading('14', 'Appendices'),
    makeSubHeading('Appendix A: Mandatory Authorization & Safety Guardrails'),
    makeBodyParagraph('1. Testing must only target explicitly authorized assets documented in Section 5.'),
    makeBodyParagraph('2. Out-of-scope systems documented in Section 6 must never be probed, scanned, or exploited.'),
    makeBodyParagraph('3. High-impact testing activities require explicit written authorization and documented safeguards.'),
    makeBodyParagraph('4. All testing must cease immediately upon any emergency stop condition or client stop directive.'),
    makeBodyParagraph('5. This generated document is an operational template and does not itself constitute legal authorization.')
  );

  if (readiness && (readiness.errors.length > 0 || readiness.warnings.length > 0)) {
    children.push(
      makeSubHeading('Appendix B: Document Readiness Findings at Generation Time'),
      makeDataTable(
        ['Severity', 'Finding', 'Details'],
        [...readiness.errors, ...readiness.warnings].map((f) => [
          f.severity.toUpperCase(),
          f.title,
          f.message,
        ]),
        TEXT_DARK_HEX,
        [15, 30, 55]
      )
    );
  }

  return new Document({
    title: `Rules of Engagement - ${projectName}`,
    description: `Security assessment Rules of Engagement for ${clientOrg}`,
    creator: 'Pharos',
    sections: [
      {
        properties: {
          titlePage: true,
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `${sanitizeSingleLine(projectName, 60)}  |  ${classification}`,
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
                  new TextRun({
                    text: `Classification: ${classification}  |  Version ${version}  |  Page `,
                    size: 16,
                    color: TEXT_MUTED_HEX,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: TEXT_MUTED_HEX,
                  }),
                  new TextRun({
                    text: ' of ',
                    size: 16,
                    color: TEXT_MUTED_HEX,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: TEXT_MUTED_HEX,
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });
}

export async function generateROEDocxBuffer(
  data: ROEDocumentData,
  readiness?: ReadinessReport
): Promise<Uint8Array> {
  const doc = buildROEDocx(data, readiness);
  return new Uint8Array(await Packer.toArrayBuffer(doc));
}

export async function downloadROEDocx(
  data: ROEDocumentData,
  readiness?: ReadinessReport
): Promise<string> {
  const doc = buildROEDocx(data, readiness);
  const blob = await Packer.toBlob(doc);
  const baseName = data.projectInfo.projectName
    ? `${data.projectInfo.projectName}-roe-v${data.projectInfo.documentVersion || '1.0'}`
    : 'rules-of-engagement';
  const filename = sanitizeFilename(baseName, 'docx', 'rules-of-engagement');

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  try {
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
  } finally {
    if (anchor.parentNode) {
      anchor.parentNode.removeChild(anchor);
    }
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return filename;
}
