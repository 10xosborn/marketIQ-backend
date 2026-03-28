'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { IoWarningOutline } from 'react-icons/io5';

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service if needed
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="mx-auto flex h-16 w-16 mb-6 items-center justify-center rounded-full bg-red-100">
          <IoWarningOutline className="h-8 w-8 text-red-600" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-2">Something went wrong!</h2>
        <p className="text-gray-500 mb-8 max-h-40 overflow-y-auto">
          {error.message || "An unexpected error occurred while rendering this page."}
        </p>
        <Button onClick={() => reset()} className="w-full">
          Try again
        </Button>
      </div>
    </div>
  );
}
