'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface ISearchableSelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface ISearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: ISearchableSelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  allowCustom?: boolean;
  allowClear?: boolean;
  placement?: 'bottom' | 'top';
}

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  disabled = false,
  allowCustom = false,
  allowClear = false,
  placement = 'bottom',
}: ISearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [autoPlacement, setAutoPlacement] = useState<'bottom' | 'top'>(placement);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        if (spaceBelow < 280 && spaceAbove > spaceBelow) {
          setAutoPlacement('top');
        } else {
          setAutoPlacement(placement);
        }
      }
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  }, [isOpen, placement]);

  const selectedOption = options.find((opt) => opt.value === value);
  const query = search.trim().toLowerCase();
  const filtered = query
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(query) ||
          opt.value.toLowerCase().includes(query),
      )
    : options;

  const exactMatch = options.some((opt) => opt.value.toLowerCase() === query);

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setSearch('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className='relative w-full'>
      <button
        type='button'
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className='w-full py-2.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3.5 text-left text-sm text-slate-100 flex items-center justify-between gap-2 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer'
      >
        <span className={`truncate ${!value ? 'text-slate-500' : 'text-slate-100'}`}>
          {selectedOption
            ? selectedOption.label
            : value || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className={`absolute z-50 w-full rounded-xl border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden ${
            autoPlacement === 'top' ? 'bottom-full mb-1.5' : 'mt-1.5'
          }`}
        >
          <div className='p-2 border-b border-slate-800 flex items-center gap-2 bg-slate-900/60'>
            <Search className='w-3.5 h-3.5 text-slate-400 shrink-0 ml-1' />
            <input
              ref={searchInputRef}
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className='w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none py-1'
            />
          </div>

          <div className='max-h-52 overflow-y-auto p-1.5 space-y-0.5'>
            {allowClear && value && (
              <button
                type='button'
                onClick={() => handleSelect('')}
                className='w-full text-left px-2.5 py-2 rounded-lg text-xs text-slate-400 hover:bg-slate-900 hover:text-slate-200 transition-colors cursor-pointer'
              >
                None (disable fallback)
              </button>
            )}

            {filtered.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type='button'
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/20 text-blue-300'
                      : 'text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <div className='min-w-0'>
                    <div className='font-medium truncate'>{opt.label}</div>
                    {opt.description && (
                      <div className='text-[11px] text-slate-400 truncate'>{opt.description}</div>
                    )}
                  </div>
                  {isSelected && <Check className='w-3.5 h-3.5 text-blue-400 shrink-0' />}
                </button>
              );
            })}

            {allowCustom && search.trim() && !exactMatch && (
              <button
                type='button'
                onClick={() => handleSelect(search.trim())}
                className='w-full text-left px-2.5 py-2 rounded-lg text-xs text-blue-400 hover:bg-blue-600/10 transition-colors cursor-pointer border-t border-slate-800/80 mt-1'
              >
                Use custom model ID: <span className='font-mono font-semibold'>{search.trim()}</span>
              </button>
            )}

            {filtered.length === 0 && !(allowCustom && search.trim()) && (
              <div className='px-3 py-4 text-center text-xs text-slate-500'>
                No matching options found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
