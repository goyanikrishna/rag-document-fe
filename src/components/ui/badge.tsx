import React from 'react';
import { cn } from '@/lib/utils';
import { DocumentStatus } from '@/config/constants';

export interface IBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  status?: DocumentStatus | string;
}

export type BadgeProps = IBadgeProps;

export function Badge({
  className,
  variant = 'default',
  status,
  children,
  ...props
}: IBadgeProps) {
  let computedVariant = variant;

  if (status) {
    switch (status.toUpperCase()) {
      case 'READY':
        computedVariant = 'success';
        break;
      case 'PROCESSING':
        computedVariant = 'warning';
        break;
      case 'PENDING':
        computedVariant = 'info';
        break;
      case 'FAILED':
        computedVariant = 'danger';
        break;
    }
  }

  const variants = {
    default: 'bg-slate-800 text-slate-300 border-slate-700',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    danger: 'bg-red-500/10 text-red-400 border-red-500/20',
    info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors',
        variants[computedVariant],
        className,
      )}
      {...props}
    >
      {status === 'PROCESSING' && (
        <span className='w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping' />
      )}
      {children || status}
    </span>
  );
}
