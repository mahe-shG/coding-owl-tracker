'use client';

import * as React from 'react';
import * as SwitchPrimitives from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitives.Root
    ref={ref}
    className={cn(
      'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-white/[0.12] bg-[#07090C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB020] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-[#FFB020]/25 data-[state=checked]:border-[#FFB020]/60',
      className
    )}
    {...props}
  >
    <SwitchPrimitives.Thumb
      className={cn(
        'pointer-events-none block h-3.5 w-3.5 rounded-full bg-[#8B95A5] transition-transform data-[state=checked]:translate-x-4 data-[state=checked]:bg-[#FFB020] translate-x-0.5'
      )}
    />
  </SwitchPrimitives.Root>
));
Switch.displayName = 'Switch';
