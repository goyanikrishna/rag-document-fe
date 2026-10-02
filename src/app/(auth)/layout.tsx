'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Spinner } from '@/components/ui/spinner';

import { ProtectedRoutes } from '@/config/routes';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(ProtectedRoutes.DOCUMENTS);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || isAuthenticated) {
    return (
      <div className='flex flex-col items-center justify-center min-h-screen bg-slate-950'>
        <Spinner size='lg' label='Verifying session...' />
      </div>
    );
  }

  return <>{children}</>;
}
