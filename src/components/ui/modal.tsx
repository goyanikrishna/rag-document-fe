'use client';

import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

export interface IModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export type ModalProps = IModalProps;

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'md',
}: IModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200'>
      <div
        className={cn(
          'w-full max-h-[90vh] bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col',
          maxWidths[maxWidth],
        )}
      >
        <div className='flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-800 shrink-0'>
          <div className='min-w-0'>
            <h3 className='text-base sm:text-lg font-semibold text-slate-100 truncate'>
              {title}
            </h3>
            {description && (
              <p className='text-xs text-slate-400 mt-0.5'>{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className='text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors shrink-0'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='px-4 sm:px-6 py-4 flex-1 overflow-y-auto min-h-0'>
          {children}
        </div>

        {footer && (
          <div className='px-4 sm:px-6 py-3.5 bg-slate-900/60 border-t border-slate-800 flex flex-wrap justify-end gap-2.5 shrink-0'>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
