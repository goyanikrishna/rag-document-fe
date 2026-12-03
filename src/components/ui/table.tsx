import React from 'react';
import { cn } from '@/lib/utils';

export function Table({
  className,
  containerClassName,
  ...props
}: React.HTMLAttributes<HTMLTableElement> & { containerClassName?: string }) {
  return (
    <div
      className={cn(
        'w-full overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur-md',
        containerClassName,
      )}
    >
      <table
        className={cn('w-full text-left text-sm text-slate-300', className)}
        {...props}
      />
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn(
        'bg-slate-950/60 text-xs font-semibold text-slate-400 uppercase border-b border-slate-800',
        className,
      )}
      {...props}
    />
  );
}

export function TableBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={cn('divide-y divide-slate-800/80', className)}
      {...props}
    />
  );
}

export function TableRow({
  className,
  disableHover = false,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement> & { disableHover?: boolean }) {
  return (
    <tr
      className={cn(
        !disableHover && 'hover:bg-slate-800/40 transition-colors duration-150',
        className,
      )}
      {...props}
    />
  );
}

export function TableHead({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={cn('px-6 py-3.5 tracking-wider', className)} {...props} />
  );
}

export function TableCell({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('px-6 py-4 whitespace-nowrap', className)} {...props} />
  );
}
