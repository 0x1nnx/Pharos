import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Plus, Search, ShieldOff, Trash2 } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import {
  displayLocalized,
  trAssetAuthStatus,
  trRoeAssetType,
  translateFormError,
} from '../../data/i18nEnums';
import { outOfScopeEntrySchema, scopeEntrySchema } from '../../schemas/scope.schema';
import {
  ASSET_TYPES,
  AUTHORIZATION_STATUSES,
  type AssetType,
  type AuthorizationStatus,
  type OutOfScopeEntry,
  type ScopeData,
  type ScopeEntry,
} from '../../types/roe';
import { doScopeIdentifiersConflict } from '../../utils/networkValidators';
import { cryptoRandomSuffix, sanitizeSingleLine } from '../../utils/sanitization';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { FormField } from './FormField';

interface ScopeDefinitionFormProps {
  value: ScopeData;
  onChange: (updated: ScopeData) => void;
  onPrev: () => void;
  onNext: () => void;
}

function makeId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `id-${Date.now()}-${cryptoRandomSuffix(4)}`;
}

export function ScopeDefinitionForm({ value, onChange, onPrev, onNext }: ScopeDefinitionFormProps) {
  const { settings } = useOpenROE();
  const lang = settings.language;
  const isBg = lang === 'bg';

  const [searchQuery, setSearchQuery] = useState('');

  // In-Scope builder state
  const [inType, setInType] = useState<AssetType>('CIDR Network');
  const [inIdentifier, setInIdentifier] = useState('');
  const [inStatus, setInStatus] = useState<AuthorizationStatus>('Authorized');
  const [inDescription, setInDescription] = useState('');
  const [inNotes, setInNotes] = useState('');
  const [inError, setInError] = useState<string | null>(null);

  // Out-of-Scope builder state
  const [outType, setOutType] = useState<AssetType>('IP Address');
  const [outIdentifier, setOutIdentifier] = useState('');
  const [outReason, setOutReason] = useState('');
  const [outNotes, setOutNotes] = useState('');
  const [outError, setOutError] = useState<string | null>(null);

  const conflicts = useMemo(() => {
    const pairs: Array<{ inId: string; outId: string }> = [];
    for (const item of value.inScope) {
      for (const excluded of value.outOfScope) {
        if (doScopeIdentifiersConflict(item.assetIdentifier, excluded.assetIdentifier)) {
          pairs.push({ inId: item.assetIdentifier, outId: excluded.assetIdentifier });
        }
      }
    }
    return pairs;
  }, [value.inScope, value.outOfScope]);

  const handleAddInScope = (e: React.FormEvent) => {
    e.preventDefault();
    const candidate: ScopeEntry = {
      id: makeId(),
      assetType: inType,
      assetIdentifier: sanitizeSingleLine(inIdentifier, 300),
      description: sanitizeSingleLine(inDescription, 500),
      authorizationStatus: inStatus,
      notes: sanitizeSingleLine(inNotes, 500),
    };

    const parsed = scopeEntrySchema.safeParse(candidate);
    if (!parsed.success) {
      const rawMsg = parsed.error.issues[0]?.message;
      setInError(
        rawMsg
          ? translateFormError(rawMsg, lang) ?? rawMsg
          : isBg
          ? 'Невалиден запис в обхвата.'
          : 'Invalid scope entry.'
      );
      return;
    }

    setInError(null);
    onChange({
      ...value,
      inScope: [...value.inScope, parsed.data],
    });
    setInIdentifier('');
    setInDescription('');
    setInNotes('');
  };

  const handleAddOutOfScope = (e: React.FormEvent) => {
    e.preventDefault();
    const candidate: OutOfScopeEntry = {
      id: makeId(),
      assetType: outType,
      assetIdentifier: sanitizeSingleLine(outIdentifier, 300),
      reason: sanitizeSingleLine(outReason, 500),
      notes: sanitizeSingleLine(outNotes, 500),
    };

    const parsed = outOfScopeEntrySchema.safeParse(candidate);
    if (!parsed.success) {
      const rawMsg = parsed.error.issues[0]?.message;
      setOutError(
        rawMsg
          ? translateFormError(rawMsg, lang) ?? rawMsg
          : isBg
          ? 'Невалиден запис извън обхвата.'
          : 'Invalid out-of-scope entry.'
      );
      return;
    }

    setOutError(null);
    onChange({
      ...value,
      outOfScope: [...value.outOfScope, parsed.data],
    });
    setOutIdentifier('');
    setOutReason('');
    setOutNotes('');
  };

  const removeInScope = (id: string) => {
    onChange({
      ...value,
      inScope: value.inScope.filter((entry) => entry.id !== id),
    });
  };

  const removeOutOfScope = (id: string) => {
    onChange({
      ...value,
      outOfScope: value.outOfScope.filter((entry) => entry.id !== id),
    });
  };

  const updateInScopeStatus = (id: string, status: AuthorizationStatus) => {
    onChange({
      ...value,
      inScope: value.inScope.map((entry) =>
        entry.id === id ? { ...entry, authorizationStatus: status } : entry
      ),
    });
  };

  const filteredInScope = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return value.inScope;
    return value.inScope.filter(
      (i) =>
        i.assetIdentifier.toLowerCase().includes(q) ||
        i.assetType.toLowerCase().includes(q) ||
        trRoeAssetType(i.assetType, lang).toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q)
    );
  }, [value.inScope, searchQuery, lang]);

  const filteredOutOfScope = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return value.outOfScope;
    return value.outOfScope.filter(
      (i) =>
        i.assetIdentifier.toLowerCase().includes(q) ||
        i.assetType.toLowerCase().includes(q) ||
        trRoeAssetType(i.assetType, lang).toLowerCase().includes(q) ||
        i.reason.toLowerCase().includes(q)
    );
  }, [value.outOfScope, searchQuery, lang]);

  const examplePrefix = isBg ? 'напр.' : 'e.g.';

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isBg ? '02. Определяне на обхвата' : '02. Scope Definition'}</CardTitle>
        <CardDescription>
          {isBg
            ? 'Дефинирайте изрично оторизираните целеви активи и изключенията извън обхвата. Валидацията на формата се изпълнява локално без DNS заявки или мрежов трафик.'
            : 'Define explicitly authorized target assets and explicit out-of-scope exclusions. Format validation runs locally with zero DNS lookups or network requests.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {conflicts.length > 0 && (
          <Alert variant="destructive">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
              <div className="space-y-1">
                <p className="font-semibold">
                  {isBg ? 'Открит е конфликт в обхвата' : 'Scope Conflict Detected'}
                </p>
                <ul className="list-disc pl-4 text-xs space-y-0.5">
                  {conflicts.map((c, idx) => (
                    <li key={idx}>
                      {isBg ? (
                        <>
                          Активът в обхвата <span className="font-mono">{c.inId}</span> се припокрива
                          или съвпада с изключения актив <span className="font-mono">{c.outId}</span>.
                        </>
                      ) : (
                        <>
                          In-scope <span className="font-mono">{c.inId}</span> overlaps or matches
                          out-of-scope <span className="font-mono">{c.outId}</span>.
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Alert>
        )}

        <Tabs defaultValue="in-scope">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="in-scope">
                {isBg
                  ? `Оторизиран обхват (${value.inScope.length})`
                  : `Authorized Scope (${value.inScope.length})`}
              </TabsTrigger>
              <TabsTrigger value="out-of-scope">
                {isBg
                  ? `Извън обхвата (${value.outOfScope.length})`
                  : `Out of Scope (${value.outOfScope.length})`}
              </TabsTrigger>
            </TabsList>

            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isBg ? 'Филтрирай записите в обхвата...' : 'Filter scope entries...'}
                aria-label={isBg ? 'Филтрирай записите в обхвата' : 'Filter scope entries'}
                className="pl-9 h-9 text-xs"
              />
            </div>
          </div>

          <TabsContent value="in-scope" className="space-y-5">
            <form
              onSubmit={handleAddInScope}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <FormField id="inType" label={isBg ? 'Тип актив' : 'Asset Type'} required>
                  <Select
                    id="inType"
                    value={inType}
                    onChange={(e) => {
                      setInType(e.target.value as AssetType);
                      setInError(null);
                    }}
                  >
                    {ASSET_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {trRoeAssetType(t, lang)}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <FormField
                  id="inIdentifier"
                  label={isBg ? 'Идентификатор на актива' : 'Asset Identifier'}
                  required
                  error={inError ?? undefined}
                >
                  <Input
                    id="inIdentifier"
                    value={inIdentifier}
                    onChange={(e) => setInIdentifier(e.target.value)}
                    placeholder={
                      inType === 'CIDR Network'
                        ? `${examplePrefix} 10.20.0.0/16`
                        : inType === 'IP Address'
                        ? `${examplePrefix} 203.0.113.15`
                        : inType === 'IP Range'
                        ? `${examplePrefix} 192.168.10.1-192.168.10.50`
                        : inType === 'URL' || inType === 'Web Application'
                        ? `${examplePrefix} https://portal.example.com`
                        : `${examplePrefix} example.com`
                    }
                    className="font-mono text-xs"
                    maxLength={300}
                  />
                </FormField>

                <FormField
                  id="inStatus"
                  label={isBg ? 'Статус на оторизация' : 'Authorization Status'}
                  required
                >
                  <Select
                    id="inStatus"
                    value={inStatus}
                    onChange={(e) => setInStatus(e.target.value as AuthorizationStatus)}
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
                  id="inDescription"
                  label={isBg ? 'Описание на актива' : 'Asset Description'}
                  hint={isBg ? 'По избор' : 'Optional'}
                >
                  <Input
                    id="inDescription"
                    value={inDescription}
                    onChange={(e) => setInDescription(e.target.value)}
                    placeholder={
                      isBg
                        ? 'напр. Продукционен клиентски портал API'
                        : 'e.g. Production Customer Portal API'
                    }
                    maxLength={500}
                  />
                </FormField>
                <FormField
                  id="inNotes"
                  label={isBg ? 'Допълнителни бележки' : 'Additional Notes'}
                  hint={isBg ? 'По избор' : 'Optional'}
                >
                  <Input
                    id="inNotes"
                    value={inNotes}
                    onChange={(e) => setInNotes(e.target.value)}
                    placeholder={
                      isBg
                        ? 'напр. Само тестова среда (staging mirror)'
                        : 'e.g. Staging environment mirror only'
                    }
                    maxLength={500}
                  />
                </FormField>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="secondary" size="sm">
                  <Plus className="h-4 w-4" />
                  {isBg ? 'Добави актив в обхвата' : 'Add In-Scope Asset'}
                </Button>
              </div>
            </form>

            {filteredInScope.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 px-6 py-10 text-center">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-300">
                  {value.inScope.length === 0
                    ? isBg
                      ? 'Все още няма добавени оторизирани цели'
                      : 'No authorized targets added yet'
                    : isBg
                    ? 'Няма записи в обхвата, отговарящи на филтъра'
                    : 'No scope entries match your filter'}
                </p>
                <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-1">
                  {isBg
                    ? 'Добавете IP адреси, CIDR диапазони, домейни или уеб приложения по-горе, за да определите изрично границите на тестване.'
                    : 'Add IP addresses, CIDR ranges, domains, or web applications above to explicitly define testing boundaries.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-zinc-50 dark:bg-[#1B1B1F] border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    <tr>
                      <th className="py-2.5 px-3 font-medium">
                        {isBg ? 'Тип актив' : 'Asset Type'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isBg ? 'Идентификатор' : 'Identifier'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isBg ? 'Оторизация' : 'Authorization'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isBg ? 'Описание / Бележки' : 'Description / Notes'}
                      </th>
                      <th className="py-2.5 px-3 font-medium text-right">
                        {isBg ? 'Действие' : 'Action'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                    {filteredInScope.map((entry) => (
                      <tr key={entry.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                        <td className="py-2.5 px-3 text-xs text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                          {trRoeAssetType(entry.assetType, lang)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-[#7E22CE] dark:text-purple-300 break-all">
                          {entry.assetIdentifier}
                        </td>
                        <td className="py-2.5 px-3">
                          <Select
                            aria-label={
                              isBg
                                ? `Статус на оторизация за ${entry.assetIdentifier}`
                                : `Authorization status for ${entry.assetIdentifier}`
                            }
                            value={entry.authorizationStatus}
                            onChange={(e) =>
                              updateInScopeStatus(entry.id, e.target.value as AuthorizationStatus)
                            }
                            className="h-8 text-xs min-w-[175px]"
                          >
                            {AUTHORIZATION_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {trAssetAuthStatus(s, lang)}
                              </option>
                            ))}
                          </Select>
                        </td>
                        <td className="py-2.5 px-3 text-xs text-zinc-700 dark:text-zinc-300 max-w-xs">
                          <p className="truncate">{displayLocalized(entry.description, lang)}</p>
                          {entry.notes && <p className="text-zinc-500 truncate">{entry.notes}</p>}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
                            aria-label={
                              isBg
                                ? `Премахни ${entry.assetIdentifier}`
                                : `Remove ${entry.assetIdentifier}`
                            }
                            onClick={() => removeInScope(entry.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="out-of-scope" className="space-y-5">
            <form
              onSubmit={handleAddOutOfScope}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormField
                  id="outType"
                  label={isBg ? 'Тип изключен актив' : 'Excluded Asset Type'}
                  required
                >
                  <Select
                    id="outType"
                    value={outType}
                    onChange={(e) => {
                      setOutType(e.target.value as AssetType);
                      setOutError(null);
                    }}
                  >
                    {ASSET_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {trRoeAssetType(t, lang)}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <FormField
                  id="outIdentifier"
                  label={isBg ? 'Идентификатор на изключен актив' : 'Excluded Asset Identifier'}
                  required
                  error={outError ?? undefined}
                >
                  <Input
                    id="outIdentifier"
                    value={outIdentifier}
                    onChange={(e) => setOutIdentifier(e.target.value)}
                    placeholder={
                      isBg
                        ? 'напр. 10.20.99.0/24 или payments.example.com'
                        : 'e.g. 10.20.99.0/24 or payments.example.com'
                    }
                    className="font-mono text-xs"
                    maxLength={300}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <FormField
                  id="outReason"
                  label={isBg ? 'Причина за изключване' : 'Exclusion Reason'}
                  hint={isBg ? 'По избор' : 'Optional'}
                >
                  <Input
                    id="outReason"
                    value={outReason}
                    onChange={(e) => setOutReason(e.target.value)}
                    placeholder={
                      isBg
                        ? 'напр. SaaS услуга на трета страна / PCI-DSS продукция'
                        : 'e.g. Third-party hosted SaaS / PCI-DSS Production Vault'
                    }
                    maxLength={500}
                  />
                </FormField>
                <FormField
                  id="outNotes"
                  label={isBg ? 'Допълнителни бележки' : 'Additional Notes'}
                  hint={isBg ? 'По избор' : 'Optional'}
                >
                  <Input
                    id="outNotes"
                    value={outNotes}
                    onChange={(e) => setOutNotes(e.target.value)}
                    placeholder={
                      isBg
                        ? 'напр. Никога не сканирайте и не насочвайте трафик към тази подмрежа'
                        : 'e.g. Never scan or pivot toward this subnet'
                    }
                    maxLength={500}
                  />
                </FormField>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="secondary" size="sm">
                  <ShieldOff className="h-4 w-4 text-red-400" />
                  {isBg ? 'Добави изключение извън обхвата' : 'Add Out-of-Scope Exclusion'}
                </Button>
              </div>
            </form>

            {filteredOutOfScope.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-800 px-6 py-10 text-center">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-300">
                  {value.outOfScope.length === 0
                    ? isBg
                      ? 'Няма добавени изключения извън обхвата'
                      : 'No out-of-scope exclusions added'
                    : isBg
                    ? 'Няма изключения, отговарящи на филтъра'
                    : 'No exclusions match your filter'}
                </p>
                <p className="text-xs text-zinc-500 dark:text-[#A1A1AA] mt-1">
                  {isBg
                    ? 'Документирайте системи на трети страни, споделена инфраструктура или чувствителни продукционни сегменти, които никога не трябва да се тестват.'
                    : 'Document third-party systems, shared infrastructure, or sensitive production segments that must never be tested.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-zinc-50 dark:bg-[#1B1B1F] border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    <tr>
                      <th className="py-2.5 px-3 font-medium">
                        {isBg ? 'Тип актив' : 'Asset Type'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isBg ? 'Изключен идентификатор' : 'Excluded Identifier'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">
                        {isBg ? 'Причина за изключване' : 'Exclusion Reason'}
                      </th>
                      <th className="py-2.5 px-3 font-medium">{isBg ? 'Бележки' : 'Notes'}</th>
                      <th className="py-2.5 px-3 font-medium text-right">
                        {isBg ? 'Действие' : 'Action'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                    {filteredOutOfScope.map((entry) => (
                      <tr key={entry.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                        <td className="py-2.5 px-3 text-xs text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                          {trRoeAssetType(entry.assetType, lang)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-[#B91C1C] dark:text-red-300 break-all">
                          {entry.assetIdentifier}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-zinc-700 dark:text-zinc-300">
                          {displayLocalized(entry.reason, lang)}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-zinc-500 dark:text-[#A1A1AA]">
                          {displayLocalized(entry.notes, lang)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
                            aria-label={
                              isBg
                                ? `Премахни изключение ${entry.assetIdentifier}`
                                : `Remove exclusion ${entry.assetIdentifier}`
                            }
                            onClick={() => removeOutOfScope(entry.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="h-4 w-4" />
            {isBg ? 'Назад' : 'Previous'}
          </Button>
          <Button type="button" onClick={onNext}>
            {isBg ? 'Продължи към Методология' : 'Continue to Methodology'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
