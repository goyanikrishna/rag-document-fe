'use client';

import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';

interface NavbarProps {
  onMenuClick?: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const pathname = usePathname();

  const getTitle = () => {
    if (pathname.startsWith('/documents/')) return 'Document Analytics & Q&A';
    if (pathname === '/documents') return 'Document Repository';
    if (pathname === '/query') return 'Global Multi-Document Q&A';
    if (pathname === '/embed') return 'Embed Chat Widget';
    if (pathname === '/ai-settings') return 'AI Settings (BYOK)';
    return 'Dashboard';
  };

  return (
    <header className='h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between shrink-0'>
      <div className='flex items-center gap-3 min-w-0'>
        {onMenuClick && (
          <button
            type='button'
            onClick={onMenuClick}
            aria-label='Open navigation menu'
            className='md:hidden p-2 -ml-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors'
          >
            <Menu className='w-5 h-5' />
          </button>
        )}
        <h2 className='text-base sm:text-lg font-semibold text-slate-100 truncate'>
          {getTitle()}
        </h2>
      </div>
    </header>
  );
}
