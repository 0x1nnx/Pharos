import { useState } from 'react';
import { format } from 'date-fns';
import { AlertOctagon, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEngagementGovernance } from '../../data/defaultGovernance';
import { trEmergencyType, trGovDocType, trGovLifecycle } from '../../data/i18nGovernance';
import {
  EMERGENCY_EVENT_TYPES,
  type EmergencyEventType,
} from '../../types/governance';
import type { Engagement } from '../../types/platform';
import { sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { FormField } from '../forms/FormField';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Textarea } from '../ui/textarea';

export function EmergencyRevocationTab({ engagement }: { engagement: Engagement }) {
  const { triggerEmergencyGovernanceAction, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const gov = getEngagementGovernance(engagement);

  const [eventType, setEventType] = useState<EmergencyEventType>('Suspension Request');
  const [actor, setActor] = useState(engagement.clientRepresentative || '');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [affectedDocIds, setAffectedDocIds] = useState<string[]>([]);
  const [ackWarning, setAckWarning] = useState(false);
  const [revalidatedConditions, setRevalidatedConditions] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [actionErrors, setActionErrors] = useState<string[] | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const isDestructive =
    eventType === 'Emergency Stop' ||
    eventType === 'Suspension Request' ||
    eventType === 'Authorization Revocation';

  const toggleDoc = (id: string, checked: boolean) => {
    setAffectedDocIds((prev) =>
      checked ? Array.from(new Set([...prev, id])) : prev.filter((x) => x !== id)
    );
  };

  const executeAction = () => {
    setActionErrors(null);
    setActionSuccess(null);
    const res = triggerEmergencyGovernanceAction(engagement.id, {
      eventType,
      actor: sanitizeSingleLine(actor, 120),
      reason: sanitizeText(reason, 1000),
      affectedDocIds,
      acknowledgedOngoingWarning: ackWarning,
      notes: sanitizeText(notes, 2000),
      revalidatedConditions,
    });
    setConfirmDialogOpen(false);
    if (!res.ok) {
      setActionErrors(res.reasons);
      return;
    }
    setActionSuccess(
      isBg
        ? `Записано събитие „${trEmergencyType(eventType, lang)}“. Текущ статус на оторизация: ${trGovLifecycle(gov.lifecycleState, lang)}.`
        : `Recorded "${eventType}". Updated documentation governance state.`
    );
    setReason('');
    setNotes('');
    setAckWarning(false);
    setRevalidatedConditions(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActionErrors(null);
    setActionSuccess(null);
    if (isDestructive) {
      setConfirmDialogOpen(true);
      return;
    }
    executeAction();
  };

  return (
    <div className="space-y-6">
      <Alert variant="destructive">
        <div className="flex items-start gap-2.5 text-xs">
          <AlertOctagon className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">
              {isBg
                ? 'Оперативна граница: Контролира само документалното състояние'
                : 'Operational Boundary: Documentation State Control Only'}
            </p>
            <p>
              {isBg
                ? 'Спешното спиране, временното спиране и отнемането на оторизация в Pharos променят състоянието на документацията и одитните записи, но НЕ спират автоматично външни инструменти за тестване. Незабавно уведомете екипа за тестване по директните канали.'
                : 'Emergency Stop, Suspension, and Authorization Revocation in Pharos manage engagement documentation state only and do NOT stop external penetration testing tools or network traffic. Notify testing personnel immediately via emergency contacts.'}
            </p>
          </div>
        </div>
      </Alert>

      <Card className="border-[#EF4444]/35">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-[#EF4444]" />
                {isBg
                  ? 'Управление при спешни случаи, спиране и отнемане'
                  : 'Emergency, Suspension & Revocation Controls'}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? 'Поддържа аварийно спиране, временно спиране, отнемане на оторизация, ескалация на инцидент и официално одобрение за възобновяване.'
                  : 'Supports Emergency Stop, Suspension Request, Authorization Revocation, Incident Escalation, and Restart Approval (with explicit revalidation).'}
              </CardDescription>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#1B1B1F]">
              {isBg ? 'Текущо състояние:' : 'Current State:'}{' '}
              <strong>{trGovLifecycle(gov.lifecycleState, lang)}</strong>
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {actionErrors && (
              <Alert variant="destructive">
                <ul className="list-disc pl-4 text-xs space-y-0.5">
                  {actionErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </Alert>
            )}
            {actionSuccess && (
              <Alert variant="success">
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>{actionSuccess}</span>
                </div>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField id="emg-type" label={isBg ? 'Тип действие' : 'Control Action'} required>
                <Select
                  id="emg-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as EmergencyEventType)}
                >
                  {EMERGENCY_EVENT_TYPES.map((et) => (
                    <option key={et} value={et}>
                      {trEmergencyType(et, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField id="emg-actor" label={isBg ? 'Упълномощено лице' : 'Initiating Actor'}>
                <Input
                  id="emg-actor"
                  value={actor}
                  onChange={(e) => setActor(e.target.value)}
                  placeholder={isBg ? 'напр. Директор сигурност / Водещ тестер' : 'e.g. CISO / Lead Tester'}
                  maxLength={120}
                />
              </FormField>

              <FormField id="emg-reason" label={isBg ? 'Документирана причина' : 'Documented Reason'} required>
                <Input
                  id="emg-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={
                    isBg
                      ? 'напр. Открита нестабилност в продукция / Нарушение на прозореца'
                      : 'e.g. Unexpected production degradation / Restriction concern'
                  }
                  maxLength={400}
                />
              </FormField>
            </div>

            {eventType === 'Authorization Revocation' && (
              <div className="rounded-lg border border-[#EF4444]/35 bg-[#B91C1C]/8 p-3 space-y-2">
                <p className="text-xs font-semibold text-[#B91C1C] dark:text-red-300">
                  {isBg
                    ? 'Засегнати документи за маркиране като Оттеглени (празно = всички документи):'
                    : 'Select affected authorization documents to mark Revoked (leave empty to revoke all):'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {gov.documents.map((doc) => (
                    <label
                      key={doc.id}
                      className="inline-flex items-center gap-1.5 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#1B1B1F] px-2 py-1 text-xs cursor-pointer"
                    >
                      <Checkbox
                        checked={affectedDocIds.includes(doc.id)}
                        onCheckedChange={(s) => toggleDoc(doc.id, s === true)}
                      />
                      <span>
                        {doc.docId}: {trGovDocType(doc.docType, lang)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <FormField id="emg-notes" label={isBg ? 'Допълнителни инструкции и бележки' : 'Escalation & Handoff Notes'}>
              <Textarea
                id="emg-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={2000}
              />
            </FormField>

            {eventType === 'Restart Approval' && (
              <label className="flex items-start gap-2.5 rounded-lg border border-emerald-500/35 bg-emerald-500/8 p-3 text-xs cursor-pointer">
                <Checkbox
                  checked={revalidatedConditions}
                  onCheckedChange={(s) => setRevalidatedConditions(s === true)}
                />
                <span>
                  {isBg
                    ? 'Потвърждавам, че всички условия за оторизация, обхватът, прозорците за тестване и спешните контакти са проверени повторно след спирането.'
                    : 'I confirm all authorization conditions, scope matrix statuses, testing dates, and emergency contacts have been revalidated following suspension.'}
                </span>
              </label>
            )}

            <label className="flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-500/8 p-3 text-xs cursor-pointer">
              <Checkbox
                checked={ackWarning}
                onCheckedChange={(s) => setAckWarning(s === true)}
              />
              <span>
                {eventType === 'Restart Approval'
                  ? isBg
                    ? 'Потвърждавам изричното писмено одобрение за възобновяване на тестването.'
                    : 'I confirm explicit written Restart Approval has been documented.'
                  : isBg
                  ? 'Разбирам, че това действие маркира ангажимента като спрян/оттеглен в документацията, не спира външни инструменти за тестване и изисква ново изрично одобрение преди възобновяване.'
                  : 'I acknowledge that ongoing external testing tools must be halted manually, this action changes governance state only, and new explicit approval is required before resuming.'}
              </span>
            </label>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant={isDestructive ? 'destructive' : 'default'}
              >
                {eventType === 'Restart Approval' ? (
                  <RotateCcw className="h-4 w-4" />
                ) : (
                  <AlertOctagon className="h-4 w-4" />
                )}
                {trEmergencyType(eventType, lang)}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Generated Suspension / Revocation / Escalation Records */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {isBg
              ? `Генерирани записи за спиране, отнемане и ескалация (${gov.emergencyEvents.length})`
              : `Generated Emergency & Revocation Records (${gov.emergencyEvents.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {gov.emergencyEvents.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
              {isBg
                ? 'Няма записани спешни събития или отнемания на оторизация.'
                : 'No emergency stops, suspensions, revocations, or restart approvals logged yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {[...gov.emergencyEvents].reverse().map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3.5 text-xs space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#B91C1C] dark:text-red-300">
                      {ev.eventId} · {trEmergencyType(ev.eventType, lang)}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500 dark:text-[#A1A1AA]">
                      {format(new Date(ev.timestamp), 'yyyy-MM-dd HH:mm:ss')} · {ev.actor}
                    </span>
                  </div>
                  <p className="text-zinc-800 dark:text-zinc-200">{ev.generatedRecordSummary}</p>
                  {ev.notes && (
                    <p className="text-zinc-600 dark:text-[#A1A1AA]">
                      <strong>{isBg ? 'Бележки:' : 'Notes:'}</strong> {ev.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog for Destructive Transitions */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isBg
                ? `Потвърждаване на „${trEmergencyType(eventType, lang)}“?`
                : `Confirm ${eventType}?`}
            </DialogTitle>
            <DialogDescription>
              {isBg
                ? 'Това действие незабавно ще спре или оттегли статуса на оторизация на ангажимента в Pharos. Възобновяването ще изисква изрично ново одобрение за рестарт. Всякакви текущи външни тестове трябва да бъдат спрени незабавно по оперативен път.'
                : 'This action will immediately suspend or revoke engagement authorization state in Pharos. Any ongoing external testing must be halted manually, and resuming will require explicit new Restart Approval.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirmDialogOpen(false)}>
              {isBg ? 'Отказ' : 'Cancel'}
            </Button>
            <Button type="button" variant="destructive" onClick={executeAction}>
              {isBg ? 'Потвърди действието' : 'Confirm Action'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
