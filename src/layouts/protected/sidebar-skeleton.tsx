'use client';

import { memo } from 'react';
import { SidebarContent } from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';

const SidebarSkeleton = () => (
  <SidebarContent className="px-2 pt-4">
    <div className="space-y-6">
      <Skeleton className="h-10 w-full" />
      <div className="space-y-3 px-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
      <div className="space-y-3 px-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  </SidebarContent>
);

export default memo(SidebarSkeleton);
