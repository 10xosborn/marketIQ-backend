'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { LoadingState } from '@/components/ui/Spinner';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !loading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, loading, router, pathname, mounted]);

  // Give the auth context a moment to resolve on the client and hide flash
  if (!mounted || loading) {
    return <LoadingState message="Verifying session..." minHeight="min-h-screen" />;
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return children;
}
