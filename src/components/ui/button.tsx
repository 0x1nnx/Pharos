import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F5F5] dark:focus-visible:ring-offset-[#111113] disabled:pointer-events-none disabled:opacity-50 cursor-pointer shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-[#7E22CE] text-white font-semibold hover:bg-[#6B21A8] dark:hover:bg-[#9333EA]',
        secondary:
          'bg-zinc-200 text-zinc-900 border border-zinc-300 hover:bg-zinc-300 dark:bg-[#1B1B1F] dark:text-[#F4F4F5] dark:border-zinc-700 dark:hover:bg-[#2A2A30] dark:hover:border-zinc-600',
        outline:
          'border border-zinc-300 bg-transparent text-zinc-800 hover:bg-zinc-200/70 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800/70 dark:hover:text-white',
        ghost:
          'text-zinc-700 hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white',
        destructive:
          'bg-red-100 text-red-900 border border-red-400 hover:bg-red-600 hover:text-white dark:bg-red-950/60 dark:text-red-200 dark:border-[#EF4444]/50 dark:hover:bg-[#B91C1C] dark:hover:text-white',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
