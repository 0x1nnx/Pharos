import { AlertTriangle, ShieldQuestion } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import {
  getEngagementGovernance,
  getLocalizedAuthorityQuestion,
} from '../../data/defaultGovernance';
import { trGovAssurance } from '../../data/i18nGovernance';
import {
  AUTHORITY_ASSURANCE_LEVELS,
  type AuthorityAssuranceLevel,
} from '../../types/governance';
import type { Engagement } from '../../types/platform';
import { Alert } from '../ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Textarea } from '../ui/textarea';

export function AuthorityVerificationTab({ engagement }: { engagement: Engagement }) {
  const { updateAuthorityVerificationItem, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const gov = getEngagementGovernance(engagement);

  const verifiedCount = gov.authorityVerification.filter(
    (item) =>
      item.checked &&
      (item.assuranceLevel === 'Documented information' ||
        item.assuranceLevel === 'Independently verified information')
  ).length;

  return (
    <div className="space-y-6">
      <Alert variant="warning">
        <div className="flex items-start gap-2.5 text-xs">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              {isBg
                ? 'Ръчна проверка на собствеността и правомощията'
                : 'No Automated Ownership or Authority Verification'}
            </p>
            <p className="mt-0.5 text-zinc-700 dark:text-zinc-300">
              {isBg
                ? 'Pharos не проверява автоматично домейн собственост, облачни акаунти или фирмени пълномощия. Разграничавайте ясно самодекларирана, документирана и независимо проверена информация.'
                : 'Pharos never assumes asset ownership or representative authority automatically. Explicitly classify each item as Unverified, Self-declared, Documented, or Independently verified information.'}
            </p>
          </div>
        </div>
      </Alert>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldQuestion className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg
                  ? 'Проверка на правомощия и собственост'
                  : 'Authority & Ownership Verification Checklist'}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? 'Документирайте собствеността върху целевите активи, правомощията за одобрение, облачните разрешения и дъщерните дружества.'
                  : 'Document asset ownership/control, signatory authority, third-party assets, cloud provider permissions, subsidiaries, and supporting records.'}
              </CardDescription>
            </div>
            <span className="font-mono text-xs font-semibold text-[#7E22CE] dark:text-[#C084FC]">
              {verifiedCount} / {gov.authorityVerification.length}{' '}
              {isBg ? 'документирани / проверени' : 'documented / verified'}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {gov.authorityVerification.map((item, idx) => {
            const q = getLocalizedAuthorityQuestion(item.questionKey, lang);
            return (
              <div
                key={item.id}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <Checkbox
                      checked={item.checked}
                      onCheckedChange={(s) =>
                        updateAuthorityVerificationItem(engagement.id, item.id, {
                          checked: s === true,
                        })
                      }
                    />
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5]">
                        {idx + 1}. {q.question}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-0.5">{q.hint}</p>
                    </div>
                  </label>
                  <div className="w-full md:w-64 shrink-0">
                    <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                      {isBg ? 'Ниво на увереност' : 'Information Assurance Level'}
                    </label>
                    <Select
                      aria-label={isBg ? `Ниво на увереност за ${q.question}` : `Assurance for ${q.question}`}
                      value={item.assuranceLevel}
                      onChange={(e) =>
                        updateAuthorityVerificationItem(engagement.id, item.id, {
                          assuranceLevel: e.target.value as AuthorityAssuranceLevel,
                        })
                      }
                      className="h-8 text-xs"
                    >
                      {AUTHORITY_ASSURANCE_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {trGovAssurance(lvl, lang)}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                      {isBg
                        ? 'Идентифициран собственик / Одобряващ'
                        : 'Identified Owner / Approver / Detail'}
                    </label>
                    <Input
                      value={item.ownerOrApprover}
                      onChange={(e) =>
                        updateAuthorityVerificationItem(engagement.id, item.id, {
                          ownerOrApprover: e.target.value,
                        })
                      }
                      placeholder={
                        isBg
                          ? 'напр. Клиент АД / CISO Иван Иванов'
                          : 'e.g. Client Corp / Jane Doe (CISO)'
                      }
                      className="h-8 text-xs"
                      maxLength={200}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                      {isBg ? 'Препратка към документ / доказателство' : 'Evidence Reference'}
                    </label>
                    <Input
                      value={item.evidenceReference}
                      onChange={(e) =>
                        updateAuthorityVerificationItem(engagement.id, item.id, {
                          evidenceReference: e.target.value,
                        })
                      }
                      placeholder={
                        isBg
                          ? 'напр. AUTH-DOC-01, AEV-001'
                          : 'e.g. AUTH-DOC-01, SOW Section 2'
                      }
                      className="h-8 text-xs font-mono"
                      maxLength={200}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                      {isBg ? 'Бележки на проверяващия' : 'Reviewer Notes'}
                    </label>
                    <Textarea
                      rows={1}
                      value={item.reviewerNotes}
                      onChange={(e) =>
                        updateAuthorityVerificationItem(engagement.id, item.id, {
                          reviewerNotes: e.target.value,
                        })
                      }
                      className="text-xs min-h-[32px]"
                      maxLength={500}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
