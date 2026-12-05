import { useState } from 'react';
import { AlertOctagon, ArrowLeft, ArrowRight } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { translateFormError } from '../../data/i18nEnums';
import { emergencyDataSchema } from '../../schemas/emergency.schema';
import type { EmergencyData } from '../../types/roe';
import { sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { FormField } from './FormField';

interface EmergencyProceduresFormProps {
  value: EmergencyData;
  onChange: (updated: EmergencyData) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function EmergencyProceduresForm({
  value,
  onChange,
  onPrev,
  onNext,
}: EmergencyProceduresFormProps) {
  const { settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleNext = () => {
    const parsed = emergencyDataSchema.safeParse(value);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'general');
        nextErrors[key] = translateFormError(issue.message, lang) ?? issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});
    onNext();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isBg ? '06. Спешни процедури' : '06. Emergency Procedures'}</CardTitle>
        <CardDescription>
          {isBg
            ? 'Дефинирайте основните спешни контакти, пътищата за ескалация на инциденти и задължителните критерии за спешно спиране.'
            : 'Define primary emergency contacts, incident escalation paths, and mandatory Emergency Stop criteria.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert variant="destructive">
          <div className="flex items-start gap-3">
            <AlertOctagon className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-sm text-red-900 dark:text-red-200">
                {isBg ? 'Протокол за спешно спиране' : 'Emergency Stop Protocol'}
              </p>
              <p>
                {isBg
                  ? 'Тестването трябва да бъде прекратено НЕЗАБАВНО при нестабилност на системата, нежелано влошаване на услугата, засичане на реална неоторизирана намеса от трета страна или нареждане за спиране от спешния контакт.'
                  : 'Testing must cease IMMEDIATELY if system instability, unintended service degradation, active unauthorized third-party intrusion, or a stop directive from the Emergency Contact occurs.'}
              </p>
            </div>
          </div>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            id="emergencyContactName"
            label={isBg ? 'Име на спешния контакт' : 'Emergency Contact Name'}
            error={translateFormError(fieldErrors.emergencyContactName, lang)}
          >
            <Input
              id="emergencyContactName"
              value={value.emergencyContactName}
              maxLength={120}
              onChange={(e) => onChange({ ...value, emergencyContactName: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  emergencyContactName: sanitizeSingleLine(e.target.value, 120),
                })
              }
              placeholder={
                isBg
                  ? 'напр. Георги Илиев, Ръководител инциденти'
                  : 'e.g. Marcus Chen, Incident Commander'
              }
            />
          </FormField>

          <FormField
            id="emergencyContactEmail"
            label={isBg ? 'Имейл на спешния контакт' : 'Emergency Contact Email'}
            error={translateFormError(fieldErrors.emergencyContactEmail, lang)}
          >
            <Input
              id="emergencyContactEmail"
              type="email"
              value={value.emergencyContactEmail}
              maxLength={160}
              onChange={(e) => onChange({ ...value, emergencyContactEmail: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  emergencyContactEmail: sanitizeSingleLine(e.target.value, 160),
                })
              }
              placeholder={
                isBg ? 'напр. soc-incident@client.example' : 'e.g. soc-incident@client.example'
              }
            />
          </FormField>

          <FormField
            id="emergencyContactPhone"
            label={isBg ? 'Телефон на спешния контакт' : 'Emergency Contact Phone'}
            error={translateFormError(fieldErrors.emergencyContactPhone, lang)}
          >
            <Input
              id="emergencyContactPhone"
              type="tel"
              className="font-mono"
              value={value.emergencyContactPhone}
              maxLength={30}
              onChange={(e) => onChange({ ...value, emergencyContactPhone: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  emergencyContactPhone: sanitizeSingleLine(e.target.value, 30),
                })
              }
              placeholder={isBg ? 'напр. +359-2-900-0199' : 'e.g. +1-555-019-8400'}
            />
          </FormField>

          <FormField
            id="secondaryEmergencyContact"
            label={
              isBg
                ? 'Вторичен / резервен спешен контакт'
                : 'Secondary / Backup Emergency Contact'
            }
            hint={isBg ? 'По избор' : 'Optional'}
          >
            <Input
              id="secondaryEmergencyContact"
              value={value.secondaryEmergencyContact}
              maxLength={300}
              onChange={(e) => onChange({ ...value, secondaryEmergencyContact: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  secondaryEmergencyContact: sanitizeSingleLine(e.target.value, 300),
                })
              }
              placeholder={
                isBg
                  ? 'напр. Дежурен NOC център (+359-2-900-0999)'
                  : 'e.g. On-Call NOC Bridge (+1-555-019-9900)'
              }
            />
          </FormField>
        </div>

        <FormField
          id="emergencyStopConditions"
          label={isBg ? 'Условия за спешно спиране' : 'Emergency Stop Conditions'}
          hint={
            isBg
              ? 'Условия, изискващи незабавно прекратяване'
              : 'Conditions triggering immediate halt'
          }
        >
          <Textarea
            id="emergencyStopConditions"
            rows={3}
            maxLength={4000}
            value={value.emergencyStopConditions}
            onChange={(e) => onChange({ ...value, emergencyStopConditions: e.target.value })}
            onBlur={(e) =>
              onChange({
                ...value,
                emergencyStopConditions: sanitizeText(e.target.value, 4000),
              })
            }
            placeholder={
              isBg
                ? 'напр. Пикове на латентността в продукция >200%, сривове на услуги, непредвидени аларми на критични сървъри или засичане на реална атака...'
                : 'e.g. Production latency spikes >200%, service crashes, unexpected alert fatigue on critical billing hosts, or detection of real threat-actor activity...'
            }
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            id="incidentEscalationProcedure"
            label={isBg ? 'Процедура за ескалация на инциденти' : 'Incident Escalation Procedure'}
          >
            <Textarea
              id="incidentEscalationProcedure"
              rows={3}
              maxLength={4000}
              value={value.incidentEscalationProcedure}
              onChange={(e) =>
                onChange({ ...value, incidentEscalationProcedure: e.target.value })
              }
              onBlur={(e) =>
                onChange({
                  ...value,
                  incidentEscalationProcedure: sanitizeText(e.target.value, 4000),
                })
              }
              placeholder={
                isBg
                  ? 'Последователност на ескалация (напр. Обаждане на спешния контакт до 15 минути, отваряне на криптиран канал)...'
                  : 'Step-by-step escalation timeline (e.g. Call Emergency Contact within 15 minutes, open encrypted bridge)...'
              }
            />
          </FormField>

          <FormField
            id="testTerminationProcedure"
            label={isBg ? 'Процедура за прекратяване на теста' : 'Test Termination Procedure'}
          >
            <Textarea
              id="testTerminationProcedure"
              rows={3}
              maxLength={4000}
              value={value.testTerminationProcedure}
              onChange={(e) => onChange({ ...value, testTerminationProcedure: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  testTerminationProcedure: sanitizeText(e.target.value, 4000),
                })
              }
              placeholder={
                isBg
                  ? 'Как тестерите спират активни сканирания/сесии, запазват времеви марки и потвърждават безопасното възстановяване...'
                  : 'How testers halt active scans/sessions, preserve timestamps, and confirm safe restoration...'
              }
            />
          </FormField>

          <FormField
            id="communicationRequirements"
            label={
              isBg
                ? 'Изисквания за спешна комуникация'
                : 'Emergency Communication Requirements'
            }
          >
            <Textarea
              id="communicationRequirements"
              rows={3}
              maxLength={2000}
              value={value.communicationRequirements}
              onChange={(e) =>
                onChange({ ...value, communicationRequirements: e.target.value })
              }
              onBlur={(e) =>
                onChange({
                  ...value,
                  communicationRequirements: sanitizeText(e.target.value, 2000),
                })
              }
              placeholder={
                isBg
                  ? 'Задължителни данни при спешно известяване (IP адрес източник, времеви маркер, засегнат актив, наблюдавано въздействие)...'
                  : 'Required details during emergency notifications (source IP, timestamp UTC, targeted asset, observed impact)...'
              }
            />
          </FormField>

          <FormField
            id="reportingProcess"
            label={isBg ? 'Процес на спешно докладване' : 'Emergency Reporting Process'}
          >
            <Textarea
              id="reportingProcess"
              rows={3}
              maxLength={2000}
              value={value.reportingProcess}
              onChange={(e) => onChange({ ...value, reportingProcess: e.target.value })}
              onBlur={(e) =>
                onChange({ ...value, reportingProcess: sanitizeText(e.target.value, 2000) })
              }
              placeholder={
                isBg
                  ? 'Изисквания за писмено резюме след инцидент и одобрение преди възобновяване на тестването...'
                  : 'Post-incident written summary requirements and sign-off before resuming testing...'
              }
            />
          </FormField>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="h-4 w-4" />
            {isBg ? 'Назад' : 'Previous'}
          </Button>
          <Button type="button" onClick={handleNext}>
            {isBg ? 'Продължи към План за комуникация' : 'Continue to Communication Plan'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
