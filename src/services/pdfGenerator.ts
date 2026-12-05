import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ReadinessReport, ROEDocumentData, RuleStatus } from '../types/roe';
import { displayOrNotSpecified, sanitizeFilename, sanitizeSingleLine, sanitizeText } from '../utils/sanitization';

type DocWithTable = jsPDF & { lastAutoTable?: { finalY: number } };

const MARGIN_LEFT = 18;
const MARGIN_RIGHT = 18;
const TOP_Y = 24;
const BOTTOM_MARGIN = 22;

const NAVY: [number, number, number] = [20, 11, 36];
const SLATE_DARK: [number, number, number] = [30, 41, 59];
const SLATE_MUTED: [number, number, number] = [100, 116, 139];
const CYAN_ACCENT: [number, number, number] = [147, 51, 234];
const BORDER_LIGHT: [number, number, number] = [203, 213, 225];

function statusColor(status: RuleStatus): [number, number, number] {
  switch (status) {
    case 'Allowed':
      return [22, 163, 74];
    case 'Prohibited':
      return [220, 38, 38];
    case 'Requires Prior Written Approval':
      return [217, 119, 6];
  }
}

export function buildROEPdf(
  data: ROEDocumentData,
  readiness?: ReadinessReport,
  generatedAt = new Date()
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }) as DocWithTable;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN_LEFT - MARGIN_RIGHT;
  const maxY = pageHeight - BOTTOM_MARGIN;

  const timestampStr = format(generatedAt, 'yyyy-MM-dd HH:mm:ss zzz');
  const classification = sanitizeSingleLine(data.projectInfo.documentClassification || 'Confidential', 60);
  const version = displayOrNotSpecified(data.projectInfo.documentVersion);
  const projectName = displayOrNotSpecified(data.projectInfo.projectName);
  const clientOrg = displayOrNotSpecified(data.projectInfo.clientOrganization);
  const testingOrg = displayOrNotSpecified(data.projectInfo.testingOrganization);

  // =========================================================================
  // 1. COVER PAGE (Page 1)
  // =========================================================================
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 88, 'F');

  doc.setFillColor(...CYAN_ACCENT);
  doc.rect(0, 88, pageWidth, 2, 'F');

  doc.setTextColor(216, 180, 254);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`CLASSIFICATION: ${classification.toUpperCase()}`, MARGIN_LEFT, 24);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(26);
  doc.text('RULES OF ENGAGEMENT', MARGIN_LEFT, 44);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(203, 213, 225);
  doc.text('Authorized Penetration Testing & Security Assessment Governance Document', MARGIN_LEFT, 55);

  const coverTitleLines = doc.splitTextToSize(`Engagement: ${projectName}`, contentWidth);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(241, 245, 249);
  doc.text(coverTitleLines.slice(0, 2), MARGIN_LEFT, 72);

  let y = 108;
  const coverMeta: [string, string][] = [
    ['Project Name', projectName],
    ['Client / Organization', clientOrg],
    ['Testing Organization', testingOrg],
    ['Lead Penetration Tester', displayOrNotSpecified(data.projectInfo.leadTester)],
    ['Client Representative', displayOrNotSpecified(data.projectInfo.clientRepresentative)],
    ['Engagement Window', `${displayOrNotSpecified(data.projectInfo.projectStartDate)} to ${displayOrNotSpecified(data.projectInfo.projectEndDate)}`],
    ['Document Version', version],
    ['Document Classification', classification],
    ['Generated Timestamp', timestampStr],
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT },
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 10,
      cellPadding: { top: 3.5, right: 4, bottom: 3.5, left: 4 },
      textColor: SLATE_DARK,
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 58, textColor: SLATE_MUTED },
      1: { cellWidth: contentWidth - 58 },
    },
    body: coverMeta,
    didDrawCell: (hookData) => {
      if (hookData.section === 'body') {
        doc.setDrawColor(...BORDER_LIGHT);
        doc.setLineWidth(0.2);
        doc.line(
          hookData.cell.x,
          hookData.cell.y + hookData.cell.height,
          hookData.cell.x + hookData.cell.width,
          hookData.cell.y + hookData.cell.height
        );
      }
    },
  });

  // Cover disclaimer box
  const disclaimerY = Math.max((doc.lastAutoTable?.finalY ?? 190) + 14, 224);
  doc.setDrawColor(217, 119, 6);
  doc.setFillColor(255, 251, 235);
  doc.roundedRect(MARGIN_LEFT, disclaimerY, contentWidth, 34, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(146, 64, 14);
  doc.text('AUTHORIZATION & LEGAL NOTICE', MARGIN_LEFT + 5, disclaimerY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 53, 15);
  const coverDisclaimer = doc.splitTextToSize(
    'This document defines operational rules, authorized targets, and boundaries for security testing. Generating this file does NOT constitute legal authorization or a legally binding contract. Written approval by an authorized client representative is mandatory before any testing begins.',
    contentWidth - 10
  );
  doc.text(coverDisclaimer, MARGIN_LEFT + 5, disclaimerY + 14);

  // =========================================================================
  // Reserve Page 2 for Table of Contents
  // =========================================================================
  doc.addPage();
  const tocPageNumber = doc.getNumberOfPages();
  const tocEntries: Array<{ num: string; title: string; page: number }> = [
    { num: '1', title: 'Cover Page', page: 1 },
    { num: '2', title: 'Table of Contents & Document Information', page: 2 },
  ];

  // Start content sections on Page 3
  doc.addPage();
  y = TOP_Y;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > maxY) {
      doc.addPage();
      y = TOP_Y;
    }
  };

  const addSectionHeading = (num: string, title: string) => {
    ensureSpace(22);
    const currentPage = doc.getNumberOfPages();
    tocEntries.push({ num, title, page: currentPage });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(...NAVY);
    doc.text(`${num}. ${title}`, MARGIN_LEFT, y);
    y += 2.5;
    doc.setDrawColor(...CYAN_ACCENT);
    doc.setLineWidth(0.5);
    doc.line(MARGIN_LEFT, y, MARGIN_LEFT + contentWidth, y);
    y += 7;
  };

  const addSubHeading = (label: string) => {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...SLATE_DARK);
    doc.text(label, MARGIN_LEFT, y);
    y += 5.5;
  };

  const addParagraph = (text: string, fallback = 'Not Specified') => {
    const clean = sanitizeText(text);
    const content = clean || fallback;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...SLATE_DARK);
    const lines = doc.splitTextToSize(content, contentWidth) as string[];

    for (const line of lines) {
      ensureSpace(5.5);
      doc.text(line, MARGIN_LEFT, y);
      y += 4.8;
    }
    y += 3;
  };

  const addKeyValueTable = (rows: [string, string][]) => {
    ensureSpace(20);
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 3,
        textColor: SLATE_DARK,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.2,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 56, fillColor: [248, 250, 252], textColor: SLATE_DARK },
        1: { cellWidth: contentWidth - 56 },
      },
      body: rows,
    });
    y = (doc.lastAutoTable?.finalY ?? y) + 7;
  };

  // =========================================================================
  // 2. DOCUMENT INFORMATION (on Page 3 top, also indexed in TOC)
  // =========================================================================
  addSectionHeading('2', 'Document Information');
  addKeyValueTable([
    ['Document Title', `Rules of Engagement — ${projectName}`],
    ['Project Description', displayOrNotSpecified(data.projectInfo.projectDescription)],
    ['Version', version],
    ['Classification', classification],
    ['Generated At', timestampStr],
    ['Storage Mode', 'Client-side in-memory generation only (no external transmission)'],
  ]);

  // =========================================================================
  // 3. EXECUTIVE SUMMARY
  // =========================================================================
  addSectionHeading('3', 'Executive Summary');
  addParagraph(
    data.projectInfo.executiveSummary ||
      data.projectInfo.projectDescription,
    'Not Specified'
  );

  // =========================================================================
  // 4. PROJECT OBJECTIVES
  // =========================================================================
  addSectionHeading('4', 'Project Objectives');
  addParagraph(data.methodology.projectObjectives, 'Not Specified');

  // =========================================================================
  // 5. SCOPE OF ENGAGEMENT
  // =========================================================================
  addSectionHeading('5', 'Scope of Engagement');
  if (data.scope.inScope.length === 0) {
    addParagraph('No in-scope assets have been specified. Testing must NOT commence without an explicitly approved target scope.');
  } else {
    ensureSpace(24);
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      headStyles: {
        fillColor: NAVY,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: 2.8,
        textColor: SLATE_DARK,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.2,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 42, font: 'courier', fontSize: 8 },
        2: { cellWidth: 32, fontStyle: 'bold' },
        3: { cellWidth: 38 },
        4: { cellWidth: 34 },
      },
      head: [['Asset Type', 'Identifier', 'Auth Status', 'Description', 'Notes']],
      body: data.scope.inScope.map((entry) => [
        displayOrNotSpecified(entry.assetType),
        displayOrNotSpecified(entry.assetIdentifier),
        displayOrNotSpecified(entry.authorizationStatus),
        displayOrNotSpecified(entry.description),
        displayOrNotSpecified(entry.notes),
      ]),
      didParseCell: (hookData) => {
        if (hookData.section === 'body' && hookData.column.index === 2) {
          const val = String(hookData.cell.raw ?? '');
          if (val === 'Authorized') {
            hookData.cell.styles.textColor = [22, 163, 74];
          } else if (val === 'Pending Written Approval') {
            hookData.cell.styles.textColor = [217, 119, 6];
          } else {
            hookData.cell.styles.textColor = [14, 116, 144];
          }
        }
      },
    });
    y = (doc.lastAutoTable?.finalY ?? y) + 7;
  }

  // =========================================================================
  // 6. OUT OF SCOPE ASSETS
  // =========================================================================
  addSectionHeading('6', 'Out of Scope Assets');
  if (data.scope.outOfScope.length === 0) {
    addParagraph('No explicit out-of-scope exclusions specified. Any asset not explicitly listed in Section 5 remains strictly out of scope.');
  } else {
    ensureSpace(24);
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      headStyles: {
        fillColor: [127, 29, 29],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: 2.8,
        textColor: SLATE_DARK,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.2,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 46, font: 'courier', fontSize: 8 },
        2: { cellWidth: 52 },
        3: { cellWidth: 46 },
      },
      head: [['Asset Type', 'Excluded Identifier', 'Exclusion Reason', 'Notes']],
      body: data.scope.outOfScope.map((entry) => [
        displayOrNotSpecified(entry.assetType),
        displayOrNotSpecified(entry.assetIdentifier),
        displayOrNotSpecified(entry.reason),
        displayOrNotSpecified(entry.notes),
      ]),
    });
    y = (doc.lastAutoTable?.finalY ?? y) + 7;
  }

  // =========================================================================
  // 7. TESTING METHODOLOGY
  // =========================================================================
  addSectionHeading('7', 'Testing Methodology');
  addSubHeading('Selected Assessment Methodologies');
  if (data.methodology.selectedMethodologies.length === 0) {
    addParagraph('Not Specified');
  } else {
    for (const m of data.methodology.selectedMethodologies) {
      ensureSpace(6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...SLATE_DARK);
      doc.text(`•  ${sanitizeSingleLine(m, 120)}`, MARGIN_LEFT + 3, y);
      y += 5;
    }
    y += 3;
  }
  addSubHeading('Custom Methodology Details');
  addParagraph(data.methodology.customMethodologyDetails, 'Not Specified');

  // =========================================================================
  // 8. RULES AND RESTRICTIONS
  // =========================================================================
  addSectionHeading('8', 'Rules and Restrictions');
  ensureSpace(28);
  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
    theme: 'grid',
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    styles: {
      font: 'helvetica',
      fontSize: 8.3,
      cellPadding: 2.8,
      textColor: SLATE_DARK,
      lineColor: BORDER_LIGHT,
      lineWidth: 0.2,
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { cellWidth: 36, fontStyle: 'bold' },
      1: { cellWidth: 36, fontStyle: 'bold' },
      2: { cellWidth: 50 },
      3: { cellWidth: 52 },
    },
    head: [['Testing Activity', 'Authorization Status', 'Description', 'Restrictions & Safeguards']],
    body: data.rules.activities.map((rule) => [
      rule.activity,
      rule.status,
      displayOrNotSpecified(rule.description),
      displayOrNotSpecified(rule.restrictions),
    ]),
    didParseCell: (hookData) => {
      if (hookData.section === 'body' && hookData.column.index === 1) {
        const status = hookData.cell.raw as RuleStatus;
        hookData.cell.styles.textColor = statusColor(status);
        if (status === 'Allowed') {
          hookData.cell.styles.fillColor = [240, 253, 244];
        } else if (status === 'Prohibited') {
          hookData.cell.styles.fillColor = [254, 242, 242];
        } else {
          hookData.cell.styles.fillColor = [255, 251, 235];
        }
      }
    },
  });
  y = (doc.lastAutoTable?.finalY ?? y) + 6;

  addSubHeading('General Operational Restrictions');
  addParagraph(data.rules.generalRestrictions, 'Not Specified');

  // =========================================================================
  // 9. TESTING SCHEDULE
  // =========================================================================
  addSectionHeading('9', 'Testing Schedule');
  addKeyValueTable([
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
  ]);

  if (data.schedule.testingWindows.length > 0) {
    addSubHeading('Configured Testing Windows');
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.5 },
      styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2.5, overflow: 'linebreak' },
      head: [['Window Label', 'Days', 'Time Range', 'Notes']],
      body: data.schedule.testingWindows.map((w) => [
        displayOrNotSpecified(w.label),
        w.days.join(', ') || 'Not Specified',
        `${w.startTime} - ${w.endTime}`,
        displayOrNotSpecified(w.notes),
      ]),
    });
    y = (doc.lastAutoTable?.finalY ?? y) + 6;
  }

  if (data.schedule.blackoutPeriods.length > 0) {
    addSubHeading('Blackout Periods (No Testing Permitted)');
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      headStyles: { fillColor: [127, 29, 29], textColor: [255, 255, 255], fontSize: 8.5 },
      styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2.5, overflow: 'linebreak' },
      head: [['Blackout Period', 'Start Date', 'End Date', 'Reason']],
      body: data.schedule.blackoutPeriods.map((b) => [
        displayOrNotSpecified(b.title),
        displayOrNotSpecified(b.startDate),
        displayOrNotSpecified(b.endDate),
        displayOrNotSpecified(b.reason),
      ]),
    });
    y = (doc.lastAutoTable?.finalY ?? y) + 7;
  }

  // =========================================================================
  // 10. EMERGENCY PROCEDURES
  // =========================================================================
  addSectionHeading('10', 'Emergency Procedures');
  addKeyValueTable([
    ['Primary Emergency Contact', displayOrNotSpecified(data.emergency.emergencyContactName)],
    ['Emergency Email', displayOrNotSpecified(data.emergency.emergencyContactEmail)],
    ['Emergency Phone', displayOrNotSpecified(data.emergency.emergencyContactPhone)],
    ['Secondary Contact', displayOrNotSpecified(data.emergency.secondaryEmergencyContact)],
    ['Incident Escalation Procedure', displayOrNotSpecified(data.emergency.incidentEscalationProcedure)],
    ['Emergency Stop Conditions', displayOrNotSpecified(data.emergency.emergencyStopConditions)],
    ['Test Termination Procedure', displayOrNotSpecified(data.emergency.testTerminationProcedure)],
    ['Communication Requirements', displayOrNotSpecified(data.emergency.communicationRequirements)],
    ['Reporting Process', displayOrNotSpecified(data.emergency.reportingProcess)],
  ]);

  // =========================================================================
  // 11. COMMUNICATION PLAN
  // =========================================================================
  addSectionHeading('11', 'Communication Plan');
  addKeyValueTable([
    ['Primary Channel', displayOrNotSpecified(data.communication.primaryChannel)],
    ['Secondary Channel', displayOrNotSpecified(data.communication.secondaryChannel)],
    ['Reporting Frequency', displayOrNotSpecified(data.communication.reportingFrequency)],
    ['Incident Reporting Requirements', displayOrNotSpecified(data.communication.incidentReportingRequirements)],
    ['Severity Escalation Requirements', displayOrNotSpecified(data.communication.severityEscalationRequirements)],
  ]);

  if (data.communication.representatives.length > 0) {
    addSubHeading('Authorized Representatives');
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.5 },
      styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2.5, overflow: 'linebreak' },
      head: [['Name', 'Role', 'Organization', 'Email', 'Phone']],
      body: data.communication.representatives.map((rep) => [
        displayOrNotSpecified(rep.name),
        displayOrNotSpecified(rep.role),
        displayOrNotSpecified(rep.organization),
        displayOrNotSpecified(rep.email),
        displayOrNotSpecified(rep.phone),
      ]),
    });
    y = (doc.lastAutoTable?.finalY ?? y) + 7;
  }

  // =========================================================================
  // 12. DATA HANDLING REQUIREMENTS
  // =========================================================================
  addSectionHeading('12', 'Data Handling Requirements');
  addKeyValueTable([
    ['Data Minimization Enforced', data.dataHandling.dataMinimizationEnabled ? 'Yes (Enabled)' : 'No (Disabled)'],
    ['Sensitive Data Handling Rules', displayOrNotSpecified(data.dataHandling.sensitiveDataHandlingRules)],
    ['Data Retention Period', displayOrNotSpecified(data.dataHandling.dataRetentionPeriod)],
    ['Evidence Storage Requirements', displayOrNotSpecified(data.dataHandling.evidenceStorageRequirements)],
    ['Encryption Requirements', displayOrNotSpecified(data.dataHandling.encryptionRequirements)],
    ['Data Destruction Procedure', displayOrNotSpecified(data.dataHandling.dataDestructionProcedure)],
    ['Confidentiality Requirements', displayOrNotSpecified(data.dataHandling.confidentialityRequirements)],
    ['Copying / Transfer Restrictions', displayOrNotSpecified(data.dataHandling.transferRestrictions)],
  ]);

  // =========================================================================
  // 13. AUTHORIZATION AND APPROVAL
  // =========================================================================
  addSectionHeading('13', 'Authorization and Approval');
  addSubHeading('Client Authorization Statement');
  addParagraph(data.authorization.clientAuthorizationStatement, 'Not Specified');

  addKeyValueTable([
    ['Authorized Testing Organization', displayOrNotSpecified(data.authorization.authorizedTestingOrganization || data.projectInfo.testingOrganization)],
    ['Authorized Personnel', displayOrNotSpecified(data.authorization.authorizedPersonnel)],
    ['Authorized Assets Summary', displayOrNotSpecified(data.authorization.authorizedAssetsSummary)],
    ['Approval Date', displayOrNotSpecified(data.authorization.approvalDate)],
    ['Preparer Authority Confirmed', data.authorization.hasPreparationAuthority ? 'Confirmed by Preparer' : 'Not Confirmed'],
  ]);

  ensureSpace(46);
  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
    theme: 'grid',
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 4, minCellHeight: 28, overflow: 'linebreak' },
    head: [['Client Representative Sign-Off', 'Lead Penetration Tester Sign-Off']],
    body: [
      [
        `Name: ${displayOrNotSpecified(data.authorization.clientRepresentativeName || data.projectInfo.clientRepresentative)}\nTitle: ${displayOrNotSpecified(data.authorization.clientRepresentativeTitle)}\n\n_______________________________\n${displayOrNotSpecified(data.authorization.clientSignaturePlaceholder)}\nDate: ___________________`,
        `Name: ${displayOrNotSpecified(data.authorization.penetrationTesterName || data.projectInfo.leadTester)}\nTitle: ${displayOrNotSpecified(data.authorization.penetrationTesterTitle)}\n\n_______________________________\n${displayOrNotSpecified(data.authorization.penetrationTesterSignaturePlaceholder)}\nDate: ___________________`,
      ],
    ],
  });
  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  // =========================================================================
  // 14. APPENDICES
  // =========================================================================
  addSectionHeading('14', 'Appendices');
  addSubHeading('Appendix A: Mandatory Authorization & Safety Guardrails');
  const guardrails = [
    '1. Testing must only target explicitly authorized assets documented in Section 5.',
    '2. Out-of-scope systems documented in Section 6 must never be probed, scanned, or exploited.',
    '3. High-impact testing activities require explicit written authorization and documented safeguards.',
    '4. All testing must cease immediately upon any emergency stop condition or client stop directive.',
    '5. This generated document is an operational template and does not itself constitute legal authorization.',
  ];
  for (const item of guardrails) {
    addParagraph(item);
  }

  if (readiness && (readiness.errors.length > 0 || readiness.warnings.length > 0)) {
    addSubHeading('Appendix B: Document Readiness Findings at Generation Time');
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT, top: TOP_Y, bottom: BOTTOM_MARGIN },
      theme: 'grid',
      headStyles: { fillColor: SLATE_DARK, textColor: [255, 255, 255], fontSize: 8.5 },
      styles: { font: 'helvetica', fontSize: 8.2, cellPadding: 2.5, overflow: 'linebreak' },
      head: [['Severity', 'Finding', 'Details']],
      body: [...readiness.errors, ...readiness.warnings].map((f) => [
        f.severity.toUpperCase(),
        f.title,
        f.message,
      ]),
    });
  }

  // =========================================================================
  // Populate Table of Contents on Page 2
  // =========================================================================
  doc.setPage(tocPageNumber);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...NAVY);
  doc.text('Table of Contents', MARGIN_LEFT, TOP_Y + 4);
  doc.setDrawColor(...CYAN_ACCENT);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_LEFT, TOP_Y + 7, MARGIN_LEFT + contentWidth, TOP_Y + 7);

  autoTable(doc, {
    startY: TOP_Y + 14,
    margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT },
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 10,
      cellPadding: { top: 2.8, bottom: 2.8, left: 2, right: 2 },
      textColor: SLATE_DARK,
    },
    columnStyles: {
      0: { cellWidth: 16, fontStyle: 'bold', textColor: CYAN_ACCENT },
      1: { cellWidth: contentWidth - 36 },
      2: { cellWidth: 20, halign: 'right', fontStyle: 'bold', textColor: SLATE_MUTED },
    },
    body: tocEntries.map((entry) => [entry.num, entry.title, `p. ${entry.page}`]),
  });

  // =========================================================================
  // Add Headers & Footers across Pages 2..N
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let page = 2; page <= totalPages; page++) {
    doc.setPage(page);

    // Header
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(sanitizeSingleLine(`Rules of Engagement — ${projectName}`, 90), MARGIN_LEFT, 13);
    doc.text(classification, pageWidth - MARGIN_RIGHT, 13, { align: 'right' });
    doc.setDrawColor(...BORDER_LIGHT);
    doc.setLineWidth(0.2);
    doc.line(MARGIN_LEFT, 15.5, pageWidth - MARGIN_RIGHT, 15.5);

    // Footer
    doc.line(MARGIN_LEFT, pageHeight - 15, pageWidth - MARGIN_RIGHT, pageHeight - 15);
    doc.setFontSize(8);
    doc.setTextColor(...SLATE_MUTED);
    doc.text(`Classification: ${classification}  |  Version ${version}`, MARGIN_LEFT, pageHeight - 10);
    doc.text(`Page ${page} of ${totalPages}`, pageWidth - MARGIN_RIGHT, pageHeight - 10, { align: 'right' });
  }

  return doc;
}

export function downloadROEPdf(data: ROEDocumentData, readiness?: ReadinessReport): string {
  const doc = buildROEPdf(data, readiness);
  const baseName = data.projectInfo.projectName
    ? `${data.projectInfo.projectName}-roe-v${data.projectInfo.documentVersion || '1.0'}`
    : 'rules-of-engagement';
  const filename = sanitizeFilename(baseName, 'pdf', 'rules-of-engagement');
  doc.save(filename);
  return filename;
}
