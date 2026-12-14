import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] border transition-colors',
  {
    variants: {
      variant: {
        neutral: 'bg-white/[0.04] text-[#9AA4B2] border-white/[0.08]',
        amber: 'bg-[#FFB020]/10 text-[#FFB020] border-[#FFB020]/30',
        done: 'bg-[#22C55E]/10 text-[#4ADE80] border-[#22C55E]/30',
        missed: 'bg-[#EF4444]/10 text-[#F87171] border-[#EF4444]/30',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
