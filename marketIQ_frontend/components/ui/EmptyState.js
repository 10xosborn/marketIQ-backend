'use client';

import React from 'react';
import { IoMdBasket } from 'react-icons/io';

export function EmptyState({ 
  icon: Icon = IoMdBasket, 
  title = "No items found", 
  description = "Get started by creating a new item.",
  action = null
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-xl border border-dashed border-gray-300">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
