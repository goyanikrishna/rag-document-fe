'use client';

import { usePathname } from 'next/navigation';

export function Navbar() {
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
    <header className='h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-20 px-6 flex items-center justify-between'>
      <div className='flex items-center gap-3'>
        <h2 className='text-lg font-semibold text-slate-100'>{getTitle()}</h2>
      </div>
    </header>
  );
}
