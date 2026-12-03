'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { MoreVertical } from 'lucide-react';

export interface IKebabMenuItem {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  variant?: 'default' | 'danger';
}

export interface IKebabMenuProps {
  items: IKebabMenuItem[];
  align?: 'left' | 'right';
  buttonClassName?: string;
  isOpen?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
}

export type KebabMenuItem = IKebabMenuItem;
export type KebabMenuProps = IKebabMenuProps;

export function KebabMenu({
  items,
  align = 'right',
  buttonClassName,
  isOpen: controlledIsOpen,
  onToggle,
  onClose,
}: IKebabMenuProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isMenuOpen =
    controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalIsOpen((prev) => !prev);
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (onToggle && controlledIsOpen) {
      onToggle();
    } else {
      setInternalIsOpen(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        if (isMenuOpen) {
          handleClose();
        }
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  return (
    <div className='relative inline-block text-left' ref={menuRef}>
      <button
        type='button'
        onClick={handleToggle}
        className={
          buttonClassName ||
          `p-2 rounded-lg transition-colors focus:outline-none cursor-pointer ${
            isMenuOpen
              ? 'text-blue-400 bg-slate-800 border border-slate-700/80 shadow-sm'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 border border-transparent'
          }`
        }
        title='More Actions'
        aria-expanded={isMenuOpen}
      >
        <MoreVertical className='w-4 h-4' />
      </button>

      {isMenuOpen && (
        <div
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } mt-1.5 w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl backdrop-blur-xl z-50 py-1.5 focus:outline-none animate-in fade-in zoom-in-95 duration-100`}
        >
          {items.map((item, index) => {
            const Icon = item.icon;
            const isDanger = item.variant === 'danger';

            const baseClasses = `w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium transition-colors ${
              item.disabled
                ? 'opacity-40 cursor-not-allowed text-slate-500'
                : isDanger
                  ? 'cursor-pointer text-red-400 hover:bg-red-500/10 hover:text-red-300'
                  : 'cursor-pointer text-slate-300 hover:bg-slate-800 hover:text-slate-100'
            }`;

            const content = (
              <>
                {Icon && (
                  <Icon
                    className={`w-4 h-4 ${
                      isDanger
                        ? 'text-red-400'
                        : 'text-slate-400 group-hover:text-blue-400'
                    }`}
                  />
                )}
                <span>{item.label}</span>
              </>
            );

            if (item.href && !item.disabled) {
              return (
                <Link
                  key={index}
                  href={item.href}
                  className={baseClasses}
                  onClick={() => handleClose()}
                >
                  {content}
                </Link>
              );
            }

            return (
              <button
                key={index}
                type='button'
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) return;
                  handleClose();
                  if (item.onClick) item.onClick();
                }}
                className={baseClasses}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
