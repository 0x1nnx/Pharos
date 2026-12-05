import {
  ArrowRight,
  FileSpreadsheet,
  FileText,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { WIZARD_STEPS } from '../components/wizard/wizardSteps';
import { Button } from '../components/ui/button';

interface DashboardProps {
  hasDraftInMemory: boolean;
  onCreateNew: () => void;
  onResumeDraft: () => void;
}

export function Dashboard({ hasDraftInMemory, onCreateNew, onResumeDraft }: DashboardProps) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero Section */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] p-6 sm:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-purple-200 dark:border-[#7E22CE]/40 bg-purple-50 dark:bg-[#7E22CE]/15 text-[#7E22CE] dark:text-[#C084FC] shrink-0"
              >
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-zinc-900 dark:text-[#F4F4F5] [text-wrap:balance]">
                  Pharos
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-[#A1A1AA] mt-0.5">
                  Penetration Testing Governance · Ephemeral Client-Side Document Builder
                </p>
              </div>
            </div>

            <p className="text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
              Prepare structured, audit-ready Rules of Engagement (ROE) documents for authorized penetration testing and security assessments. Define strict testing boundaries, activity restrictions, emergency stop procedures, and data handling rules entirely inside your browser.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button type="button" size="lg" onClick={onCreateNew}>
                Create New ROE
                <ArrowRight className="h-4 w-4" />
              </Button>
              {hasDraftInMemory && (
                <Button type="button" size="lg" variant="secondary" onClick={onResumeDraft}>
                  Resume Current Session Draft
                </Button>
              )}
            </div>
          </div>

          {/* Ephemeral Memory & Privacy Summary */}
          <div className="w-full lg:w-[360px] shrink-0 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#7E22CE] dark:text-purple-300">
              <Lock className="h-4 w-4 shrink-0" />
              <span>Zero-Persistence Architecture</span>
            </div>
            <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
              <li>
                <strong className="text-zinc-900 dark:text-zinc-100">In-Memory Only:</strong> All engagement data resides temporarily in React memory and is wiped on page refresh or tab close.
              </li>
              <li>
                <strong className="text-zinc-900 dark:text-zinc-100">No Storage APIs:</strong> Zero localStorage, sessionStorage, IndexedDB, cookies, databases, or user accounts.
              </li>
              <li>
                <strong className="text-zinc-900 dark:text-zinc-100">Offline Document Generation:</strong> PDF and DOCX files are compiled locally with zero external API calls or tracking.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Supported Formats & Authorization Safety Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#7E22CE] dark:text-[#C084FC] shrink-0" />
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-[#F4F4F5]">
              Supported Document Formats
            </h2>
          </div>
          <p className="text-sm text-zinc-600 dark:text-[#A1A1AA]">
            Export complete 14-section Rules of Engagement deliverables directly from browser memory after reviewing the live preview.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <FileText className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                <span>PDF Document (.pdf)</span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">
                Print-ready executive formatting with cover page, Table of Contents, page numbers, classification footers, and signature blocks.
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <FileSpreadsheet className="h-4 w-4 text-[#7E22CE] dark:text-[#C084FC]" />
                <span>Word Document (.docx)</span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">
                Editable Microsoft Word format with structured scope tables, color-coded rule permissions, headers, footers, and sign-off tables.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-amber-300 dark:border-amber-500/30 bg-white dark:bg-[#222226] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-[#F4F4F5]">
              Authorization &amp; Operational Safety Notice
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed list-disc pl-5">
            <li>Testing must strictly target explicitly authorized assets approved in writing by the client.</li>
            <li>Out-of-scope systems must never be scanned, probed, or accessed.</li>
            <li>High-impact activities require explicit written authorization and technical safeguards.</li>
            <li>Testing must halt immediately whenever an emergency stop condition occurs.</li>
            <li>
              This tool is a documentation generator—not a network scanner—and generated files do not replace formal legal authorization.
            </li>
          </ul>
        </div>
      </section>

      {/* Overview of the 10-Step ROE Creation Process */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#222226] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-[#F4F4F5]">
              10-Step ROE Creation Workflow
            </h2>
            <p className="text-sm text-zinc-600 dark:text-[#A1A1AA] mt-0.5">
              Progress sequentially or jump between sections. Automated readiness checks highlight scope conflicts and missing safeguards before export.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium shrink-0">
            <ShieldCheck className="h-4 w-4" />
            <span>No Project Data Saved Permanently</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {WIZARD_STEPS.map((step) => (
            <div
              key={step.id}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1B1B1F] p-3.5 space-y-1.5"
            >
              <span className="text-xs font-mono tabular-nums text-[#7E22CE] dark:text-[#C084FC] font-semibold">
                {String(step.number).padStart(2, '0')}.
              </span>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{step.title}</h3>
              <p className="text-xs text-zinc-600 dark:text-[#A1A1AA] leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
