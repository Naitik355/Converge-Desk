import React from 'react';

export const CardSkeleton = () => (
  <div className="sx-panel space-y-4 p-5" aria-hidden="true">
    <div className="flex items-center justify-between">
      <div className="sx-skeleton h-9 w-9 rounded-[6px]" />
      <div className="sx-skeleton h-5 w-16 rounded-[3px]" />
    </div>
    <div className="space-y-2">
      <div className="sx-skeleton h-4 w-2/3" />
      <div className="sx-skeleton h-3 w-full" />
      <div className="sx-skeleton h-3 w-4/5" />
    </div>
    <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
      <div className="sx-skeleton h-3 w-20" />
      <div className="sx-skeleton h-3 w-12" />
    </div>
  </div>
);

export const TableRowSkeleton = () => (
  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] p-4" aria-hidden="true">
    <div className="flex w-1/2 items-center gap-3">
      <div className="sx-skeleton h-8 w-8 rounded-[6px]" />
      <div className="flex-1 space-y-2">
        <div className="sx-skeleton h-3.5 w-1/2" />
        <div className="sx-skeleton h-2.5 w-1/3" />
      </div>
    </div>
    <div className="sx-skeleton h-3.5 w-20" />
    <div className="sx-skeleton h-3.5 w-16" />
  </div>
);

export const PageHeaderSkeleton = () => (
  <div className="mb-8 space-y-3" aria-hidden="true">
    <div className="sx-skeleton h-3 w-24" />
    <div className="sx-skeleton h-9 w-64 rounded-[6px]" />
    <div className="sx-skeleton h-4 w-96 max-w-full" />
  </div>
);

export const StatSkeleton = () => (
  <div className="sx-panel space-y-3 p-4" aria-hidden="true">
    <div className="sx-skeleton h-3 w-20" />
    <div className="sx-skeleton h-8 w-12" />
    <div className="sx-skeleton h-3 w-24" />
  </div>
);
