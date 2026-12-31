import React from 'react';
import { cn } from '@/utils/cn';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'animate-pulse rounded-xl bg-slate-200/80 dark:bg-[#20243A]',
      className
    )}
    aria-hidden="true"
  />
);

export const PageSkeleton: React.FC = () => (
  <div className="space-y-6 py-2" role="status" aria-label="Loading page">
    <div className="space-y-2">
      <Skeleton className="h-8 w-56 rounded-2xl" />
      <Skeleton className="h-4 w-96 max-w-full" />
    </div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Skeleton className="h-28 rounded-2xl" />
      <Skeleton className="h-28 rounded-2xl" />
      <Skeleton className="h-28 rounded-2xl" />
      <Skeleton className="h-28 rounded-2xl" />
    </div>
    <div className="grid gap-6 lg:grid-cols-12">
      <Skeleton className="h-72 rounded-2xl lg:col-span-7" />
      <Skeleton className="h-72 rounded-2xl lg:col-span-5" />
    </div>
    <span className="sr-only">Loading content...</span>
  </div>
);
