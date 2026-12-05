import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, Eye, FileText, ShieldAlert } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import type { ReadinessReport, ROEDocumentData, WizardStepId } from '../../types/roe';
import { downloadROEDocx } from '../../services/docxGenerator';
import { downloadROEPdf } from '../../services/pdfGenerator';
import { DocumentPreview } from '../document/DocumentPreview';
import { ReadinessPanel } from '../validation/ReadinessPanel';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

interface ReviewGenerateStepProps {
  data: ROEDocumentData;
  readiness: ReadinessReport;
  onPrev: () => void;
  onJumpToStep: (stepId: WizardStepId) => void;
  onOpenFullPreview: () => void;
  onExported?: (format: 'PDF' | 'DOCX', filename: string) => void;
}

export function ReviewGenerateStep({
  data,
  readiness,
  onPrev,
  onJumpToStep,
  onOpenFullPreview,
  onExported,
}: ReviewGenerateStepProps) {
  const { settings } = useOpenROE();
  const isBg = settings.language === 'bg';
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isGeneratingDocx, setIsGeneratingDocx] = useState(false);

  const authorityConfirmed = data.authorization.hasPreparationAuthority;

  const handleDownloadPdf = () => {
    if (!authorityConfirmed) {
      setExportError(
        isBg
          ? 'Потвърдете правомощията за изготвяне в Стъпка 9 (Оторизация) преди експорт.'
          : 'Confirm preparation authority in Step 9 (Authorization) before exporting.'
      );
      return;
    }
    try {
      setExportError(null);
      const filename = downloadROEPdf(data, readiness);
      onExported?.('PDF', filename);
      setExportMessage(
        isBg
          ? `PDF е експортиран локално като ${filename}`
          : `PDF exported locally as ${filename}`
      );
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : isBg
          ? 'Неуспешно генериране на PDF документ.'
          : 'Failed to generate PDF document.'
      );
    }
  };

  const handleDownloadDocx = async () => {
    if (!authorityConfirmed) {
      setExportError(
        isBg
          ? 'Потвърдете правомощията за изготвяне в Стъпка 9 (Оторизация) преди експорт.'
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
        isBg
          ? `DOCX е експортиран локално като ${filename}`
          : `DOCX exported locally as ${filename}`
      );
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : isBg
          ? 'Неуспешно генериране на DOCX документ.'
          : 'Failed to generate DOCX document.'
      );
    } finally {
      setIsGeneratingDocx(false);
    }
  };

  return (
    <div className="space-y-6">
      <ReadinessPanel readiness={readiness} onJumpToStep={onJumpToStep} />

      <Card>
        <CardHeader>
          <CardTitle>
            {isBg
              ? '10. Преглед и генериране на ROE документ'
              : '10. Review and Generate ROE Document'}
          </CardTitle>
          <CardDescription>
            {isBg
              ? 'Прегледайте пълната структура на документа по-долу и експортирайте локално в PDF или DOCX. Нищо не напуска браузъра ви.'
              : 'Review the complete document structure below and export locally to PDF or DOCX. Nothing leaves your browser.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {!authorityConfirmed && (
            <Alert variant="destructive">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <p className="text-xs">
                    {isBg
                      ? 'Задължителна стъпка: Трябва да поставите отметка за потвърждение на правомощията в Стъпка 9, преди да експортирате окончателни документи.'
                      : 'Mandatory step required: You must check the Authorization Confirmation box in Step 9 before exporting final documents.'}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onJumpToStep('authorization')}
                >
                  {isBg ? 'Към Оторизация' : 'Go to Authorization'}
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

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {isBg ? 'Локален експорт на документ' : 'Local Document Export'}
              </p>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA]">
                {isBg
                  ? 'Структуриран ROE документ от 14 раздела, генериран директно в паметта на браузъра.'
                  : '14-section structured ROE generated directly in browser memory.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button type="button" variant="outline" onClick={onOpenFullPreview}>
                <Eye className="h-4 w-4" />
                {isBg ? 'Преглед на цял екран' : 'Full-Screen Preview'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={!authorityConfirmed || isGeneratingDocx}
                onClick={handleDownloadDocx}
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
              <Button
                type="button"
                disabled={!authorityConfirmed}
                onClick={handleDownloadPdf}
              >
                <Download className="h-4 w-4" />
                {isBg ? 'Изтегли PDF' : 'Download PDF'}
              </Button>
            </div>
          </div>

          <DocumentPreview data={data} readiness={readiness} />

          <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <Button type="button" variant="outline" onClick={onPrev}>
              <ArrowLeft className="h-4 w-4" />
              {isBg ? 'Назад' : 'Previous'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
