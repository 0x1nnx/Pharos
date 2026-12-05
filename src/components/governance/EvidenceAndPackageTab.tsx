import { useState } from 'react';
import { format } from 'date-fns';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileCheck,
  FileText,
  FolderArchive,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEngagementGovernance } from '../../data/defaultGovernance';
import { trAuthEvidenceCategory } from '../../data/i18nGovernance';
import { readValidatedAuthEvidenceFile } from '../../services/authorizationEvidenceService';
import {
  PACKAGE_DOCUMENTS_META,
  buildStructuredPackageDocument,
  downloadFullGovernancePackageDocx,
  downloadFullGovernancePackagePdf,
  downloadGovernanceDocumentDocx,
  downloadGovernanceDocumentPdf,
  generatePackageManifest,
} from '../../services/authorizationPackageGenerator';
import {
  AUTHORIZATION_EVIDENCE_CATEGORIES,
  type AuthorizationEvidenceCategory,
  type PackageDocumentKey,
} from '../../types/governance';
import type { Engagement } from '../../types/platform';
import { sanitizeText } from '../../utils/sanitization';
import { FormField } from '../forms/FormField';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Select } from '../ui/select';

export function EvidenceAndPackageTab({ engagement }: { engagement: Engagement }) {
  const {
    addAuthEvidence,
    deleteAuthEvidence,
    setLastPackageManifest,
    logGeneratedDocument,
    settings,
  } = useOpenROE();

  const lang = settings.language;
  const isBg = lang === 'bg';
  const gov = getEngagementGovernance(engagement);

  const [evCategory, setEvCategory] = useState<AuthorizationEvidenceCategory>(
    'Signed Authorization Document'
  );
  const [evDesc, setEvDesc] = useState('');
  const [evRelatedDocId, setEvRelatedDocId] = useState(gov.documents[0]?.id ?? '');
  const [evError, setEvError] = useState<string | null>(null);
  const [evSuccess, setEvSuccess] = useState<string | null>(null);

  const [previewDocKey, setPreviewDocKey] = useState<PackageDocumentKey>('authorization-letter');
  const [pkgStatus, setPkgStatus] = useState<string | null>(null);
  const [pkgError, setPkgError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const currentBytes = gov.authEvidence.reduce((acc, item) => acc + item.sizeBytes, 0);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setEvError(null);
    setEvSuccess(null);

    const res = await readValidatedAuthEvidenceFile(
      file,
      currentBytes,
      lang,
      gov.authEvidence.length
    );
    if (!res.ok) {
      setEvError(res.error);
      return;
    }

    const created = addAuthEvidence(engagement.id, {
      category: evCategory,
      filename: res.filename,
      mimeType: res.mimeType,
      sizeBytes: res.sizeBytes,
      description: sanitizeText(evDesc, 500) || res.filename,
      dataUrl: res.dataUrl,
      fileHashSha256: res.fileHashSha256,
      hashStatus: res.hashStatus,
      signatureCheckPassed: res.signatureCheckPassed,
      relatedDocId: evRelatedDocId,
    });

    setEvDesc('');
    setEvSuccess(
      isBg
        ? `Прикачено ${created.evidenceId} (${created.filename}) с SHA-256 отпечатък.`
        : `Attached ${created.evidenceId} (${created.filename}) with SHA-256 fingerprint.`
    );
  };

  const handleGenerateManifest = async () => {
    const manifest = await generatePackageManifest(engagement);
    setLastPackageManifest(engagement.id, manifest);
    setPkgStatus(
      isBg
        ? `Генериран манифест ${manifest.manifestId} за 8 документа с SHA-256 хешове.`
        : `Generated Document Manifest ${manifest.manifestId} covering 8 package documents with SHA-256 digests.`
    );
    return manifest;
  };

  const handleFullPackagePdf = async () => {
    try {
      setPkgError(null);
      setBusyKey('full-pdf');
      const manifest = await handleGenerateManifest();
      const filename = downloadFullGovernancePackagePdf(engagement, manifest);
      logGeneratedDocument({
        engagementId: engagement.id,
        engagementName: engagement.projectName,
        documentType: isBg
          ? 'Пълен пакет за оторизация (8 документа)'
          : 'Full Authorization Governance Package (8 Docs)',
        format: 'PDF',
        filename,
      });
      setPkgStatus(
        isBg
          ? `Пълният пакет (PDF) и манифестът са изтеглени като ${filename}`
          : `Full Governance Package PDF & Manifest exported as ${filename}`
      );
    } catch (err) {
      setPkgError(err instanceof Error ? err.message : 'Package PDF export failed');
    } finally {
      setBusyKey(null);
    }
  };

  const handleFullPackageDocx = async () => {
    try {
      setPkgError(null);
      setBusyKey('full-docx');
      const manifest = await handleGenerateManifest();
      const filename = await downloadFullGovernancePackageDocx(engagement, manifest);
      logGeneratedDocument({
        engagementId: engagement.id,
        engagementName: engagement.projectName,
        documentType: isBg
          ? 'Пълен пакет за оторизация (8 документа)'
          : 'Full Authorization Governance Package (8 Docs)',
        format: 'DOCX',
        filename,
      });
      setPkgStatus(
        isBg
          ? `Пълният пакет (DOCX) и манифестът са изтеглени като ${filename}`
          : `Full Governance Package DOCX & Manifest exported as ${filename}`
      );
    } catch (err) {
      setPkgError(err instanceof Error ? err.message : 'Package DOCX export failed');
    } finally {
      setBusyKey(null);
    }
  };

  const handleSinglePdf = (key: PackageDocumentKey, title: string) => {
    try {
      setPkgError(null);
      const filename = downloadGovernanceDocumentPdf(engagement, key);
      logGeneratedDocument({
        engagementId: engagement.id,
        engagementName: engagement.projectName,
        documentType: title,
        format: 'PDF',
        filename,
      });
      setPkgStatus(
        isBg ? `Експортиран PDF: ${filename}` : `Exported PDF locally as ${filename}`
      );
    } catch (err) {
      setPkgError(err instanceof Error ? err.message : 'PDF export failed');
    }
  };

  const handleSingleDocx = async (key: PackageDocumentKey, title: string) => {
    try {
      setPkgError(null);
      setBusyKey(`${key}-docx`);
      const filename = await downloadGovernanceDocumentDocx(engagement, key);
      logGeneratedDocument({
        engagementId: engagement.id,
        engagementName: engagement.projectName,
        documentType: title,
        format: 'DOCX',
        filename,
      });
      setPkgStatus(
        isBg ? `Експортиран DOCX: ${filename}` : `Exported DOCX locally as ${filename}`
      );
    } catch (err) {
      setPkgError(err instanceof Error ? err.message : 'DOCX export failed');
    } finally {
      setBusyKey(null);
    }
  };

  const previewStructured = buildStructuredPackageDocument(engagement, previewDocKey);

  return (
    <div className="space-y-6">
      {/* Authorization Evidence Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
            {isBg
              ? `Доказателства за оторизация (${gov.authEvidence.length})`
              : `Authorization Evidence Attachments (${gov.authEvidence.length})`}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Прикачвайте сканирани/подписани документи (PDF, PNG, JPEG, WebP или .txt) само в паметта на браузъра с проверка на файловия подпис, размер до 5 MB и SHA-256 отпечатък.'
              : 'Attach signed authorization PDFs, scope approvals, third-party permissions, or correspondence refs strictly in browser memory with magic-byte validation, 5 MB limit, and SHA-256 digest.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="warning">
            <div className="flex items-start gap-2 text-xs">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                {isBg
                  ? 'SHA-256 хешът доказва целостта на файла спрямо известна стойност. Той НЕ проверява автентичността на подписите или правната валидност на документа.'
                  : 'A SHA-256 digest demonstrates file integrity relative to a known hash only. It does NOT verify signature authenticity or legal validity.'}
              </span>
            </div>
          </Alert>

          {evError && (
            <Alert variant="destructive">
              <p className="text-xs">{evError}</p>
            </Alert>
          )}
          {evSuccess && (
            <Alert variant="success">
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>{evSuccess}</span>
              </div>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <FormField id="aev-cat" label={isBg ? 'Категория' : 'Evidence Category'}>
              <Select
                id="aev-cat"
                value={evCategory}
                onChange={(e) => setEvCategory(e.target.value as AuthorizationEvidenceCategory)}
              >
                {AUTHORIZATION_EVIDENCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {trAuthEvidenceCategory(c, lang)}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField id="aev-doc" label={isBg ? 'Свързан документ' : 'Related Authorization Doc'}>
              <Select
                id="aev-doc"
                value={evRelatedDocId}
                onChange={(e) => setEvRelatedDocId(e.target.value)}
              >
                <option value="">{isBg ? 'Без директна връзка' : 'None / General'}</option>
                {gov.documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.docId} · {d.docType}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField id="aev-desc" label={isBg ? 'Описание / Бележка' : 'Description / Reference'}>
              <Input
                id="aev-desc"
                value={evDesc}
                onChange={(e) => setEvDesc(e.target.value)}
                placeholder={
                  isBg
                    ? 'напр. Подписан договор от CISO на 2026-04-01'
                    : 'e.g. Countersigned SOW PDF from CISO'
                }
                maxLength={500}
              />
            </FormField>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#1B1B1F] p-4">
            <div className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
              <p className="font-medium text-zinc-900 dark:text-zinc-200">
                {isBg
                  ? 'Изберете файл за прикачване (PDF, PNG, JPEG, WebP, TXT)'
                  : 'Select file to attach in memory (PDF, PNG, JPEG, WebP, TXT)'}
              </p>
              <p>
                {isBg
                  ? `Използвана памет: ${(currentBytes / 1024).toFixed(1)} KB / 25 MB`
                  : `Session budget used: ${(currentBytes / 1024).toFixed(1)} KB / 25 MB`}
              </p>
            </div>
            <label className="inline-flex items-center gap-2 rounded-lg bg-[#7E22CE] hover:bg-[#6B21A8] text-white px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors">
              <Upload className="h-3.5 w-3.5" />
              <span>{isBg ? 'Прикачи файл' : 'Attach Evidence File'}</span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.log"
                className="sr-only"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {gov.authEvidence.length > 0 && (
            <div className="space-y-2">
              {gov.authEvidence.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[#7E22CE] dark:text-[#C084FC]">
                        {ev.evidenceId}
                      </span>
                      <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                        {ev.filename}
                      </span>
                      <span className="text-zinc-500 dark:text-[#A1A1AA]">
                        ({trAuthEvidenceCategory(ev.category, lang)} ·{' '}
                        {(ev.sizeBytes / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <p className="text-zinc-600 dark:text-[#A1A1AA]">{ev.description}</p>
                    <p className="font-mono text-[11px] text-zinc-500 dark:text-[#A1A1AA] break-all">
                      SHA-256: {ev.fileHashSha256}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-zinc-500 hover:text-[#EF4444] shrink-0"
                    aria-label={isBg ? `Премахни ${ev.filename}` : `Remove ${ev.filename}`}
                    onClick={() => deleteAuthEvidence(engagement.id, ev.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Document Package Generator (8 Deliverables + Manifest) */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FolderArchive className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg
                  ? 'Генератор на пакет от документи за оторизация (8 документа)'
                  : 'Authorization Document Package Generator (8 Deliverables)'}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? 'Преглеждайте и изтегляйте всеки документ локално в PDF или DOCX формат заедно с Манифест на документите и SHA-256 хешове.'
                  : 'Preview and download individual PDF/DOCX deliverables or the complete 8-document Governance Package with a SHA-256 Document Manifest.'}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={handleGenerateManifest}>
                <ShieldCheck className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg ? 'Генерирай манифест' : 'Generate Manifest'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busyKey === 'full-docx'}
                onClick={handleFullPackageDocx}
              >
                <FileText className="h-4 w-4" />
                {busyKey === 'full-docx'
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
                disabled={busyKey === 'full-pdf'}
                onClick={handleFullPackagePdf}
              >
                <Download className="h-4 w-4" />
                {isBg ? 'Пълен пакет PDF' : 'Full Package PDF'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {pkgError && (
            <Alert variant="destructive">
              <p className="text-xs">{pkgError}</p>
            </Alert>
          )}
          {pkgStatus && (
            <Alert variant="success">
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>{pkgStatus}</span>
              </div>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {PACKAGE_DOCUMENTS_META.map((meta) => {
              const title = isBg ? meta.titleBg : meta.titleEn;
              const desc = isBg ? meta.descriptionBg : meta.descriptionEn;
              const active = previewDocKey === meta.key;
              return (
                <div
                  key={meta.key}
                  className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 ${
                    active
                      ? 'border-[#7E22CE] bg-[#7E22CE]/8'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F]'
                  }`}
                >
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                      {title}
                    </h4>
                    <p className="text-[11px] text-zinc-500 dark:text-[#A1A1AA] mt-1 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant={active ? 'secondary' : 'outline'}
                      className="h-7 text-[11px] px-2"
                      onClick={() => setPreviewDocKey(meta.key)}
                    >
                      <Eye className="h-3 w-3" />
                      {isBg ? 'Преглед' : 'Preview'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 text-[11px] px-2"
                      disabled={busyKey === `${meta.key}-docx`}
                      onClick={() => handleSingleDocx(meta.key, title)}
                    >
                      DOCX
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="h-7 text-[11px] px-2"
                      onClick={() => handleSinglePdf(meta.key, title)}
                    >
                      PDF
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Document Manifest Display */}
          {gov.lastManifest && (
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {isBg ? 'Манифест на документите:' : 'Document Package Manifest:'}{' '}
                  <span className="font-mono text-[#7E22CE] dark:text-[#C084FC]">
                    {gov.lastManifest.manifestId}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-zinc-500 dark:text-[#A1A1AA]">
                  {format(new Date(gov.lastManifest.generatedAt), 'yyyy-MM-dd HH:mm:ss')}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-[#A1A1AA]">
                    <tr>
                      <th className="py-1.5 pr-3">{isBg ? 'Документ' : 'Document Name'}</th>
                      <th className="py-1.5 px-3">{isBg ? 'Версия' : 'Version'}</th>
                      <th className="py-1.5 px-3">{isBg ? 'Генериран' : 'Generated'}</th>
                      <th className="py-1.5 pl-3">SHA-256 Digest</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {gov.lastManifest.entries.map((entry) => (
                      <tr key={entry.documentKey}>
                        <td className="py-1.5 pr-3 font-medium text-zinc-900 dark:text-zinc-200">
                          {entry.documentName}
                        </td>
                        <td className="py-1.5 px-3 font-mono">v{entry.version}</td>
                        <td className="py-1.5 px-3 font-mono text-zinc-500">{entry.generatedAt}</td>
                        <td className="py-1.5 pl-3 font-mono text-zinc-600 dark:text-zinc-400 break-all">
                          {entry.sha256Hash}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Live Package Document Preview */}
          <div className="rounded-xl border border-zinc-700 bg-white text-zinc-900 shadow-lg overflow-hidden">
            <div className="bg-[#140B24] text-white px-6 py-5 border-b-4 border-purple-600 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-purple-300">
                  {engagement.engagementCode} · v{previewStructured.version}
                </p>
                <h3 className="text-lg font-bold">{previewStructured.title}</h3>
              </div>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
                {previewStructured.disclaimer}
              </div>
              <table className="w-full border-collapse border border-zinc-300">
                <tbody>
                  {previewStructured.kvRows.map(([k, v]) => (
                    <tr key={k} className="border-b border-zinc-300">
                      <th className="w-1/3 bg-zinc-100 text-left px-3 py-2 border-r border-zinc-300">
                        {k}
                      </th>
                      <td className="px-3 py-2 whitespace-pre-wrap">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {previewStructured.tableHeaders && previewStructured.tableRows && (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-zinc-300 text-[11px]">
                    <thead>
                      <tr className="bg-zinc-900 text-white">
                        {previewStructured.tableHeaders.map((h) => (
                          <th key={h} className="px-2.5 py-2 text-left">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewStructured.tableRows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-zinc-300">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-2.5 py-2 border-r border-zinc-300">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
