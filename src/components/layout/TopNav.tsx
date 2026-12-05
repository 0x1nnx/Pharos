import { cn } from '../../lib/utils';
import { Button } from '../ui/button';

export type AppView = 'dashboard' | 'builder' | 'preview';

interface TopNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartNewROE: () => void;
}

export function TopNav({ activeView, onNavigate, onStartNewROE }: TopNavProps) {
  const navItemClass = (active: boolean) =>
    cn(
      'text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] rounded-xs',
      active
        ? 'text-[#7E22CE] dark:text-[#C084FC] border-[#7E22CE] dark:border-[#C084FC]'
        : 'text-zinc-600 dark:text-zinc-300 border-transparent hover:text-zinc-900 dark:hover:text-white hover:border-zinc-400 dark:hover:border-zinc-600'
    );

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800/90 bg-white/95 dark:bg-[#111113]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="text-base sm:text-lg font-display font-bold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] rounded-sm"
        >
          Pharos
        </button>

        {/* Zone 2: Concise single-line navigation */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={navItemClass(activeView === 'dashboard')}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigate('builder')}
            className={navItemClass(activeView === 'builder')}
          >
            ROE Builder
          </button>
          <button
            type="button"
            onClick={() => onNavigate('preview')}
            className={navItemClass(activeView === 'preview')}
          >
            Document Preview
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <Button
            type="button"
            size="sm"
            onClick={activeView === 'builder' ? () => onNavigate('preview') : onStartNewROE}
            className="whitespace-nowrap shrink-0"
          >
            {activeView === 'builder' ? 'Preview & Export' : 'Create New ROE'}
          </Button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden items-center justify-around border-t border-zinc-200 dark:border-zinc-800/80 px-2 py-1.5 text-xs"
      >
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={cn(
            'px-3 py-1.5 rounded-md whitespace-nowrap',
            activeView === 'dashboard'
              ? 'text-[#7E22CE] dark:text-[#C084FC] font-semibold'
              : 'text-zinc-500 dark:text-zinc-400'
          )}
        >
          Overview
        </button>
        <button
          type="button"
          onClick={() => onNavigate('builder')}
          className={cn(
            'px-3 py-1.5 rounded-md whitespace-nowrap',
            activeView === 'builder'
              ? 'text-[#7E22CE] dark:text-[#C084FC] font-semibold'
              : 'text-zinc-500 dark:text-zinc-400'
          )}
        >
          ROE Builder
        </button>
        <button
          type="button"
          onClick={() => onNavigate('preview')}
          className={cn(
            'px-3 py-1.5 rounded-md whitespace-nowrap',
            activeView === 'preview'
              ? 'text-[#7E22CE] dark:text-[#C084FC] font-semibold'
              : 'text-zinc-500 dark:text-zinc-400'
          )}
        >
          Preview
        </button>
      </nav>
    </header>
  );
}
