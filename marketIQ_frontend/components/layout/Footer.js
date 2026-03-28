import React from 'react';
import Link from 'next/link';
import { IoHeart } from 'react-icons/io5';

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-between sm:flex-row gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
            <span className="bg-primary-600 text-white p-1 rounded-md text-sm">MQ</span>
            MarketIQ
          </span>
          <p className="text-sm text-gray-500 ml-4 border-l border-gray-300 pl-4 hidden sm:block">
            Micro-Business Intelligence for Traders
          </p>
        </div>
        
        <div className="text-sm text-gray-500 flex items-center gap-1">
          Built with <IoHeart className="text-red-500" /> for the Ghanaian informal economy
        </div>
      </div>
    </footer>
  );
}
