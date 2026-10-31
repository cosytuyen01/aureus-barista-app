'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useAuthSession } from '@/modules/auth';

interface GreetingTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  name?: string;
}

const GreetingTitle = React.forwardRef<HTMLHeadingElement, GreetingTitleProps>(
  ({ className, name, ...props }, ref) => {
    const { profile } = useAuthSession();
    const displayName = name ?? profile?.fullName ?? '';

    return (
      <h2
        ref={ref}
        className={cn(
          'text-sm font-bold tracking-tight text-foreground sm:text-lg md:text-3xl',
          className,
        )}
        {...props}
      >
        <span className="text-gradient leading-none">Xin chào,</span> <span>{displayName} 👋</span>
      </h2>
    );
  },
);
GreetingTitle.displayName = 'GreetingTitle';

export default GreetingTitle;
