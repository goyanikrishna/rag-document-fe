import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ISpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  label?: string;
}

export type SpinnerProps = ISpinnerProps;

export function Spinner({ size = 'md', className, label }: ISpinnerProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
  };

  return (
    <div className='flex flex-col items-center justify-center p-4 gap-2'>
      <Loader2
        className={cn('animate-spin text-blue-500', sizes[size], className)}
      />
      {label && <p className='text-xs text-slate-400 font-medium'>{label}</p>}
    </div>
  );
}
