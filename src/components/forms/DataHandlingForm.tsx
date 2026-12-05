import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import type { DataHandlingData } from '../../types/roe';
import { sanitizeSingleLine, sanitizeText } from '../../utils/sanitization';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { FormField } from './FormField';

interface DataHandlingFormProps {
  value: DataHandlingData;
  onChange: (updated: DataHandlingData) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function DataHandlingForm({ value, onChange, onPrev, onNext }: DataHandlingFormProps) {
  const { settings } = useOpenROE();
  const isBg = settings.language === 'bg';

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isBg ? '08. Обработка и защита на данните' : '08. Data Handling and Privacy'}
        </CardTitle>
        <CardDescription>
          {isBg
            ? 'Конфигурирайте управлението на доказателствата, стандартите за криптиране, сроковете за съхранение и протоколите за унищожаване. Настройките по подразбиране налагат стриктно минимизиране на данните.'
            : 'Configure evidence governance, encryption standards, retention limits, and destruction protocols. Defaults enforce strict data minimization.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert variant="info">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0 text-[#7E22CE] dark:text-[#C084FC]" />
            <p className="text-xs">
              {isBg
                ? 'Никога не въвеждайте реални клиентски удостоверителни данни, пароли, тайни API ключове или сурови чувствителни доказателства в този ROE документ. Документирайте само правилата и политиките.'
                : 'Never enter actual client credentials, passwords, secret API keys, or raw sensitive test evidence into this ROE document. Document policy rules only.'}
            </p>
          </div>
        </Alert>

        <label
          htmlFor="dataMinimizationEnabled"
          className="flex items-start gap-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 cursor-pointer"
        >
          <Checkbox
            id="dataMinimizationEnabled"
            checked={value.dataMinimizationEnabled}
            onCheckedChange={(s) =>
              onChange({ ...value, dataMinimizationEnabled: s === true })
            }
          />
          <div>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 block">
              {isBg
                ? 'Прилагай принципа за минимизиране на данните (Препоръчително)'
                : 'Enforce Data Minimization Principle (Recommended)'}
            </span>
            <span className="text-xs text-zinc-600 dark:text-[#A1A1AA] mt-0.5 block">
              {isBg
                ? 'Събирайте само минималните метаданни за доказателство за концепция (PoC), необходими за потвърждаване на въздействието на уязвимостта, без копиране на масиви от данни.'
                : 'Capture only the minimal proof-of-concept metadata required to validate vulnerability impact without copying bulk datasets.'}
            </span>
          </div>
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            id="dataRetentionPeriod"
            label={isBg ? 'Период на съхранение на данните' : 'Data Retention Period'}
          >
            <Input
              id="dataRetentionPeriod"
              value={value.dataRetentionPeriod}
              maxLength={200}
              onChange={(e) => onChange({ ...value, dataRetentionPeriod: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  dataRetentionPeriod: sanitizeSingleLine(e.target.value, 200),
                })
              }
              placeholder={
                isBg
                  ? 'напр. 30 дни след предаване на окончателния доклад'
                  : 'e.g. 30 days after final report delivery'
              }
            />
          </FormField>

          <FormField
            id="encryptionRequirements"
            label={isBg ? 'Изисквания за криптиране' : 'Encryption Requirements'}
          >
            <Input
              id="encryptionRequirements"
              value={value.encryptionRequirements}
              maxLength={2000}
              onChange={(e) => onChange({ ...value, encryptionRequirements: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  encryptionRequirements: sanitizeSingleLine(e.target.value, 2000),
                })
              }
              placeholder={
                isBg
                  ? 'напр. AES-256 при съхранение, TLS 1.3 / PGP при пренос'
                  : 'e.g. AES-256 at rest, TLS 1.3 / PGP in transit'
              }
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            id="sensitiveDataHandlingRules"
            label={
              isBg ? 'Правила за работа с чувствителни данни' : 'Sensitive Data Handling Rules'
            }
          >
            <Textarea
              id="sensitiveDataHandlingRules"
              rows={3}
              maxLength={4000}
              value={value.sensitiveDataHandlingRules}
              onChange={(e) =>
                onChange({ ...value, sensitiveDataHandlingRules: e.target.value })
              }
              onBlur={(e) =>
                onChange({
                  ...value,
                  sensitiveDataHandlingRules: sanitizeText(e.target.value, 4000),
                })
              }
            />
          </FormField>

          <FormField
            id="evidenceStorageRequirements"
            label={
              isBg ? 'Изисквания за съхранение на доказателства' : 'Evidence Storage Requirements'
            }
          >
            <Textarea
              id="evidenceStorageRequirements"
              rows={3}
              maxLength={3000}
              value={value.evidenceStorageRequirements}
              onChange={(e) =>
                onChange({ ...value, evidenceStorageRequirements: e.target.value })
              }
              onBlur={(e) =>
                onChange({
                  ...value,
                  evidenceStorageRequirements: sanitizeText(e.target.value, 3000),
                })
              }
            />
          </FormField>

          <FormField
            id="dataDestructionProcedure"
            label={isBg ? 'Процедура за унищожаване на данни' : 'Data Destruction Procedure'}
          >
            <Textarea
              id="dataDestructionProcedure"
              rows={3}
              maxLength={3000}
              value={value.dataDestructionProcedure}
              onChange={(e) => onChange({ ...value, dataDestructionProcedure: e.target.value })}
              onBlur={(e) =>
                onChange({
                  ...value,
                  dataDestructionProcedure: sanitizeText(e.target.value, 3000),
                })
              }
            />
          </FormField>

          <FormField
            id="confidentialityRequirements"
            label={isBg ? 'Изисквания за поверителност' : 'Confidentiality Requirements'}
          >
            <Textarea
              id="confidentialityRequirements"
              rows={3}
              maxLength={3000}
              value={value.confidentialityRequirements}
              onChange={(e) =>
                onChange({ ...value, confidentialityRequirements: e.target.value })
              }
              onBlur={(e) =>
                onChange({
                  ...value,
                  confidentialityRequirements: sanitizeText(e.target.value, 3000),
                })
              }
            />
          </FormField>
        </div>

        <FormField
          id="transferRestrictions"
          label={
            isBg
              ? 'Ограничения при копиране или прехвърляне на данни'
              : 'Restrictions on Copying or Transferring Data'
          }
        >
          <Textarea
            id="transferRestrictions"
            rows={2}
            maxLength={3000}
            value={value.transferRestrictions}
            onChange={(e) => onChange({ ...value, transferRestrictions: e.target.value })}
            onBlur={(e) =>
              onChange({ ...value, transferRestrictions: sanitizeText(e.target.value, 3000) })
            }
          />
        </FormField>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="h-4 w-4" />
            {isBg ? 'Назад' : 'Previous'}
          </Button>
          <Button type="button" onClick={onNext}>
            {isBg ? 'Продължи към Оторизация' : 'Continue to Authorization'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
