import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileSignature,
  FileText,
  FolderArchive,
  ShieldAlert,
} from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { getEngagementGovernance } from '../data/defaultGovernance';
import { getTranslations } from '../data/i18n';
import { trReportVariant } from '../data/i18nEnums';
import { trGovLifecycle } from '../data/i18nGovernance';
import {
  downloadFullGovernancePackageDocx,
  downloadFullGovernancePackagePdf,
  downloadGovernanceDocumentDocx,
  downloadGovernanceDocumentPdf,
  generatePackageManifest,
} from '../services/authorizationPackageGenerator';
import { downloadROEDocx } from '../services/docxGenerator';
import { downloadROEPdf } from '../services/pdfGenerator';
import { downloadPentestReportDocx } from '../services/pentestReportDocxGenerator';
import { downloadPentestReportPdf } from '../services/pentestReportPdfGenerator';
import { evaluateROEReadiness } from '../services/validationService';
import type { ReportVariant } from '../types/platform';
import { DocumentPreview } from '../components/document/DocumentPreview';
import { PentestReportPreview } from '../components/document/PentestReportPreview';
import { NoEngagementPrompt } from '../components/layout/NoEngagementPrompt';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

interface VariantMeta {
  variant: ReportVariant;
  title: string;
  description: string;
}

const REPORT_VARIANTS: VariantMeta[] = [
  {
    variant: 'full-pentest',
    title: 'Full Penetration Testing Report',
    description:
      'Complete 19-section assessment deliverable covering scope, methodology, risk matrix, findings, evidence, and retesting.',
  },
  {
    variant: 'executive-summary',
    title: 'Executive Summary Report',
    description:
      'Leadership-focused brief covering engagement overview, authorized scope, severity breakdown, business impact, and conclusion.',
  },
  {
    variant: 'technical-findings',
    title: 'Technical Findings Report',
    description:
      'Engineering deliverable with methodology, detailed technical findings, PoCs, validated evidence screenshots, and remediation.',
  },
  {
    variant: 'retesting-report',
    title: 'Retesting Report',
    description:
      'Verification deliverable summarizing finding status changes, retest outcomes, verification evidence, and closure summary.',
  },
  {
    variant: 'remediation-summary',
    title: 'Remediation Summary',
    description:
      'Actionable tracker mapping each included finding to severity, current status, recommended remediation, and retest state.',
  },
];

export function DocumentCenterPage() {
  const {
    activeEngagement,
    generatedDocuments,
    logGeneratedDocument,
    setLastPackageManifest,
    setActiveSection,
    settings,
  } = useOpenROE();

  const lang = settings.language;
  const isBg = lang === 'bg';
  const t = getTranslations(lang);
  const [previewTarget, setPreviewTarget] = useState<'roe' | ReportVariant>('full-pentest');
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const roeReadiness = useMemo(
    () => (activeEngagement ? evaluateROEReadiness(activeEngagement.roe, lang) : null),
    [activeEngagement, lang]
  );

  if (!activeEngagement || !roeReadiness) {
    return (
      <NoEngagementPrompt
        moduleName={t.layout.navItems['document-center']}
        description={t.modules.docCenterNoEngDesc}
      />
    );
  }

  const roeAuthorityConfirmed = activeEngagement.roe.authorization.hasPreparationAuthority;

  const handleRoePdf = () => {
    if (!roeAuthorityConfirmed) {
      setExportError(
        isBg
          ? 'Потвърдете правомощията за подготовка в ROE генератора (Стъпка 9) преди експорт на ROE документи.'
          : 'Confirm ROE preparation authority in ROE Generator (Step 9) before exporting ROE documents.'
      );
      return;
    }
    try {
      setExportError(null);
      const filename = downloadROEPdf(activeEngagement.roe, roeReadiness);
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: isBg ? 'Правила за ангажимент (ROE)' : 'Rules of Engagement (ROE)',
        format: 'PDF',
        filename,
      });
      setExportStatus(
        isBg ? `ROE PDF експортиран локално като ${filename}` : `Exported ROE PDF locally as ${filename}`
      );
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : isBg
          ? 'Неуспешен експорт на ROE PDF.'
          : 'ROE PDF export failed.'
      );
    }
  };

  const handleRoeDocx = async () => {
    if (!roeAuthorityConfirmed) {
      setExportError(
        isBg
          ? 'Потвърдете правомощията за подготовка в ROE генератора (Стъпка 9) преди експорт на ROE документи.'
          : 'Confirm ROE preparation authority in ROE Generator (Step 9) before exporting ROE documents.'
      );
      return;
    }
    try {
      setExportError(null);
      setBusyKey('roe-docx');
      const filename = await downloadROEDocx(activeEngagement.roe, roeReadiness);
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: isBg ? 'Правила за ангажимент (ROE)' : 'Rules of Engagement (ROE)',
        format: 'DOCX',
        filename,
      });
      setExportStatus(
        isBg ? `ROE DOCX експортиран локално като ${filename}` : `Exported ROE DOCX locally as ${filename}`
      );
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : isBg
          ? 'Неуспешен експорт на ROE DOCX.'
          : 'ROE DOCX export failed.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleReportPdf = (meta: VariantMeta) => {
    const localized = trReportVariant(meta.variant, meta.title, meta.description, lang);
    try {
      setExportError(null);
      const filename = downloadPentestReportPdf(activeEngagement, meta.variant);
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: localized.title,
        format: 'PDF',
        filename,
      });
      setExportStatus(
        isBg
          ? `„${localized.title}“ PDF експортиран локално като ${filename}`
          : `Exported ${localized.title} PDF locally as ${filename}`
      );
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : isBg ? 'Неуспешен PDF експорт.' : 'PDF export failed.'
      );
    }
  };

  const handleReportDocx = async (meta: VariantMeta) => {
    const localized = trReportVariant(meta.variant, meta.title, meta.description, lang);
    try {
      setExportError(null);
      setBusyKey(`${meta.variant}-docx`);
      const filename = await downloadPentestReportDocx(activeEngagement, meta.variant);
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: localized.title,
        format: 'DOCX',
        filename,
      });
      setExportStatus(
        isBg
          ? `„${localized.title}“ DOCX експортиран локално като ${filename}`
          : `Exported ${localized.title} DOCX locally as ${filename}`
      );
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : isBg ? 'Неуспешен DOCX експорт.' : 'DOCX export failed.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleLetterPdf = () => {
    try {
      setExportError(null);
      const filename = downloadGovernanceDocumentPdf(activeEngagement, 'authorization-letter');
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: isBg ? 'Писмо за оторизация' : 'Authorization Letter',
        format: 'PDF',
        filename,
      });
      setExportStatus(
        isBg
          ? `Писмото за оторизация (PDF) е експортирано локално като ${filename}`
          : `Exported Authorization Letter PDF locally as ${filename}`
      );
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'PDF export failed.');
    }
  };

  const handleLetterDocx = async () => {
    try {
      setExportError(null);
      setBusyKey('letter-docx');
      const filename = await downloadGovernanceDocumentDocx(activeEngagement, 'authorization-letter');
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: isBg ? 'Писмо за оторизация' : 'Authorization Letter',
        format: 'DOCX',
        filename,
      });
      setExportStatus(
        isBg
          ? `Писмото за оторизация (DOCX) е експортирано локално като ${filename}`
          : `Exported Authorization Letter DOCX locally as ${filename}`
      );
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'DOCX export failed.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleFullPackagePdf = async () => {
    try {
      setExportError(null);
      setBusyKey('gov-pkg-pdf');
      const manifest = await generatePackageManifest(activeEngagement);
      setLastPackageManifest(activeEngagement.id, manifest);
      const filename = downloadFullGovernancePackagePdf(activeEngagement, manifest);
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: isBg
          ? 'Пълен пакет за управление на оторизации (8 документа)'
          : 'Full Authorization Governance Package (8 Docs)',
        format: 'PDF',
        filename,
      });
      setExportStatus(
        isBg
          ? `Пълният пакет (PDF + SHA-256 манифест) е експортиран локално като ${filename}`
          : `Exported Full Governance Package PDF with SHA-256 manifest as ${filename}`
      );
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Package PDF export failed.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleFullPackageDocx = async () => {
    try {
      setExportError(null);
      setBusyKey('gov-pkg-docx');
      const manifest = await generatePackageManifest(activeEngagement);
      setLastPackageManifest(activeEngagement.id, manifest);
      const filename = await downloadFullGovernancePackageDocx(activeEngagement, manifest);
      logGeneratedDocument({
        engagementId: activeEngagement.id,
        engagementName: activeEngagement.projectName,
        documentType: isBg
          ? 'Пълен пакет за управление на оторизации (8 документа)'
          : 'Full Authorization Governance Package (8 Docs)',
        format: 'DOCX',
        filename,
      });
      setExportStatus(
        isBg
          ? `Пълният пакет (DOCX + SHA-256 манифест) е експортиран локално като ${filename}`
          : `Exported Full Governance Package DOCX with SHA-256 manifest as ${filename}`
      );
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Package DOCX export failed.');
    } finally {
      setBusyKey(null);
    }
  };

  const gov = getEngagementGovernance(activeEngagement);
  const previewMeta = REPORT_VARIANTS.find((v) => v.variant === previewTarget);
  const previewTitle =
    previewTarget === 'roe'
      ? isBg
        ? 'Правила за ангажимент (14 раздела)'
        : 'Rules of Engagement (14 Sections)'
      : previewMeta
      ? trReportVariant(previewMeta.variant, previewMeta.title, previewMeta.description, lang).title
      : '';

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-zinc-900 dark:text-[#F4F4F5]">
            {t.modules.docCenterTitle(activeEngagement.engagementCode)}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
            {t.modules.docCenterDesc}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-300 font-mono tabular-nums">
          <span>
            {isBg
              ? `${activeEngagement.scopeAssets.length} актива в обхват · ${activeEngagement.reportConfig.selectedFindingIds.length} избрани находки · ${activeEngagement.retests.length} повторни теста`
              : `${activeEngagement.scopeAssets.length} scope assets · ${activeEngagement.reportConfig.selectedFindingIds.length} findings selected · ${activeEngagement.retests.length} retests`}
          </span>
        </div>
      </div>

      {exportError && (
        <Alert variant="destructive">
          <p className="text-xs">{exportError}</p>
        </Alert>
      )}
      {exportStatus && (
        <Alert variant="success">
          <div className="flex items-center gap-2 text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>{exportStatus}</span>
          </div>
        </Alert>
      )}

      {/* ROE Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg ? 'Документ „Правила за ангажимент“ (ROE)' : 'Rules of Engagement (ROE) Deliverable'}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? `Управленски документ за оторизация от 14 раздела · ${
                      roeReadiness.isExportReady ? 'Готов за експорт' : 'Изисква преглед'
                    } · ${roeReadiness.errors.length} грешки, ${roeReadiness.warnings.length} предупреждения`
                  : `14-section authorization governance document · ${
                      roeReadiness.isExportReady ? 'Ready for Export' : 'Needs Review'
                    } · ${roeReadiness.errors.length} error(s), ${roeReadiness.warnings.length} warning(s)`}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={previewTarget === 'roe' ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setPreviewTarget('roe')}
              >
                <Eye className="h-4 w-4" />
                {isBg ? 'Преглед на ROE' : 'Preview ROE'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!roeAuthorityConfirmed || busyKey === 'roe-docx'}
                onClick={handleRoeDocx}
              >
                <FileText className="h-4 w-4" />
                {busyKey === 'roe-docx' ? (isBg ? 'Генериране...' : 'Generating...') : 'ROE DOCX'}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!roeAuthorityConfirmed}
                onClick={handleRoePdf}
              >
                <Download className="h-4 w-4" />
                ROE PDF
              </Button>
            </div>
          </div>
        </CardHeader>
        {!roeAuthorityConfirmed && (
          <CardContent className="pt-0">
            <Alert variant="warning">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {isBg
                      ? 'Експортът на ROE изисква потвърждение на правомощията за подготовка в ROE генератора (Стъпка 9: Оторизация).'
                      : 'ROE export requires confirming preparation authority in ROE Generator (Step 9: Authorization).'}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveSection('roe-generator')}
                >
                  {isBg ? 'Отвори ROE генератор' : 'Open ROE Generator'}
                </Button>
              </div>
            </Alert>
          </CardContent>
        )}
      </Card>

      {/* Authorization Governance Package & Letter Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <FileSignature className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg
                  ? 'Пакет за управление на оторизации и писмо за оторизация'
                  : 'Authorization Governance Package & Letter'}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? `Жизнен цикъл: ${trGovLifecycle(gov.lifecycleState, lang)} · Писмо v${gov.letter.documentVersion} · 8 документа + SHA-256 манифест (експортът НЕ представлява правно разрешение)`
                  : `Lifecycle State: ${trGovLifecycle(gov.lifecycleState, lang)} · Letter v${gov.letter.documentVersion} · 8 deliverables + SHA-256 manifest (exports do NOT constitute legal authorization)`}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveSection('authorization-governance')}
              >
                {isBg ? 'Отвори Управление на оторизации' : 'Open Auth Governance'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busyKey === 'letter-docx'}
                onClick={handleLetterDocx}
              >
                <FileText className="h-4 w-4" />
                {isBg ? 'Писмо DOCX' : 'Letter DOCX'}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleLetterPdf}>
                <Download className="h-4 w-4" />
                {isBg ? 'Писмо PDF' : 'Letter PDF'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busyKey === 'gov-pkg-docx'}
                onClick={handleFullPackageDocx}
              >
                <FileText className="h-4 w-4" />
                {busyKey === 'gov-pkg-docx'
                  ? isBg
                    ? 'Генериране...'
                    : 'Generating...'
                  : isBg
                  ? 'Пълен пакет DOCX'
                  : 'Full Package DOCX'}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={busyKey === 'gov-pkg-pdf'}
                onClick={handleFullPackagePdf}
              >
                <Download className="h-4 w-4" />
                {busyKey === 'gov-pkg-pdf'
                  ? isBg
                    ? 'Генериране...'
                    : 'Generating...'
                  : isBg
                  ? 'Пълен пакет PDF'
                  : 'Full Package PDF'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Assessment Report Variants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORT_VARIANTS.map((meta) => {
          const isPreviewing = previewTarget === meta.variant;
          const isBusy = busyKey === `${meta.variant}-docx`;
          const localized = trReportVariant(meta.variant, meta.title, meta.description, lang);
          return (
            <Card key={meta.variant} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{localized.title}</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  {localized.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={isPreviewing ? 'secondary' : 'outline'}
                  onClick={() => setPreviewTarget(meta.variant)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  {isBg ? 'Преглед' : 'Preview'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => handleReportDocx(meta)}
                >
                  <FileText className="h-3.5 w-3.5" />
                  {isBusy ? (isBg ? 'Генериране...' : 'Generating...') : 'DOCX'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleReportPdf(meta)}
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </Button>
              </CardContent>
            </Card>
          );
        })}

        {/* Session Generated Documents Log */}
        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FolderArchive className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
              {isBg
                ? `Сесиен дневник на експорти (${generatedDocuments.length})`
                : `Session Export Log (${generatedDocuments.length})`}
            </CardTitle>
            <CardDescription className="text-xs">
              {isBg
                ? 'Проследява локално генерираните файлове по време на текущата сесия.'
                : 'Tracks files generated locally during this ephemeral session.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex-1">
            {generatedDocuments.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                {isBg
                  ? 'Все още няма експортирани документи в тази сесия. Изтеглените файлове се запазват директно на вашето устройство.'
                  : 'No documents exported yet in this session. Downloaded files are saved directly to your device.'}
              </p>
            ) : (
              <ul className="space-y-2 max-h-44 overflow-y-auto pr-1 text-xs">
                {generatedDocuments.map((doc) => (
                  <li
                    key={doc.id}
                    className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] px-2.5 py-2 space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-zinc-900 dark:text-zinc-200 truncate">
                        {doc.documentType}
                      </span>
                      <span className="font-mono text-[#7E22CE] dark:text-[#C084FC] shrink-0">{doc.format}</span>
                    </div>
                    <p className="font-mono text-[11px] text-zinc-500 dark:text-[#A1A1AA] truncate">{doc.filename}</p>
                    <p className="font-mono tabular-nums text-[10px] text-zinc-500">
                      {format(new Date(doc.generatedAt), 'yyyy-MM-dd HH:mm:ss')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Live Preview Panel */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-display font-semibold text-zinc-900 dark:text-[#F4F4F5]">
            {isBg ? 'Преглед на документа в реално време: ' : 'Live Document Preview: '}
            <span className="text-[#7E22CE] dark:text-[#C084FC]">{previewTitle}</span>
          </h2>
          {previewTarget !== 'roe' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveSection('pentest-reports')}
            >
              {isBg ? 'Персонализирай разделите и шаблона' : 'Customize Report Sections & Template'}
            </Button>
          )}
        </div>

        {previewTarget === 'roe' ? (
          <DocumentPreview data={activeEngagement.roe} readiness={roeReadiness} />
        ) : (
          <PentestReportPreview engagement={activeEngagement} variant={previewTarget} />
        )}
      </div>
    </div>
  );
}
