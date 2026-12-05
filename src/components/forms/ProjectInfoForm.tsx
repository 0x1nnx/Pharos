import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { trClassification, translateFormError } from '../../data/i18nEnums';
import { projectInfoSchema, type ProjectInfoFormValues } from '../../schemas/project.schema';
import { DOCUMENT_CLASSIFICATIONS, type ProjectInfo } from '../../types/roe';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { FormField } from './FormField';

interface ProjectInfoFormProps {
  value: ProjectInfo;
  resetVersion?: number;
  onChange: (updated: ProjectInfo) => void;
  onNext: () => void;
}

export function ProjectInfoForm({ value, resetVersion = 0, onChange, onNext }: ProjectInfoFormProps) {
  const { settings } = useOpenROE();
  const isBg = settings.language === 'bg';
  const lang = settings.language;

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProjectInfoFormValues>({
    resolver: zodResolver(projectInfoSchema),
    defaultValues: value,
    mode: 'onBlur',
  });

  // Sync only on explicit external reset (e.g. Clear All Data / Reset Project)
  useEffect(() => {
    if (resetVersion > 0) {
      reset(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetVersion, reset]);

  useEffect(() => {
    const subscription = watch((formValues) => {
      onChange({
        ...value,
        ...(formValues as ProjectInfo),
      });
    });
    return () => subscription.unsubscribe();
  }, [watch, onChange, value]);

  const onSubmit = (validData: ProjectInfoFormValues) => {
    onChange(validData);
    onNext();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isBg ? '01. Информация за проекта' : '01. Project Information'}</CardTitle>
        <CardDescription>
          {isBg
            ? 'Определете метаданните на ангажимента, участващите организации, отговорните ръководители, срока и класификацията на документа.'
            : 'Define engagement metadata, participating organizations, lead personnel, timeline, and document classification.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              id="projectName"
              label={isBg ? 'Име на проекта' : 'Project Name'}
              required
              error={translateFormError(errors.projectName?.message, lang)}
            >
              <Input
                id="projectName"
                placeholder={
                  isBg
                    ? 'напр. Тест за проникване на основната инфраструктура Q4'
                    : 'e.g. Q4 Core Infrastructure Penetration Test'
                }
                maxLength={160}
                aria-invalid={Boolean(errors.projectName)}
                {...register('projectName')}
              />
            </FormField>

            <FormField
              id="clientOrganization"
              label={isBg ? 'Клиент / Организация' : 'Client / Organization Name'}
              required
              error={translateFormError(errors.clientOrganization?.message, lang)}
            >
              <Input
                id="clientOrganization"
                placeholder={isBg ? 'напр. Акме Файненшъл ООД' : 'e.g. Acme Financial Corp.'}
                maxLength={160}
                aria-invalid={Boolean(errors.clientOrganization)}
                {...register('clientOrganization')}
              />
            </FormField>

            <FormField
              id="testingOrganization"
              label={isBg ? 'Тестваща организация' : 'Testing Organization'}
              required
              error={translateFormError(errors.testingOrganization?.message, lang)}
            >
              <Input
                id="testingOrganization"
                placeholder={isBg ? 'напр. Сентинел Секюрити ЕООД' : 'e.g. Sentinel Security Advisory'}
                maxLength={160}
                aria-invalid={Boolean(errors.testingOrganization)}
                {...register('testingOrganization')}
              />
            </FormField>

            <FormField
              id="leadTester"
              label={isBg ? 'Водещ пентестер' : 'Lead Penetration Tester'}
              required
              error={translateFormError(errors.leadTester?.message, lang)}
            >
              <Input
                id="leadTester"
                placeholder={isBg ? 'напр. Иван Петров, OSCP' : 'e.g. Jordan Mercer, OSCP'}
                maxLength={120}
                aria-invalid={Boolean(errors.leadTester)}
                {...register('leadTester')}
              />
            </FormField>

            <FormField
              id="clientRepresentative"
              label={isBg ? 'Представител на клиента' : 'Client Representative'}
              hint={isBg ? 'По избор' : 'Optional'}
              error={translateFormError(errors.clientRepresentative?.message, lang)}
            >
              <Input
                id="clientRepresentative"
                placeholder={
                  isBg ? 'напр. Елена Димитрова, Директор сигурност' : 'e.g. Elena Vance, VP of Security'
                }
                maxLength={120}
                {...register('clientRepresentative')}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                id="documentVersion"
                label={isBg ? 'Версия на документа' : 'Document Version'}
                required
                error={translateFormError(errors.documentVersion?.message, lang)}
              >
                <Input
                  id="documentVersion"
                  placeholder="1.0"
                  maxLength={32}
                  className="font-mono tabular-nums"
                  aria-invalid={Boolean(errors.documentVersion)}
                  {...register('documentVersion')}
                />
              </FormField>

              <FormField
                id="documentClassification"
                label={isBg ? 'Класификация' : 'Classification'}
                required
                error={translateFormError(errors.documentClassification?.message, lang)}
              >
                <Select id="documentClassification" {...register('documentClassification')}>
                  {DOCUMENT_CLASSIFICATIONS.map((c) => (
                    <option key={c} value={c}>
                      {trClassification(c, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            <FormField
              id="projectStartDate"
              label={isBg ? 'Начална дата на проекта' : 'Project Start Date'}
              hint={isBg ? 'ГГГГ-ММ-ДД' : 'YYYY-MM-DD'}
              error={translateFormError(errors.projectStartDate?.message, lang)}
            >
              <Input
                id="projectStartDate"
                type="date"
                className="font-mono tabular-nums"
                aria-invalid={Boolean(errors.projectStartDate)}
                {...register('projectStartDate')}
              />
            </FormField>

            <FormField
              id="projectEndDate"
              label={isBg ? 'Крайна дата на проекта' : 'Project End Date'}
              hint={isBg ? 'ГГГГ-ММ-ДД' : 'YYYY-MM-DD'}
              error={translateFormError(errors.projectEndDate?.message, lang)}
            >
              <Input
                id="projectEndDate"
                type="date"
                className="font-mono tabular-nums"
                aria-invalid={Boolean(errors.projectEndDate)}
                {...register('projectEndDate')}
              />
            </FormField>
          </div>

          <FormField
            id="projectDescription"
            label={isBg ? 'Описание на проекта' : 'Project Description'}
            hint={isBg ? 'По избор · Макс. 4 000 знака' : 'Optional · Max 4,000 chars'}
            error={translateFormError(errors.projectDescription?.message, lang)}
          >
            <Textarea
              id="projectDescription"
              rows={3}
              maxLength={4000}
              placeholder={
                isBg
                  ? 'Обобщете целта на ангажимента, целевата среда и общия контекст...'
                  : 'Summarize the engagement purpose, target environment, and high-level context...'
              }
              {...register('projectDescription')}
            />
          </FormField>

          <FormField
            id="executiveSummary"
            label={isBg ? 'Резюме за ръководството' : 'Executive Summary'}
            hint={isBg ? 'По избор · Включва се в Раздел 3' : 'Optional · Appears in Section 3'}
            error={translateFormError(errors.executiveSummary?.message, lang)}
          >
            <Textarea
              id="executiveSummary"
              rows={3}
              maxLength={4000}
              placeholder={
                isBg
                  ? 'Управленски преглед на обхвата на оценката, границите на оторизацията и бизнес риска...'
                  : 'Executive-level overview of assessment scope, authority boundaries, and business risk context...'
              }
              {...register('executiveSummary')}
            />
          </FormField>

          <div className="flex items-center justify-end pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <Button type="submit">
              {isBg ? 'Запази и продължи към Обхват' : 'Save & Continue to Scope'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
