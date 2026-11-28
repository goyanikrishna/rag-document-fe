'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { FileText, MessageSquare, LogOut, Cpu, Code2, KeyRound } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { UserAvatar } from './user-avatar';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const navItems = [
    {
      label: 'Documents',
      href: '/documents',
      icon: FileText,
    },
    {
      label: 'AI Knowledge Q&A',
      href: '/query',
      icon: MessageSquare,
    },
    {
      label: 'Embed Widget',
      href: '/embed',
      icon: Code2,
    },
    {
      label: 'AI Settings',
      href: '/ai-settings',
      icon: KeyRound,
    },
  ];

  return (
    <>
      <aside className='w-64 bg-slate-950/95 border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0 shrink-0 z-30'>
        <div className='p-5'>
          <Link
            href='/documents'
            className='flex items-center gap-3 px-2 py-1 mb-8 group'
          >
            <div className='p-2 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform'>
              <Cpu className='w-6 h-6' />
            </div>
            <div>
              <h1 className='font-bold text-slate-100 text-base leading-tight tracking-tight'>
                DocIntelligence
              </h1>
              <p className='text-[10px] text-blue-400 font-mono tracking-wide uppercase'>
                RAG Engine v1.0
              </p>
            </div>
          </Link>

          <nav className='space-y-1.5'>
            <p className='px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2'>
              Navigation
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                    isActive
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900',
                  )}
                >
                  <Icon
                    className={cn(
                      'w-4 h-4 transition-transform group-hover:scale-110',
                      isActive ? 'text-blue-400' : 'text-slate-500',
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className='p-4 border-t border-slate-800 bg-slate-900/40'>
          <div className='flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800'>
            <div className='flex items-center gap-3 overflow-hidden'>
              <UserAvatar name={user?.name} email={user?.email} size='sm' />
              <div className='truncate'>
                <p className='text-xs font-semibold text-slate-200 truncate'>
                  {user?.name || 'User'}
                </p>
                <p className='text-[11px] text-slate-400 truncate'>
                  {user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsLogoutModalOpen(true)}
              title='Logout'
              className='p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors ml-1'
            >
              <LogOut className='w-4 h-4' />
            </button>
          </div>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        title='Confirm Logout'
        description='Are you sure you want to sign out of your account?'
        footer={
          <>
            <Button variant='ghost' onClick={() => setIsLogoutModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant='danger'
              onClick={() => {
                setIsLogoutModalOpen(false);
                logout();
              }}
            >
              Logout
            </Button>
          </>
        }
      >
        <div className='flex items-start gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-slate-200 text-sm'>
          <LogOut className='w-5 h-5 text-red-400 shrink-0 mt-0.5' />
          <div>
            <p className='font-semibold text-red-400'>Sign Out</p>
            <p className='text-xs text-slate-300 mt-1'>
              You will be signed out of your session and redirected to the login
              screen.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
