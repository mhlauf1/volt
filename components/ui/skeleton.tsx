'use client';

import { cn } from '@/lib/utils/cn';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-md bg-muted animate-shimmer',
        className
      )}
    />
  );
}

export function SkeletonText({ className }: SkeletonProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-[85%]" />
      <Skeleton className="h-4 w-[70%]" />
    </div>
  );
}

export function PreviewSkeleton() {
  return (
    <div className="flex justify-center animate-fade-in">
      <div className="w-full max-w-4xl rounded-lg border border-border bg-background p-6 space-y-6">
        {/* Header skeleton */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-20" />
          </div>
        </div>

        {/* Hero section skeleton */}
        <div className="space-y-4 py-12 text-center">
          <Skeleton className="h-10 w-[60%] mx-auto" />
          <Skeleton className="h-6 w-[80%] mx-auto" />
          <Skeleton className="h-6 w-[50%] mx-auto" />
          <div className="flex justify-center gap-3 pt-4">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-28" />
          </div>
        </div>

        {/* Cards skeleton */}
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3 p-4 rounded-lg border border-border">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-5 w-24" />
              <SkeletonText />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
