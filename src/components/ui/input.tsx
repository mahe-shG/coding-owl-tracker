import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          'flex h-8 w-full rounded-md border border-white/[0.1] bg-[#07090C] px-3 py-1 font-mono text-xs text-[#F1F4F8] placeholder:text-[#667080] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FFB020] focus-visible:border-[#FFB020]/60 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
