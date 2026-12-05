import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { trMethodology } from '../../data/i18nEnums';
import { METHODOLOGIES, type MethodologyData, type MethodologyOption } from '../../types/roe';
import { sanitizeText } from '../../utils/sanitization';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Textarea } from '../ui/textarea';
import { FormField } from './FormField';

interface MethodologyFormProps {
  value: MethodologyData;
  onChange: (updated: MethodologyData) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function MethodologyForm({ value, onChange, onPrev, onNext }: MethodologyFormProps) {
  const { settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';

  const toggleMethodology = (option: MethodologyOption, checked: boolean) => {
    const next = checked
      ? Array.from(new Set([...value.selectedMethodologies, option]))
      : value.selectedMethodologies.filter((m) => m !== option);
    onChange({
      ...value,
      selectedMethodologies: next,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isBg ? '03. Методология на тестване' : '03. Testing Methodology'}</CardTitle>
        <CardDescription>
          {isBg
            ? 'Изберете всички оторизирани подходи за оценка и документирайте целите на проекта или специализирани рамки за тестване.'
            : 'Select all authorized assessment approaches and document project objectives or specialized testing frameworks.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {isBg ? 'Методологии на оценката' : 'Assessment Methodologies'}
            </span>
            <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
              {isBg
                ? `${value.selectedMethodologies.length} избрани`
                : `${value.selectedMethodologies.length} selected`}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {METHODOLOGIES.map((option) => {
              const checked = value.selectedMethodologies.includes(option);
              const id = `methodology-${option.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
              return (
                <label
                  key={option}
                  htmlFor={id}
                  className={`flex items-center gap-3 rounded-lg border px-3.5 py-3 text-sm transition-colors cursor-pointer ${
                    checked
                      ? 'border-purple-300 dark:border-[#7E22CE]/50 bg-purple-50 dark:bg-[#7E22CE]/15 text-[#7E22CE] dark:text-zinc-100'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <Checkbox
                    id={id}
                    checked={checked}
                    onCheckedChange={(state) => toggleMethodology(option, state === true)}
                  />
                  <span className="font-medium">{trMethodology(option, lang)}</span>
                </label>
              );
            })}
          </div>
        </div>

        <FormField
          id="projectObjectives"
          label={isBg ? 'Цели на проекта' : 'Project Objectives'}
          hint={isBg ? 'По избор · Включва се в Раздел 4' : 'Optional · Appears in Section 4'}
        >
          <Textarea
            id="projectObjectives"
            rows={4}
            maxLength={4000}
            value={value.projectObjectives}
            onChange={(e) =>
              onChange({
                ...value,
                projectObjectives: sanitizeText(e.target.value, 4000),
              })
            }
            placeholder={
              isBg
                ? 'напр. Оценка на контролите за автентикация, проверка на мрежовата сегментация между DMZ и вътрешните зони и откриване на уязвимости по OWASP Top 10...'
                : 'e.g. Evaluate authentication controls, verify network segmentation between DMZ and internal zones, and identify exploitable OWASP Top 10 flaws...'
            }
          />
        </FormField>

        <FormField
          id="customMethodologyDetails"
          label={isBg ? 'Допълнителни детайли за методологията' : 'Custom Methodology Details'}
          hint={
            isBg
              ? 'По избор · Референтни рамки (PTES, OWASP WSTG, NIST SP 800-115)'
              : 'Optional · Reference frameworks (PTES, OWASP WSTG, NIST SP 800-115)'
          }
        >
          <Textarea
            id="customMethodologyDetails"
            rows={4}
            maxLength={4000}
            value={value.customMethodologyDetails}
            onChange={(e) =>
              onChange({
                ...value,
                customMethodologyDetails: sanitizeText(e.target.value, 4000),
              })
            }
            placeholder={
              isBg
                ? 'Опишете специфични процедури за оценка, нива на тестване с акаунти или съответствие с рамки...'
                : 'Describe any client-specific assessment procedures, credentialed testing tiers, or framework mappings...'
            }
          />
        </FormField>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="h-4 w-4" />
            {isBg ? 'Назад' : 'Previous'}
          </Button>
          <Button type="button" onClick={onNext}>
            {isBg ? 'Продължи към Правила и ограничения' : 'Continue to Rules & Restrictions'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
