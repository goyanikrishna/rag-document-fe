import { cn } from '@/lib/utils';

export interface IUserAvatarProps {
  name?: string;
  email?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export type UserAvatarProps = IUserAvatarProps;

export function UserAvatar({
  name,
  email,
  size = 'md',
  className,
}: IUserAvatarProps) {
  const getInitials = () => {
    if (name) {
      const parts = name.trim().split(' ');
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      }
      return name.slice(0, 2).toUpperCase();
    }
    if (email) {
      return email.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  const sizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-11 h-11 text-base',
  };

  return (
    <div
      className={cn(
        'rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-semibold flex items-center justify-center shadow-md shadow-blue-500/20 border border-blue-400/30 shrink-0',
        sizes[size],
        className,
      )}
    >
      {getInitials()}
    </div>
  );
}
