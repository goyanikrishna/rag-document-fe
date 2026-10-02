import { Badge } from '@/components/ui/badge';
import { DocumentStatus } from '../enums/document.enum';
import { IStatusBadgeProps } from '../types/document.types';
import { CheckCircle2, Clock, AlertTriangle, RefreshCw } from 'lucide-react';

export type StatusBadgeProps = IStatusBadgeProps;

export function StatusBadge({ status }: IStatusBadgeProps) {
  const getIcon = () => {
    switch (status?.toUpperCase()) {
      case 'READY':
        return <CheckCircle2 className='w-3.5 h-3.5 text-emerald-400' />;
      case 'PROCESSING':
        return (
          <RefreshCw className='w-3.5 h-3.5 text-amber-400 animate-spin' />
        );
      case 'PENDING':
        return <Clock className='w-3.5 h-3.5 text-blue-400' />;
      case 'FAILED':
        return <AlertTriangle className='w-3.5 h-3.5 text-red-400' />;
      default:
        return null;
    }
  };

  return (
    <Badge status={status}>
      {getIcon()}
      <span className='capitalize'>{status?.toLowerCase()}</span>
    </Badge>
  );
}
