'use client';

import React, { useState, useRef } from 'react';
import { cn, formatBytes } from '@/lib/utils';
import { UploadCloud, FileText, X, AlertCircle } from 'lucide-react';
import {
  MAX_FILE_SIZE_BYTES,
  ALLOWED_FILE_EXTENSIONS,
} from '@/config/constants';

export interface IDropzoneProps {
  onFileSelect: (file: File) => void;
  onClear?: () => void;
  selectedFile?: File | null;
  isLoading?: boolean;
  disabled?: boolean;
}

export type DropzoneProps = IDropzoneProps;

export function Dropzone({
  onFileSelect,
  onClear,
  selectedFile,
  isLoading = false,
  disabled = false,
}: IDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSelectFile = (file: File) => {
    setError(null);
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();

    if (!ALLOWED_FILE_EXTENSIONS.includes(extension)) {
      setError(
        `Invalid file type. Supported extensions: ${ALLOWED_FILE_EXTENSIONS.join(', ')}`,
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(
        `File size exceeds maximum limit of 20MB (${formatBytes(file.size)} selected).`,
      );
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled || isLoading) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled || isLoading) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSelectFile(e.target.files[0]);
    }
    e.target.value = '';
  };

  return (
    <div className='w-full space-y-2'>
      {!selectedFile ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !disabled && !isLoading && inputRef.current?.click()}
          className={cn(
            'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3 group',
            isDragOver
              ? 'border-blue-500 bg-blue-500/10'
              : 'border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-slate-900/80',
            (disabled || isLoading) && 'opacity-50 cursor-not-allowed',
          )}
        >
          <input
            ref={inputRef}
            type='file'
            accept={ALLOWED_FILE_EXTENSIONS.join(',')}
            onChange={handleChange}
            className='hidden'
            disabled={disabled || isLoading}
          />
          <div className='p-3 bg-slate-800/80 rounded-full border border-slate-700/60 group-hover:border-blue-500/50 group-hover:scale-110 transition-all'>
            <UploadCloud className='w-6 h-6 text-blue-400' />
          </div>
          <div>
            <p className='text-sm font-medium text-slate-200'>
              Click to upload or drag & drop file
            </p>
            <p className='text-xs text-slate-500 mt-1'>
              Supports PDF, DOCX, DOC, TXT (Max 20MB)
            </p>
          </div>
        </div>
      ) : (
        <div className='flex items-center justify-between p-4 bg-slate-900/80 border border-blue-500/30 rounded-xl'>
          <div className='flex items-center gap-3 overflow-hidden'>
            <div className='p-2.5 bg-blue-500/10 rounded-lg border border-blue-500/20 text-blue-400'>
              <FileText className='w-5 h-5' />
            </div>
            <div className='truncate'>
              <p className='text-sm font-medium text-slate-200 truncate'>
                {selectedFile.name}
              </p>
              <p className='text-xs text-slate-400'>
                {formatBytes(selectedFile.size)}
              </p>
            </div>
          </div>
          {onClear && !isLoading && (
            <button
              type='button'
              onClick={onClear}
              className='p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors'
            >
              <X className='w-4 h-4' />
            </button>
          )}
        </div>
      )}

      {error && (
        <div className='flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 font-medium'>
          <AlertCircle className='w-4 h-4 shrink-0' />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
