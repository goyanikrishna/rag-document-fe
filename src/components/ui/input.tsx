import React from 'react';
import { cn } from '@/lib/utils';

export interface IInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  isRequired?: boolean;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export type InputProps = IInputProps;

export const Input = React.forwardRef<HTMLInputElement, IInputProps>(
  (
    {
      className,
      label,
      isRequired,
      error,
      helperText,
      leftIcon,
      rightIcon,
      id,
      onChange,
      onKeyDown,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    const isTextLike =
      !props.type ||
      !['file', 'color', 'checkbox', 'radio'].includes(props.type);
    const disallowAllSpaces =
      props.type === 'email' ||
      props.type === 'tel' ||
      props.type === 'password';

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (
        isTextLike &&
        e.key === ' ' &&
        (disallowAllSpaces || e.currentTarget.selectionStart === 0)
      ) {
        e.preventDefault();
        return;
      }
      onKeyDown?.(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isTextLike) {
        if (disallowAllSpaces && /\s/.test(e.target.value)) {
          e.target.value = e.target.value.replace(/\s+/g, '');
        } else if (/^\s/.test(e.target.value)) {
          e.target.value = e.target.value.replace(/^\s+/, '');
        }
      }
      onChange?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      if (isTextLike && e.target.value !== e.target.value.trim()) {
        e.target.value = e.target.value.trim();
        onChange?.(e as unknown as React.ChangeEvent<HTMLInputElement>);
      }
      onBlur?.(e);
    };

    return (
      <div className='w-full space-y-1.5'>
        {label && (
          <label
            htmlFor={inputId}
            className='block text-xs font-medium text-slate-300'
          >
            {label}
            {isRequired && <span className='text-red-400 ml-0.5'>*</span>}
          </label>
        )}
        <div className='relative flex items-center'>
          {leftIcon && (
            <div className='absolute left-3 text-slate-400 pointer-events-none'>
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full bg-slate-900/80 border text-slate-100 placeholder-slate-500 rounded-lg text-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500',
              leftIcon ? 'pl-9' : 'pl-3.5',
              rightIcon ? 'pr-9' : 'pr-3.5',
              'py-2.5',
              error
                ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                : 'border-slate-800 hover:border-slate-700',
              className,
            )}
            {...props}
            onKeyDown={handleKeyDown}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {rightIcon && (
            <div className='absolute right-3 text-slate-400'>{rightIcon}</div>
          )}
        </div>
        {error ? (
          <p className='text-xs text-red-400 mt-1 font-medium'>{error}</p>
        ) : helperText ? (
          <p className='text-xs text-slate-500 mt-1'>{helperText}</p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
