'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { Navbar } from '@/components/layout/navbar';
import { useAuth } from '@/hooks/use-auth';
import { Spinner } from '@/components/ui/spinner';

import { PublicRoutes } from '@/config/routes';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(PublicRoutes.LOGIN);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className='flex flex-col items-center justify-center min-h-screen bg-slate-950'>
        <Spinner size='lg' label='Initializing secure dashboard...' />
      </div>
    );
  }

  return (
    <div className='flex h-screen bg-slate-950 overflow-hidden'>
      <Sidebar
        isMobileOpen={isMobileNavOpen}
        onMobileClose={() => setIsMobileNavOpen(false)}
      />
      <div className='flex-1 flex flex-col min-w-0 h-screen overflow-hidden'>
        <Navbar onMenuClick={() => setIsMobileNavOpen(true)} />
        <main className='flex-1 flex flex-col p-4 sm:p-6 overflow-y-auto min-h-0'>
          {children}
        </main>
      </div>
    </div>
  );
}
