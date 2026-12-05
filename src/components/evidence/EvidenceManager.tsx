import { useRef, useState } from 'react';
import { AlertTriangle, FileText, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { readValidatedEvidenceFile } from '../../services/evidenceValidator';
import type { Engagement } from '../../types/platform';
import { isSafeDataImageUrl, sanitizeSingleLine } from '../../utils/sanitization';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Select } from '../ui/select';

interface EvidenceManagerProps {
  engagement: Engagement;
  preselectedFindingId?: string | null;
}

export function EvidenceManager({ engagement, preselectedFindingId = null }: EvidenceManagerProps) {
  const { addEvidence, updateEvidence, deleteEvidence, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFindingId, setSelectedFindingId] = useState<string>(preselectedFindingId ?? '');
  const [description, setDescription] = useState('');
  const [includeInReport, setIncludeInReport] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const currentBytes = engagement.evidence.reduce((acc, ev) => acc + ev.sizeBytes, 0);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsProcessing(true);
    try {
      const result = await readValidatedEvidenceFile(
        file,
        currentBytes,
        lang,
        engagement.evidence.length
      );
      if (!result.ok) {
        setUploadError(result.error);
        return;
      }

      addEvidence(engagement.id, {
        findingId: selectedFindingId || null,
        filename: result.filename,
        mimeType: result.mimeType,
        sizeBytes: result.sizeBytes,
        description:
          sanitizeSingleLine(description, 400) ||
          (isBg ? `Артефакт доказателство (${result.filename})` : `Evidence artifact (${result.filename})`),
        dataUrl: result.dataUrl,
        includeInReport,
      });

      setDescription('');
      setIncludeInReport(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <Alert variant="warning">
        <div className="flex items-start gap-2.5 text-xs">
          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <p>
            {isBg ? (
              <>
                <strong>Предупреждение за чувствителни доказателства:</strong> Заличавайте пароли, сесийни токени, API ключове и неодобрени лични данни от екранните снимки преди прикачване. Файловете остават само в паметта на браузъра и се проверяват по сигнатура на байтовете (PNG, JPEG, WebP или чист `.txt`/`.log`). SVG и HTML файловете са блокирани.
              </>
            ) : (
              <>
                <strong>Sensitive Evidence Warning:</strong> Redact credentials, session tokens, API keys, and unapproved PII from screenshots before attaching. Files stay in browser memory only and are validated by magic-byte signature (PNG, JPEG, WebP, or plain `.txt`/`.log`). SVG and HTML files are blocked.
              </>
            )}
          </p>
        </div>
      </Alert>

      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label htmlFor="ev-finding" className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {isBg ? 'Свържи с уязвимост' : 'Associate with Finding'}
            </label>
            <Select
              id="ev-finding"
              value={selectedFindingId}
              onChange={(e) => setSelectedFindingId(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="">
                {isBg
                  ? 'Несвързано / Общо доказателство за ангажимента'
                  : 'Unassigned / General Engagement Evidence'}
              </option>
              {engagement.findings.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.findingId} · {f.title}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2 space-y-1">
            <label htmlFor="ev-desc" className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {isBg ? 'Описание на доказателството' : 'Evidence Description'}
            </label>
            <Input
              id="ev-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                isBg
                  ? 'напр. Редактиран HTTP отговор, показващ неоторизиран достъп до профил'
                  : 'e.g. Redacted HTTP response showing unauthorized profile access'
              }
              className="h-9 text-xs"
              maxLength={400}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
            <Checkbox
              checked={includeInReport}
              onCheckedChange={(s) => setIncludeInReport(s === true)}
            />
            <span>
              {isBg
                ? 'Включи изрично този артефакт в генерираните доклади'
                : 'Explicitly include this artifact in generated reports'}
            </span>
          </label>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
              {(currentBytes / (1024 * 1024)).toFixed(2)} / 25.00 MB{' '}
              {isBg ? 'използвани' : 'used'}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.txt,.log,image/png,image/jpeg,image/webp,text/plain"
              onChange={handleFileSelected}
              className="sr-only"
              id="evidence-file-upload"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              {isProcessing
                ? isBg
                  ? 'Проверка...'
                  : 'Validating...'
                : isBg
                  ? 'Прикачи проверено доказателство'
                  : 'Attach Validated Evidence'}
            </Button>
          </div>
        </div>

        {uploadError && (
          <p role="alert" className="text-xs text-[#EF4444]">
            {uploadError}
          </p>
        )}
      </div>

      {engagement.evidence.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 px-6 py-8 text-center">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-300">
            {isBg
              ? 'Няма прикачени доказателствени артефакти'
              : 'No evidence artifacts attached'}
          </p>
          <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-1">
            {isBg
              ? 'Прикачете проверени PNG/JPEG екранни снимки или текстови логове по-горе.'
              : 'Attach validated PNG/JPEG screenshots or plain-text proof logs above.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {engagement.evidence.map((ev) => {
            const linked = engagement.findings.find((f) => f.id === ev.findingId);
            const isImage = ev.mimeType.startsWith('image/');
            return (
              <div
                key={ev.id}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    {isImage ? (
                      <ImageIcon className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC] shrink-0 mt-0.5" />
                    ) : (
                      <FileText className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-zinc-900 dark:text-[#F4F4F5] truncate">{ev.filename}</p>
                      <p className="text-[11px] text-zinc-500 dark:text-[#A1A1AA] mt-0.5">
                        {(ev.sizeBytes / 1024).toFixed(1)} KB · {ev.mimeType}
                        {linked
                          ? ` · ${linked.findingId}`
                          : isBg
                            ? ' · Несвързано'
                            : ' · Unassigned'}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-zinc-500 dark:text-zinc-400 hover:text-[#EF4444]"
                    aria-label={
                      isBg
                        ? `Изтрий доказателство ${ev.filename}`
                        : `Delete evidence ${ev.filename}`
                    }
                    onClick={() => deleteEvidence(engagement.id, ev.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {isImage && isSafeDataImageUrl(ev.dataUrl) && (
                  <div className="rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] overflow-hidden max-h-40 flex items-center justify-center">
                    <img
                      src={ev.dataUrl}
                      alt={ev.description || ev.filename}
                      referrerPolicy="no-referrer"
                      className="max-h-40 w-auto object-contain"
                    />
                  </div>
                )}

                <p className="text-xs text-zinc-700 dark:text-zinc-300">{ev.description}</p>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                    <Checkbox
                      checked={ev.includeInReport}
                      onCheckedChange={(s) =>
                        updateEvidence(engagement.id, ev.id, { includeInReport: s === true })
                      }
                    />
                    <span>{isBg ? 'Включи в доклада' : 'Include in Report'}</span>
                  </label>
                  <Select
                    aria-label={
                      isBg
                        ? `Свържи находка за ${ev.filename}`
                        : `Assign finding for ${ev.filename}`
                    }
                    value={ev.findingId ?? ''}
                    onChange={(e) =>
                      updateEvidence(engagement.id, ev.id, {
                        findingId: e.target.value || null,
                      })
                    }
                    className="h-7 text-[11px] w-44"
                  >
                    <option value="">{isBg ? 'Несвързано' : 'Unassigned'}</option>
                    {engagement.findings.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.findingId} · {f.title}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
