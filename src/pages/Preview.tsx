import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, FileText, ShieldAlert } from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import type { ReadinessReport, ROEDocumentData, WizardStepId } from '../types/roe';
import { downloadROEDocx } from '../services/docxGenerator';
import { downloadROEPdf } from '../services/pdfGenerator';
import { DocumentPreview } from '../components/document/DocumentPreview';
import { ReadinessPanel } from '../components/validation/ReadinessPanel';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';

interface PreviewProps {
  data: ROEDocumentData;
  readiness: ReadinessReport;
  onBackToBuilder: (stepId?: WizardStepId) => void;
  onExported?: (format: 'PDF' | 'DOCX', filename: string) => void;
}

export function Preview({ data, readiness, onBackToBuilder, onExported }: PreviewProps) {
  const { settings } = useOpenROE();
  const isBg = settings.language === 'bg';
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isGeneratingDocx, setIsGeneratingDocx] = useState(false);

  const authorityConfirmed = data.authorization.hasPreparationAuthority;

  const handlePdf = () => {
    if (!authorityConfirmed) {
      setExportError(
        isBg
          ? 'Потвърдете правомощията за подготовка в Стъпка 9 (Оторизация) преди експорт.'
          : 'Confirm preparation authority in Step 9 (Authorization) before exporting.'
      );
      return;
    }
    try {
      setExportError(null);
      const filename = downloadROEPdf(data, readiness);
      onExported?.('PDF', filename);
      setExportMessage(
        isBg ? `PDF файлът е експортиран локално като ${filename}` : `PDF exported locally as ${filename}`
      );
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : isBg
          ? 'Неуспешно генериране на PDF.'
          : 'PDF generation failed.'
      );
    }
  };

  const handleDocx = async () => {
    if (!authorityConfirmed) {
      setExportError(
        isBg
          ? 'Потвърдете правомощията за подготовка в Стъпка 9 (Оторизация) преди експорт.'
          : 'Confirm preparation authority in Step 9 (Authorization) before exporting.'
      );
      return;
    }
    try {
      setExportError(null);
      setIsGeneratingDocx(true);
      const filename = await downloadROEDocx(data, readiness);
      onExported?.('DOCX', filename);
      setExportMessage(
        isBg ? `DOCX файлът е експортиран локално като ${filename}` : `DOCX exported locally as ${filename}`
      );
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : isBg
          ? 'Неуспешно генериране на DOCX.'
          : 'DOCX generation failed.'
      );
    } finally {
      setIsGeneratingDocx(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] p-4">
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={() => onBackToBuilder()}>
            <ArrowLeft className="h-4 w-4" />
            {isBg ? 'Обратно към ROE конструктора' : 'Back to ROE Builder'}
          </Button>
          <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 hidden sm:inline">
            {isBg ? 'Преглед и експорт на документа' : 'Document Preview & Export'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!authorityConfirmed || isGeneratingDocx}
            onClick={handleDocx}
          >
            <FileText className="h-4 w-4" />
            {isGeneratingDocx
              ? isBg
                ? 'Генериране на DOCX...'
                : 'Generating DOCX...'
              : isBg
              ? 'Изтегли DOCX'
              : 'Download DOCX'}
          </Button>
          <Button type="button" size="sm" disabled={!authorityConfirmed} onClick={handlePdf}>
            <Download className="h-4 w-4" />
            {isBg ? 'Изтегли PDF' : 'Download PDF'}
          </Button>
        </div>
      </div>

      {!authorityConfirmed && (
        <Alert variant="destructive">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <span className="text-xs">
                {isBg
                  ? 'Експортът е заключен, докато не потвърдите правомощията за подготовка в Стъпка 9 (Оторизация).'
                  : 'Export is locked until you confirm preparation authority in Step 9 (Authorization).'}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onBackToBuilder('authorization')}
            >
              {isBg ? 'Попълни стъпка „Оторизация“' : 'Complete Authorization Step'}
            </Button>
          </div>
        </Alert>
      )}

      {exportError && (
        <Alert variant="destructive">
          <p className="text-xs">{exportError}</p>
        </Alert>
      )}

      {exportMessage && (
        <Alert variant="success">
          <div className="flex items-center gap-2 text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{exportMessage}</span>
          </div>
        </Alert>
      )}

      <ReadinessPanel
        readiness={readiness}
        onJumpToStep={(stepId) => onBackToBuilder(stepId)}
      />

      <DocumentPreview data={data} readiness={readiness} />
    </div>
  );
}
