import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          'flex h-10 w-full appearance-none rounded-lg border border-zinc-300 bg-white pl-3 pr-9 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:border-[#A855F7] disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer dark:border-zinc-700/80 dark:bg-[#1B1B1F] dark:text-[#F4F4F5]',
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 dark:text-[#A1A1AA]"
      />
    </div>
  );
});
Select.displayName = 'Select';
