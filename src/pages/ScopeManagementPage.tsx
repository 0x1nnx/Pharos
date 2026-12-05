import { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Search, Trash2 } from 'lucide-react';
import { useOpenROE } from '../context/OpenROEContext';
import { makeLocalId } from '../data/defaultEngagement';
import { getEffectiveScopeMatrixStatus } from '../data/defaultGovernance';
import { getTranslations } from '../data/i18n';
import {
  displayLocalized,
  trAssetAuthStatus,
  trPlatformAssetType,
  trScopeClassification,
  translateFormError,
} from '../data/i18nEnums';
import { trScopeMatrixStatus } from '../data/i18nGovernance';
import { evaluateEngagementIntegrity } from '../services/integrityService';
import { SCOPE_MATRIX_STATUSES, type ScopeMatrixStatus } from '../types/governance';
import {
  PLATFORM_ASSET_TYPES,
  SCOPE_CLASSIFICATIONS,
  type PlatformAssetType,
  type ScopeAsset,
  type ScopeClassification,
} from '../types/platform';
import { AUTHORIZATION_STATUSES, type AuthorizationStatus } from '../types/roe';
import { validateAssetIdentifier } from '../utils/networkValidators';
import { sanitizeSingleLine } from '../utils/sanitization';
import { NoEngagementPrompt } from '../components/layout/NoEngagementPrompt';
import { FormField } from '../components/forms/FormField';
import { Alert } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';

export function ScopeManagementPage() {
  const { activeEngagement, setScopeAssets, updateScopeAssetMatrix, setActiveSection, settings } =
    useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';
  const t = getTranslations(lang);

  const [assetType, setAssetType] = useState<PlatformAssetType>('CIDR Range');
  const [identifier, setIdentifier] = useState('');
  const [classification, setClassification] = useState<ScopeClassification>('In Scope');
  const [authStatus, setAuthStatus] = useState<AuthorizationStatus>('Pending Written Approval');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [filterClass, setFilterClass] = useState<'All' | ScopeClassification>('All');
  const [search, setSearch] = useState('');

  const integrity = useMemo(
    () => (activeEngagement ? evaluateEngagementIntegrity(activeEngagement, lang) : null),
    [activeEngagement, lang]
  );

  if (!activeEngagement) {
    return (
      <NoEngagementPrompt
        moduleName={t.layout.navItems['scope-management']}
        description={t.modules.scopeNoEngDesc}
      />
    );
  }

  const handleAddAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = sanitizeSingleLine(identifier, 300);
    const check = validateAssetIdentifier(assetType, cleanId);
    if (!check.valid) {
      setError(
        translateFormError(check.error, lang) ??
          (isBg ? 'Невалиден идентификатор на актив.' : 'Invalid asset identifier.')
      );
      return;
    }

    setError(null);
    const nextCode = `AST-${String(activeEngagement.scopeAssets.length + 1).padStart(3, '0')}`;
    const newAsset: ScopeAsset = {
      id: makeLocalId('ast'),
      assetCode: nextCode,
      assetType,
      identifier: cleanId,
      description: sanitizeSingleLine(description, 500),
      authorizationStatus:
        classification === 'Pending Authorization' ? 'Pending Written Approval' : authStatus,
      classification,
      notes: sanitizeSingleLine(notes, 500),
      matrixStatus: classification === 'Out of Scope' ? 'Not Authorized' : 'Pending',
    };

    setScopeAssets(activeEngagement.id, [...activeEngagement.scopeAssets, newAsset]);
    setIdentifier('');
    setDescription('');
    setNotes('');
  };

  const updateAssetClassification = (id: string, nextClass: ScopeClassification) => {
    setScopeAssets(
      activeEngagement.id,
      activeEngagement.scopeAssets.map((a) =>
        a.id === id
          ? {
              ...a,
              classification: nextClass,
              authorizationStatus:
                nextClass === 'Pending Authorization'
                  ? 'Pending Written Approval'
                  : a.authorizationStatus,
            }
          : a
      )
    );
  };

  const removeAsset = (id: string) => {
    setScopeAssets(
      activeEngagement.id,
      activeEngagement.scopeAssets.filter((a) => a.id !== id)
    );
  };

  const filtered = activeEngagement.scopeAssets.filter((a) => {
    if (filterClass !== 'All' && a.classification !== filterClass) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.identifier.toLowerCase().includes(q) ||
      a.assetType.toLowerCase().includes(q) ||
      trPlatformAssetType(a.assetType, lang).toLowerCase().includes(q) ||
      a.assetCode.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q)
    );
  });

  const scopeIssues = integrity?.issues.filter((i) => i.module === 'Scope') ?? [];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-zinc-900 dark:text-[#F4F4F5]">
            {t.modules.scopeTitle(activeEngagement.engagementCode)}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-1">
            {isBg
              ? `Документирайте оторизирани цели, чакащи активи и изрични изключения за ${activeEngagement.projectName}. Проверките на формата се изпълняват офлайн без мрежови сканирания или DNS заявки.`
              : `Document authorized targets, pending assets, and explicit exclusions for ${activeEngagement.projectName}. Format checks run offline with zero network scans or DNS lookups.`}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setActiveSection('authorization-governance')}
        >
          {isBg ? 'Матрица на оторизацията' : 'Open Scope Auth Matrix'}
        </Button>
      </div>

      {scopeIssues.length > 0 && (
        <Alert variant="destructive">
          <div className="flex items-start gap-2.5 text-xs">
            <AlertTriangle className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-sm">
                {isBg ? 'Сигнали за цялост на обхвата' : 'Scope Integrity Alerts'}
              </p>
              <ul className="list-disc pl-4 space-y-0.5">
                {scopeIssues.map((issue) => (
                  <li key={issue.id}>{issue.message}</li>
                ))}
              </ul>
            </div>
          </div>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{isBg ? 'Добавяне на актив в обхвата' : 'Add Scope Asset'}</CardTitle>
          <CardDescription>
            {isBg
              ? 'Статусът по подразбиране е „Чака писмено одобрение“ — никога не оторизирайте активи автоматично без изрично потвърждение от клиента.'
              : 'Default authorization status is Pending Written Approval — never automatically authorize assets without explicit client confirmation.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddAsset} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <FormField id="sm-type" label={isBg ? 'Тип актив' : 'Asset Type'} required>
                <Select
                  id="sm-type"
                  value={assetType}
                  onChange={(e) => {
                    setAssetType(e.target.value as PlatformAssetType);
                    setError(null);
                  }}
                >
                  {PLATFORM_ASSET_TYPES.map((pat) => (
                    <option key={pat} value={pat}>
                      {trPlatformAssetType(pat, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="sm-id"
                label={isBg ? 'Идентификатор' : 'Identifier'}
                required
                error={error ?? undefined}
              >
                <Input
                  id="sm-id"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="font-mono text-xs"
                  placeholder={
                    isBg
                      ? 'напр. 10.20.0.0/16 или https://api.example.com'
                      : 'e.g. 10.20.0.0/16 or https://api.example.com'
                  }
                  maxLength={300}
                />
              </FormField>

              <FormField
                id="sm-class"
                label={isBg ? 'Класификация в обхвата' : 'Scope Classification'}
                required
              >
                <Select
                  id="sm-class"
                  value={classification}
                  onChange={(e) => setClassification(e.target.value as ScopeClassification)}
                >
                  {SCOPE_CLASSIFICATIONS.map((c) => (
                    <option key={c} value={c}>
                      {trScopeClassification(c, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="sm-auth"
                label={isBg ? 'Статус на оторизация' : 'Authorization Status'}
                required
              >
                <Select
                  id="sm-auth"
                  value={authStatus}
                  onChange={(e) => setAuthStatus(e.target.value as AuthorizationStatus)}
                >
                  {AUTHORIZATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {trAssetAuthStatus(s, lang)}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <FormField
                id="sm-desc"
                label={
                  isBg ? 'Описание / Причина за изключване' : 'Description / Exclusion Reason'
                }
              >
                <Input
                  id="sm-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isBg
                      ? 'напр. API шлюз за клиентски портал'
                      : 'e.g. Customer Portal API Gateway'
                  }
                  maxLength={500}
                />
              </FormField>
              <FormField id="sm-notes" label={isBg ? 'Бележки' : 'Notes'}>
                <Input
                  id="sm-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    isBg
                      ? 'напр. Тестови акаунти предоставени чрез криптиран трезор'
                      : 'e.g. Test accounts provided via encrypted vault'
                  }
                  maxLength={500}
                />
              </FormField>
            </div>

            <div className="flex justify-end">
              <Button type="submit">
                <Plus className="h-4 w-4" />
                {isBg ? 'Добави актив в обхвата' : 'Add Asset to Scope'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>
                {isBg
                  ? `Регистър на обхвата (${activeEngagement.scopeAssets.length})`
                  : `Scope Register (${activeEngagement.scopeAssets.length})`}
              </CardTitle>
              <CardDescription>
                {isBg
                  ? 'Синхронизира се автоматично с ROE генератора и докладите за тестване за проникване.'
                  : 'Synchronized automatically with the ROE Generator and Penetration Testing Reports.'}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-[#1B1B1F] p-1 text-xs">
                {(['All', ...SCOPE_CLASSIFICATIONS] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterClass(tab)}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                      filterClass === tab
                        ? 'bg-[#7E22CE] text-white font-medium'
                        : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {tab === 'All'
                      ? isBg
                        ? 'Всички'
                        : 'All'
                      : trScopeClassification(tab, lang)}
                  </button>
                ))}
              </div>
              <div className="relative w-56">
                <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isBg ? 'Търсене в обхвата...' : 'Search scope...'}
                  className="pl-8 h-8 text-xs"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-[#A1A1AA] py-8 text-center">
              {isBg
                ? 'Няма записи в обхвата, отговарящи на текущия филтър.'
                : 'No scope entries match the current filter.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-[#A1A1AA]">
                  <tr>
                    <th className="py-2.5 pr-3 font-medium">
                      {isBg ? 'Код' : 'Asset ID'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Тип' : 'Type'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Идентификатор' : 'Identifier'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Класификация' : 'Classification'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Оторизация' : 'Authorization'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Статус в матрицата' : 'Matrix Status'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Документ реф.' : 'Auth Doc Ref'}
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      {isBg ? 'Описание' : 'Description'}
                    </th>
                    <th className="py-2.5 pl-3 font-medium text-right">
                      {isBg ? 'Действие' : 'Action'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filtered.map((asset) => {
                    const matrixStatus = getEffectiveScopeMatrixStatus(asset);
                    return (
                      <tr key={asset.id} className="hover:bg-zinc-50 dark:hover:bg-[#1B1B1F]">
                        <td className="py-2.5 pr-3 font-mono text-zinc-500 dark:text-[#A1A1AA] whitespace-nowrap">
                          {asset.assetCode}
                        </td>
                        <td className="py-2.5 px-3 text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                          {trPlatformAssetType(asset.assetType, lang)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#7E22CE] dark:text-[#C084FC] break-all">
                          {asset.identifier}
                        </td>
                        <td className="py-2.5 px-3">
                          <Select
                            aria-label={
                              isBg
                                ? `Класификация за ${asset.identifier}`
                                : `Classification for ${asset.identifier}`
                            }
                            value={asset.classification}
                            onChange={(e) =>
                              updateAssetClassification(asset.id, e.target.value as ScopeClassification)
                            }
                            className="h-8 text-xs min-w-[165px]"
                          >
                            {SCOPE_CLASSIFICATIONS.map((c) => (
                              <option key={c} value={c}>
                                {trScopeClassification(c, lang)}
                              </option>
                            ))}
                          </Select>
                        </td>
                        <td className="py-2.5 px-3 text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                          {trAssetAuthStatus(asset.authorizationStatus, lang)}
                        </td>
                        <td className="py-2.5 px-3">
                          <Select
                            aria-label={
                              isBg
                                ? `Матричен статус за ${asset.identifier}`
                                : `Matrix status for ${asset.identifier}`
                            }
                            value={matrixStatus}
                            onChange={(e) =>
                              updateScopeAssetMatrix(activeEngagement.id, asset.id, {
                                matrixStatus: e.target.value as ScopeMatrixStatus,
                              })
                            }
                            className="h-8 text-xs min-w-[150px]"
                          >
                            {SCOPE_MATRIX_STATUSES.map((ms) => (
                              <option key={ms} value={ms}>
                                {trScopeMatrixStatus(ms, lang)}
                              </option>
                            ))}
                          </Select>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                          {asset.authorizationDocRef?.trim() || (isBg ? 'Не е посочен' : 'Not Specified')}
                        </td>
                        <td className="py-2.5 px-3 text-zinc-500 dark:text-[#A1A1AA] max-w-xs truncate">
                          {displayLocalized(asset.description, lang)}
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-zinc-500 dark:text-zinc-400 hover:text-[#EF4444]"
                            aria-label={
                              isBg
                                ? `Премахни актив ${asset.identifier}`
                                : `Remove asset ${asset.identifier}`
                            }
                            onClick={() => removeAsset(asset.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
