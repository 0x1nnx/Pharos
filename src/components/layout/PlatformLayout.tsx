import { useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  Bug,
  Compass,
  FileCheck2,
  FileSignature,
  FileText,
  FolderArchive,
  Gavel,
  Globe,
  LayoutDashboard,
  Lock,
  Menu,
  Moon,
  Network,
  RefreshCw,
  Settings,
  Shield,
  ShieldCheck,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getEngagementGovernance } from '../../data/defaultGovernance';
import { getTranslations } from '../../data/i18n';
import { trGovLifecycle } from '../../data/i18nGovernance';
import type { AppNavSection } from '../../types/platform';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { Select } from '../ui/select';
import { ClearDataDialog } from './ClearDataDialog';

const NAV_STRUCTURE: Array<{
  groupKey: 'guidance' | 'workspace' | 'exports';
  items: Array<{
    id: AppNavSection;
    icon: typeof LayoutDashboard;
  }>;
}> = [
  {
    groupKey: 'guidance',
    items: [
      { id: 'dashboard', icon: LayoutDashboard },
      { id: 'guided-workflow', icon: Compass },
      { id: 'legal-guidance', icon: Gavel },
      { id: 'reporting-assistant', icon: BookOpenCheck },
      { id: 'quality-checker', icon: ShieldCheck },
    ],
  },
  {
    groupKey: 'workspace',
    items: [
      { id: 'engagements', icon: Briefcase },
      { id: 'authorization-governance', icon: FileSignature },
      { id: 'roe-generator', icon: FileCheck2 },
      { id: 'scope-management', icon: Network },
      { id: 'vulnerabilities', icon: Bug },
      { id: 'risk-assessment', icon: BarChart3 },
      { id: 'pentest-reports', icon: FileText },
      { id: 'retesting', icon: RefreshCw },
    ],
  },
  {
    groupKey: 'exports',
    items: [
      { id: 'document-center', icon: FolderArchive },
      { id: 'settings', icon: Settings },
    ],
  },
];

export function PlatformLayout({ children }: { children: ReactNode }) {
  const {
    activeSection,
    setActiveSection,
    engagements,
    activeEngagementId,
    activeEngagement,
    setActiveEngagementId,
    settings,
    setExperienceMode,
    setThemeMode,
    setLanguage,
    resetAllData,
  } = useOpenROE();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  const t = getTranslations(settings.language);
  const currentNavLabel = t.layout.navItems[activeSection] ?? t.layout.navItems.dashboard;

  const handleNavClick = (id: AppNavSection) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5] dark:bg-[#111113] text-zinc-900 dark:text-[#F4F4F5] transition-colors">
      {/* Top Bar (3 zones only) */}
      <header className="sticky top-0 z-40 h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#111113]/95 backdrop-blur-sm">
        <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? t.layout.closeMenuAria : t.layout.openMenuAria}
              className="lg:hidden rounded-lg p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-2.5 text-base sm:text-lg font-display font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] rounded-sm"
            >
              <Shield className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC] shrink-0" />
              <span>Pharos</span>
            </button>
          </div>

          {/* Zone 2: Breadcrumb / Active Engagement Selector */}
          <div className="hidden md:flex items-center gap-4 min-w-0">
            <span className="text-xs font-medium text-zinc-600 dark:text-[#A1A1AA] whitespace-nowrap">
              {currentNavLabel}
            </span>
            {engagements.length > 0 && (
              <>
                <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">/</span>
                <div className="w-64">
                  <Select
                    aria-label={t.layout.activeEngagementAria}
                    value={activeEngagementId ?? ''}
                    onChange={(e) => setActiveEngagementId(e.target.value || null)}
                    className="h-8 text-xs"
                  >
                    {engagements.map((eng) => (
                      <option key={eng.id} value={eng.id}>
                        {eng.engagementCode} · {eng.projectName || t.common.untitled}
                      </option>
                    ))}
                  </Select>
                </div>
              </>
            )}
          </div>

          {/* Zone 3: Reset Action */}
          <div className="flex items-center shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setClearOpen(true)}
              className="border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t.common.resetAllData}
            </Button>
          </div>
        </div>
      </header>

      {/* Workspace Mode, Language & Theme Bar + Privacy Indicator */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1B1B1F] px-4 sm:px-6 py-2">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <Lock className="h-3.5 w-3.5 text-[#7E22CE] dark:text-[#C084FC] shrink-0" />
            <span>{t.layout.inMemoryNotice}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Beginner / Professional Mode Switcher */}
            <div
              role="group"
              aria-label={settings.language === 'bg' ? 'Режим на работа' : 'Experience Mode'}
              className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-[#111113] p-0.5"
            >
              <button
                type="button"
                onClick={() => setExperienceMode('beginner')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  settings.experienceMode === 'beginner'
                    ? 'bg-[#7E22CE] text-white'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-white'
                )}
              >
                <BookOpen className="h-3 w-3" />
                {t.layout.beginnerMode}
              </button>
              <button
                type="button"
                onClick={() => setExperienceMode('professional')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  settings.experienceMode === 'professional'
                    ? 'bg-[#7E22CE] text-white'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-white'
                )}
              >
                {t.layout.professionalMode}
              </button>
            </div>

            {/* Language Switcher (EN / БГ) */}
            <div
              role="group"
              aria-label={t.layout.languageLabel}
              className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-[#111113] p-0.5"
            >
              <span className="pl-1.5 pr-1 text-zinc-500 dark:text-[#A1A1AA]" aria-hidden="true">
                <Globe className="h-3 w-3" />
              </span>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={settings.language === 'en'}
                className={cn(
                  'rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer',
                  settings.language === 'en'
                    ? 'bg-[#7E22CE] text-white'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-white'
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('bg')}
                aria-pressed={settings.language === 'bg'}
                className={cn(
                  'rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer',
                  settings.language === 'bg'
                    ? 'bg-[#7E22CE] text-white'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-white'
                )}
              >
                БГ
              </button>
            </div>

            {/* Dark / Light Theme Toggle */}
            <div
              role="group"
              aria-label={settings.language === 'bg' ? 'Цветова тема' : 'Color Theme'}
              className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-[#111113] p-0.5"
            >
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                aria-label={t.layout.darkTheme}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer',
                  settings.themeMode === 'dark'
                    ? 'bg-[#222226] text-white border border-zinc-700'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-white'
                )}
              >
                <Moon className="h-3 w-3" />
                {t.layout.darkTheme}
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                aria-label={t.layout.lightTheme}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer',
                  settings.themeMode === 'light'
                    ? 'bg-white text-zinc-900 shadow-xs border border-zinc-200'
                    : 'text-zinc-600 dark:text-[#A1A1AA] hover:text-zinc-900 dark:hover:text-white'
                )}
              >
                <Sun className="h-3 w-3" />
                {t.layout.lightTheme}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Legal Authorization Reminder */}
      <div className="border-b border-[#7E22CE]/25 bg-[#7E22CE]/8 px-4 sm:px-6 py-1.5">
        <div className="flex items-center justify-between gap-3 text-xs text-zinc-800 dark:text-zinc-200">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="h-3.5 w-3.5 text-[#7E22CE] dark:text-[#C084FC] shrink-0" />
            <span className="truncate sm:whitespace-normal">
              {t.layout.persistentLegalNotice}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleNavClick('legal-guidance')}
            className="shrink-0 font-semibold text-[#7E22CE] dark:text-[#C084FC] hover:underline cursor-pointer"
          >
            {t.layout.legalChecklistLink}
          </button>
        </div>
      </div>

      {/* Main Workspace: Sidebar + Content */}
      <div className="flex-1 flex relative">
        {/* Desktop Sidebar */}
        <aside
          aria-label={settings.language === 'bg' ? 'Навигация на платформата' : 'Platform Navigation'}
          className="hidden lg:flex lg:w-[260px] shrink-0 flex-col border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1B1B1F] p-3"
        >
          <nav className="space-y-4 flex-1">
            {NAV_STRUCTURE.map((group) => (
              <div key={group.groupKey} className="space-y-0.5">
                <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-[#A1A1AA]">
                  {t.layout.navGroups[group.groupKey]}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  const label = t.layout.navItems[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]',
                        active
                          ? 'bg-[#7E22CE]/12 text-[#7E22CE] dark:text-[#C084FC] border border-[#7E22CE]/35'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#222226] hover:text-zinc-900 dark:hover:text-white border border-transparent'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          active
                            ? 'text-[#7E22CE] dark:text-[#C084FC]'
                            : 'text-zinc-500 dark:text-[#A1A1AA]'
                        )}
                      />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {activeEngagement && (
            <div className="mt-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#222226] p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[#7E22CE] dark:text-[#C084FC]">
                  {activeEngagement.engagementCode}
                </p>
                <span className="text-[10px] font-semibold uppercase text-zinc-600 dark:text-[#A1A1AA]">
                  {trGovLifecycle(getEngagementGovernance(activeEngagement).lifecycleState, settings.language)}
                </span>
              </div>
              <p className="font-semibold text-zinc-900 dark:text-[#F4F4F5] truncate">
                {activeEngagement.projectName || t.common.untitledEngagement}
              </p>
              <p className="text-zinc-500 dark:text-[#A1A1AA] truncate">
                {activeEngagement.roe.schedule.timeZone} · {activeEngagement.findings.length}{' '}
                {t.common.findingsCountLabel}
              </p>
            </div>
          )}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-16 z-50 flex">
            <div className="w-72 bg-white dark:bg-[#1B1B1F] border-r border-zinc-200 dark:border-zinc-800 p-3 space-y-4 overflow-y-auto">
              {engagements.length > 0 && (
                <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <Select
                    aria-label={t.layout.activeEngagementAria}
                    value={activeEngagementId ?? ''}
                    onChange={(e) => setActiveEngagementId(e.target.value || null)}
                    className="h-9 text-xs"
                  >
                    {engagements.map((eng) => (
                      <option key={eng.id} value={eng.id}>
                        {eng.engagementCode} · {eng.projectName || t.common.untitled}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
              {NAV_STRUCTURE.map((group) => (
                <div key={group.groupKey} className="space-y-0.5">
                  <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-[#A1A1AA]">
                    {t.layout.navGroups[group.groupKey]}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    const label = t.layout.navItems[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={cn(
                          'w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer',
                          active
                            ? 'bg-[#7E22CE]/12 text-[#7E22CE] dark:text-[#C084FC] border border-[#7E22CE]/35'
                            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#222226]'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div
              className="flex-1 bg-zinc-950/60"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
      </div>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1B1B1F] py-4 px-4 sm:px-6 text-xs text-zinc-500 dark:text-[#A1A1AA]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>{t.layout.footerLeft}</span>
          <span>{t.layout.footerRight}</span>
        </div>
      </footer>

      <ClearDataDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        onConfirmClear={resetAllData}
      />
    </div>
  );
}
