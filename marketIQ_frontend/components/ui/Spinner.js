'use client';

import React from 'react';
import { CgSpinner } from 'react-icons/cg';

export function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <CgSpinner className={`animate-spin text-primary-600 ${sizes[size]}`} />
    </div>
  );
}

export function LoadingState({ message = 'Loading...', minHeight = 'min-h-[200px]' }) {
  return (
    <div className={`flex flex-col items-center justify-center ${minHeight} space-y-4`}>
      <Spinner size="lg" />
      <p className="text-gray-500 font-medium">{message}</p>
    </div>
  );
}
