import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-xs font-medium transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB020]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07090C]',
  {
    variants: {
      variant: {
        default:
          'bg-[#FFB020] text-[#07090C] font-semibold hover:bg-[#ffc048] shadow-[0_0_20px_rgba(255,176,32,0.18)]',
        secondary:
          'bg-[#141922] text-[#E6EBF2] border border-white/[0.1] hover:bg-[#1A212C] hover:border-white/[0.16]',
        ghost:
          'text-[#9AA4B2] hover:text-[#F1F4F8] hover:bg-white/[0.05]',
        destructive:
          'bg-[#EF4444]/12 text-[#FCA5A5] border border-[#EF4444]/35 hover:bg-[#EF4444]/20 hover:border-[#EF4444]/55',
        outline:
          'border border-white/[0.1] bg-transparent text-[#E6EBF2] hover:bg-white/[0.04] hover:border-white/[0.18]',
      },
      size: {
        default: 'h-8 px-3 py-1.5',
        sm: 'h-7 px-2.5 text-[11px]',
        lg: 'h-9 px-4 text-xs',
        icon: 'h-8 w-8',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
