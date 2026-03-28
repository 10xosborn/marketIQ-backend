'use client';

import React from 'react';

export function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse bg-gray-200 rounded ${className}`}></div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-6 space-y-4">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-10 w-full" />
      <div className="flex justify-between">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center min-h-[300px] space-y-4">
      <Skeleton className="h-full w-full opacity-50 absolute inset-0 rounded-xl" />
      <div className="z-10 bg-white/80 px-4 py-2 rounded-lg text-sm font-medium text-gray-500 shadow-sm backdrop-blur-sm">
        Loading Data...
      </div>
    </div>
  );
}
