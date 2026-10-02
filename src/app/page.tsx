'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Spinner } from '@/components/ui/spinner';

import { PublicRoutes, ProtectedRoutes } from '@/config/routes';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.replace(ProtectedRoutes.DOCUMENTS);
      } else {
        router.replace(PublicRoutes.LOGIN);
      }
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950">
      <Spinner size="xl" label="Loading Document Intelligence Platform..." />
    </div>
  );
}
