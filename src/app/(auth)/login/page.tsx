'use client';

import { Suspense } from 'react';
import { LoginForm } from '@/features/auth/components/login-form';
import { Cpu, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

function LoginContent() {
  const searchParams = useSearchParams();
  const isExpired = searchParams.get('expired') === 'true';

  return (
    <div className='w-full max-w-md p-8 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-2xl backdrop-blur-xl space-y-6'>
      <div className='text-center space-y-2'>
        <div className='inline-flex p-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 mb-2'>
          <Cpu className='w-7 h-7' />
        </div>
        <h1 className='text-2xl font-bold text-slate-100 tracking-tight'>
          Welcome Back
        </h1>
        <p className='text-xs text-slate-400'>
          Sign in to access your Document Intelligence RAG Workspace
        </p>
      </div>

      {isExpired && (
        <div className='p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-400 text-center font-medium'>
          Session expired. Please sign in again.
        </div>
      )}

      <LoginForm />

      <div className='flex items-center justify-center gap-1.5 pt-2 text-[11px] text-slate-500'>
        <ShieldCheck className='w-3.5 h-3.5 text-emerald-400' />
        <span>Enterprise 256-bit Encrypted Session</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className='min-h-screen flex items-center justify-center p-4 bg-slate-950'>
      <Suspense
        fallback={<div className='text-slate-400 text-sm'>Loading...</div>}
      >
        <LoginContent />
      </Suspense>
    </div>
  );
}
