'use client';

import { RegisterForm } from '@/features/auth/components/register-form';
import { Cpu, ShieldCheck } from 'lucide-react';

export default function RegisterPage() {
  return (
    <div className='min-h-screen flex items-center justify-center p-4 bg-slate-950'>
      <div className='w-full max-w-md p-8 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-2xl backdrop-blur-xl space-y-6'>
        <div className='text-center space-y-2'>
          <div className='inline-flex p-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 mb-2'>
            <Cpu className='w-7 h-7' />
          </div>
          <h1 className='text-2xl font-bold text-slate-100 tracking-tight'>
            Create an Account
          </h1>
          <p className='text-xs text-slate-400'>
            Get started with Document Intelligence RAG Engine
          </p>
        </div>

        <RegisterForm />

        <div className='flex items-center justify-center gap-1.5 pt-2 text-[11px] text-slate-500'>
          <ShieldCheck className='w-3.5 h-3.5 text-emerald-400' />
          <span>Protected by Auth Guards</span>
        </div>
      </div>
    </div>
  );
}
