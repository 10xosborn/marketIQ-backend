'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { IoMenuOutline, IoCloseOutline, IoLogOutOutline, IoPersonOutline } from 'react-icons/io5';

export function Navbar() {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between">
          <div className="flex">
            <div className="flex flex-shrink-0 items-center">
              <Link href="/" className="text-xl font-bold tracking-tight text-primary-600 flex items-center gap-2">
                <span className="bg-primary-600 text-white p-1 rounded-md">MQ</span>
                MarketIQ
              </Link>
            </div>
            {user && (
              <div className="hidden sm:ml-8 sm:flex sm:space-x-8 text-sm font-medium">
                <Link href="/dashboard" className="inline-flex items-center text-gray-900 border-b-2 border-transparent hover:border-primary-500 transition-colors">
                  Dashboard
                </Link>
                <Link href="/products" className="inline-flex items-center text-gray-500 hover:text-gray-900 border-b-2 border-transparent hover:border-primary-500 transition-colors">
                  Products
                </Link>
                <Link href="/sales" className="inline-flex items-center text-gray-500 hover:text-gray-900 border-b-2 border-transparent hover:border-primary-500 transition-colors">
                  Sales
                </Link>
              </div>
            )}
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                  <IoPersonOutline className="text-gray-400" />
                  <span className="font-medium truncate max-w-[120px]">{user.name}</span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors flex items-center justify-center"
                  title="Log out"
                >
                  <IoLogOutOutline className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/login" className="text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors">
                  Log in
                </Link>
                <Link href="/register" className="text-sm font-medium bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors">
                  Get Started
                </Link>
              </div>
            )}
          </div>
          
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <IoCloseOutline className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <IoMenuOutline className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`sm:hidden ${isMobileMenuOpen ? 'block' : 'hidden'}`}>
        <div className="space-y-1 pb-3 pt-2">
          {user ? (
            <>
              <Link href="/dashboard" className="block border-l-4 border-primary-500 bg-primary-50 py-2 pl-3 pr-4 text-base font-medium text-primary-700">
                Dashboard
              </Link>
              <Link href="/products" className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700">
                Products
              </Link>
              <Link href="/sales" className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700">
                Sales
              </Link>
              <button
                onClick={logout}
                className="w-full text-left flex items-center gap-2 border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-red-500 hover:border-red-300 hover:bg-red-50"
              >
                <IoLogOutOutline /> Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50">
                Log in
              </Link>
              <Link href="/register" className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-primary-600 hover:bg-primary-50">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
