import type { ReactNode } from 'react';
import { Label } from '../ui/label';
import { cn } from '../../lib/utils';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required,
  hint,
  error,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id} className="text-zinc-800 dark:text-zinc-200">
          {label}
          {required && (
            <span className="ml-1 text-[#7E22CE] dark:text-[#C084FC]" aria-hidden="true">
              *
            </span>
          )}
        </Label>
        {hint && <span className="text-xs text-zinc-500 dark:text-[#A1A1AA]">{hint}</span>}
      </div>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
