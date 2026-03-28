'use client';

import React from 'react';
import { IoWarningOutline } from 'react-icons/io5';
import { Button } from './Button';

export function ErrorMessage({ title = "Something went wrong", message, onRetry }) {
  return (
    <div className="rounded-xl border-l-4 border-red-500 bg-red-50 p-6 shadow-sm my-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <IoWarningOutline className="h-6 w-6 text-red-600" aria-hidden="true" />
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-medium text-red-800">{title}</h3>
          <div className="mt-2 text-sm text-red-700">
            <p>{message || "An unexpected error occurred while loading this data."}</p>
          </div>
          {onRetry && (
            <div className="mt-4">
              <Button onClick={onRetry} variant="danger" size="sm" className="bg-red-600 hover:bg-red-700">
                Try again
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
