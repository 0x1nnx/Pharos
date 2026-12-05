import { AlertTriangle, Network } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEffectiveScopeMatrixStatus } from '../../data/defaultGovernance';
import { trPlatformAssetType, trScopeClassification } from '../../data/i18nEnums';
import { trScopeMatrixStatus } from '../../data/i18nGovernance';
import { SCOPE_MATRIX_STATUSES, type ScopeMatrixStatus } from '../../types/governance';
import type { Engagement } from '../../types/platform';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Select } from '../ui/select';

function matrixBadgeClass(status: ScopeMatrixStatus): string {
  switch (status) {
    case 'Authorized':
      return 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300';
    case 'Restricted':
      return 'border-[#7E22CE]/40 bg-[#7E22CE]/12 text-[#7E22CE] dark:text-[#C084FC]';
    case 'Pending':
      return 'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300';
    case 'Not Authorized':
    case 'Expired':
    case 'Revoked':
      return 'border-[#EF4444]/40 bg-[#B91C1C]/12 text-[#B91C1C] dark:text-red-300';
  }
}

export function ScopeMatrixTab({ engagement }: { engagement: Engagement }) {
  const { updateScopeAssetMatrix, setActiveSection, settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';

  const assets = engagement.scopeAssets;

  const missingDocRefCount = assets.filter((a) => {
    const st = getEffectiveScopeMatrixStatus(a);
    return (st === 'Authorized' || st === 'Restricted') && !a.authorizationDocRef?.trim();
  }).length;

  const conflictCount = assets.filter((a) => {
    const st = getEffectiveScopeMatrixStatus(a);
    return a.classification === 'Out of Scope' && (st === 'Authorized' || st === 'Restricted');
  }).length;

  return (
    <div className="space-y-6">
      <Alert variant="warning">
        <div className="flex items-start gap-2.5 text-xs">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              {isBg
                ? 'Единен източник на данни за обхвата и изрична оторизация'
                : 'Single-Source Scope Matrix · Never Auto-Authorized'}
            </p>
            <p className="mt-0.5 text-zinc-700 dark:text-zinc-300">
              {isBg
                ? 'Добавянето на актив в обхвата НИКОГА не го прави „Оторизиран“ автоматично. Всеки актив изисква изричен статус и препратка към документ за оторизация.'
                : 'Listing an asset in Scope Management never marks it Authorized automatically. Every authorized or restricted asset requires an explicit Authorization Document Reference.'}
            </p>
          </div>
        </div>
      </Alert>

      {(missingDocRefCount > 0 || conflictCount > 0) && (
        <Alert variant="destructive">
          <div className="text-xs space-y-1">
            {missingDocRefCount > 0 && (
              <p>
                {isBg
                  ? `${missingDocRefCount} актив(а) са маркирани като Оторизирани/Ограничени без препратка към документ за оторизация.`
                  : `${missingDocRefCount} asset(s) are marked Authorized/Restricted without an Authorization Document Reference.`}
              </p>
            )}
            {conflictCount > 0 && (
              <p>
                {isBg
                  ? `${conflictCount} актив(а) са класифицирани „Извън обхвата“, но имат оторизиран статус в матрицата.`
                  : `${conflictCount} asset(s) are Out of Scope yet marked Authorized/Restricted in the matrix.`}
              </p>
            )}
          </div>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Network className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC]" />
                {isBg
                  ? `Матрица за оторизация на обхвата (${assets.length})`
                  : `Scope Authorization Matrix (${assets.length})`}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? 'Синхронизира се директно с Управление на обхвата, ROE генератора и Приложението за обхват.'
                  : 'Single source of truth synchronized directly with Scope Management, ROE Scope, and the Scope Authorization Annex.'}
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveSection('scope-management')}
            >
              {isBg ? 'Добави / премахни активи →' : 'Manage Scope Assets →'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {assets.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center space-y-3">
              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                {isBg
                  ? 'Все още няма дефинирани активи в обхвата за този ангажимент.'
                  : 'No scope assets defined yet for this engagement.'}
              </p>
              <Button type="button" size="sm" onClick={() => setActiveSection('scope-management')}>
                {isBg ? 'Отвори Управление на обхвата' : 'Go to Scope Management'}
              </Button>
            </div>
          ) : (
            assets.map((asset) => {
              const effectiveStatus = getEffectiveScopeMatrixStatus(asset);
              return (
                <div
                  key={asset.id}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#7E22CE] dark:text-[#C084FC]">
                        {asset.assetCode}
                      </span>
                      <span className="font-mono text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5] break-all">
                        {asset.identifier}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-[#A1A1AA]">
                        ({trPlatformAssetType(asset.assetType, lang)} ·{' '}
                        {trScopeClassification(asset.classification, lang)})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${matrixBadgeClass(
                          effectiveStatus
                        )}`}
                      >
                        {trScopeMatrixStatus(effectiveStatus, lang)}
                      </span>
                      <Select
                        aria-label={
                          isBg
                            ? `Статус в матрицата за ${asset.identifier}`
                            : `Matrix status for ${asset.identifier}`
                        }
                        value={effectiveStatus}
                        onChange={(e) =>
                          updateScopeAssetMatrix(engagement.id, asset.id, {
                            matrixStatus: e.target.value as ScopeMatrixStatus,
                          })
                        }
                        className="h-8 text-xs w-44"
                      >
                        {SCOPE_MATRIX_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {trScopeMatrixStatus(st, lang)}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                        {isBg ? 'Организация собственик' : 'Owner Organization'}
                      </label>
                      <Input
                        value={asset.ownerOrganization ?? ''}
                        onChange={(e) =>
                          updateScopeAssetMatrix(engagement.id, asset.id, {
                            ownerOrganization: e.target.value,
                          })
                        }
                        placeholder={engagement.clientOrganization || 'Owner Entity'}
                        className="h-8 text-xs"
                        maxLength={160}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                        {isBg ? 'Източник на оторизация' : 'Authorization Source'}
                      </label>
                      <Input
                        value={asset.authorizationSource ?? ''}
                        onChange={(e) =>
                          updateScopeAssetMatrix(engagement.id, asset.id, {
                            authorizationSource: e.target.value,
                          })
                        }
                        placeholder={isBg ? 'напр. CISO / Управител' : 'e.g. Client CISO'}
                        className="h-8 text-xs"
                        maxLength={160}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                        {isBg ? 'Референтен документ' : 'Authorization Doc Reference'}
                      </label>
                      <Input
                        value={asset.authorizationDocRef ?? ''}
                        onChange={(e) =>
                          updateScopeAssetMatrix(engagement.id, asset.id, {
                            authorizationDocRef: e.target.value,
                          })
                        }
                        placeholder="e.g. AUTH-DOC-01 / SOW-§3"
                        className="h-8 text-xs font-mono"
                        maxLength={160}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                        {isBg ? 'Допълнителни изисквания' : 'Additional Approval Req'}
                      </label>
                      <Input
                        value={asset.additionalApprovalReq ?? ''}
                        onChange={(e) =>
                          updateScopeAssetMatrix(engagement.id, asset.id, {
                            additionalApprovalReq: e.target.value,
                          })
                        }
                        placeholder={isBg ? 'напр. Прозорец 22:00-04:00' : 'e.g. Outage window sign-off'}
                        className="h-8 text-xs"
                        maxLength={200}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                        {isBg ? 'Разрешени дейности' : 'Permitted Activities'}
                      </label>
                      <Input
                        value={asset.permittedActivities ?? ''}
                        onChange={(e) =>
                          updateScopeAssetMatrix(engagement.id, asset.id, {
                            permittedActivities: e.target.value,
                          })
                        }
                        placeholder={isBg ? 'напр. Пасивно + OWASP WSTG' : 'e.g. OWASP WSTG checks'}
                        className="h-8 text-xs"
                        maxLength={300}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                        {isBg ? 'Забранени дейности' : 'Prohibited Activities'}
                      </label>
                      <Input
                        value={asset.prohibitedActivities ?? ''}
                        onChange={(e) =>
                          updateScopeAssetMatrix(engagement.id, asset.id, {
                            prohibitedActivities: e.target.value,
                          })
                        }
                        placeholder={isBg ? 'напр. Без DoS / Brute Force' : 'e.g. No DoS / Load testing'}
                        className="h-8 text-xs"
                        maxLength={300}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                        {isBg ? 'Валиден от / до' : 'Validity Period (Start / End)'}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <Input
                          type="date"
                          value={asset.validityStart ?? ''}
                          onChange={(e) =>
                            updateScopeAssetMatrix(engagement.id, asset.id, {
                              validityStart: e.target.value,
                            })
                          }
                          className="h-8 text-[11px] font-mono"
                        />
                        <Input
                          type="date"
                          value={asset.validityEnd ?? ''}
                          onChange={(e) =>
                            updateScopeAssetMatrix(engagement.id, asset.id, {
                              validityEnd: e.target.value,
                            })
                          }
                          className="h-8 text-[11px] font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-500 dark:text-[#A1A1AA] mb-1">
                        {isBg ? 'Зависимост от трета страна' : 'Third-Party Dependency'}
                      </label>
                      <div className="space-y-1.5">
                        <Input
                          value={asset.thirdPartyDependency ?? ''}
                          onChange={(e) =>
                            updateScopeAssetMatrix(engagement.id, asset.id, {
                              thirdPartyDependency: e.target.value,
                            })
                          }
                          placeholder={isBg ? 'напр. AWS / Cloudflare' : 'e.g. AWS / SaaS Vendor'}
                          className="h-8 text-xs"
                          maxLength={160}
                        />
                        {asset.thirdPartyDependency?.trim() && (
                          <label className="flex items-center gap-1.5 text-[11px] text-zinc-700 dark:text-zinc-300 cursor-pointer">
                            <Checkbox
                              checked={asset.thirdPartyApproved === true}
                              onCheckedChange={(s) =>
                                updateScopeAssetMatrix(engagement.id, asset.id, {
                                  thirdPartyApproved: s === true,
                                })
                              }
                            />
                            <span>
                              {isBg
                                ? 'Разрешение от третата страна е потвърдено'
                                : 'Third-party permission approved'}
                            </span>
                          </label>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
