'use client';

import React, { forwardRef } from 'react';

export const TextArea = forwardRef(({
  label,
  error,
  id,
  className = '',
  required,
  rows = 4,
  ...props
}, ref) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        required={required}
        rows={rows}
        className={`w-full px-4 py-2 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors resize-y ${
          error ? 'border-red-500' : 'border-gray-300 hover:border-gray-400'
        }`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
});

TextArea.displayName = 'TextArea';
