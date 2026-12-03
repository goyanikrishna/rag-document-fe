'use client';

import { useState, useEffect } from 'react';
import { IDocumentItem, IDocumentViewerProps } from '../types/document.types';
import { useDocumentContent, useDocumentFile } from '../hooks/use-documents';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/utils';
import {
  Download,
  AlertTriangle,
  RefreshCw,
  HardDrive,
} from 'lucide-react';

export type DocumentViewerProps = IDocumentViewerProps;

export function DocumentViewer({ document }: { document: IDocumentItem }) {
  const {
    data: fileBlob,
    isLoading,
    isError,
    error,
    refetch,
  } = useDocumentFile(document.id);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string | null>(null);
  const [isReadingText, setIsReadingText] = useState(false);

  const mime = (document.mime_type || '').toLowerCase();
  const name = (document.original_name || '').toLowerCase();

  const isPdf = mime.includes('pdf') || name.endsWith('.pdf');
  const isText = mime.includes('text') || name.endsWith('.txt');
  const isDocx =
    mime.includes('wordprocessingml') ||
    mime.includes('msword') ||
    name.endsWith('.docx') ||
    name.endsWith('.doc');

  const { data: extractedDocxText, isLoading: isLoadingDocxContent } =
    useDocumentContent(document.id, isDocx);

  const displayedText = isDocx ? (extractedDocxText ?? null) : textContent;

  useEffect(() => {
    if (!fileBlob) return;

    const url = URL.createObjectURL(fileBlob);
    setBlobUrl(url);

    if (isText) {
      setIsReadingText(true);
      fileBlob
        .text()
        .then((txt) => {
          setTextContent(txt);
          setIsReadingText(false);
        })
        .catch(() => {
          setIsReadingText(false);
        });
    }

    return () => {
      URL.revokeObjectURL(url);
      setBlobUrl(null);
      setTextContent(null);
    };
  }, [fileBlob, document.id, isText]);

  const handleDownload = () => {
    if (!fileBlob && !blobUrl) return;
    const tempUrl = blobUrl ? null : URL.createObjectURL(fileBlob!);
    const downloadUrl = blobUrl || tempUrl!;
    const a = window.document.createElement('a');
    a.href = downloadUrl;
    a.download = document.original_name;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    if (tempUrl) {
      setTimeout(() => URL.revokeObjectURL(tempUrl), 1000);
    }
  };

  // Skeleton Loading State
  if (isLoading || isReadingText || (isDocx && isLoadingDocxContent)) {
    return (
      <div className='flex flex-col flex-1 h-full min-h-[420px] bg-slate-900/60 rounded-2xl border border-slate-800 p-6 space-y-4 animate-pulse'>
        <div className='flex-1 bg-slate-950/80 rounded-xl border border-slate-800/80 flex flex-col items-center justify-center space-y-3 p-8'>
          <div className='w-12 h-12 rounded-full bg-slate-800 animate-spin' />
          <p className='text-xs text-slate-400 font-medium'>
            Loading document preview...
          </p>
        </div>
      </div>
    );
  }

  // Error State (404 / 403 / Network failure)
  if (isError || !fileBlob) {
    const errObj = error as any;
    const status = errObj?.response?.status;
    const isNotFound = status === 404;
    const isForbidden = status === 403;

    return (
      <div className='flex flex-col items-center justify-center flex-1 min-h-[420px] bg-slate-900/60 rounded-2xl border border-slate-800 p-8 text-center space-y-4'>
        <div className='p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400'>
          <AlertTriangle className='w-10 h-10' />
        </div>
        <div className='space-y-1'>
          <h3 className='text-base font-bold text-slate-200'>
            {isNotFound
              ? 'Document File Not Found'
              : isForbidden
                ? 'Access Forbidden'
                : 'Failed to Load Document File'}
          </h3>
          <p className='text-xs text-slate-400 max-w-md'>
            {isNotFound
              ? 'The requested file binary does not exist or has been removed from storage.'
              : isForbidden
                ? 'You do not have permission to view or download this document file.'
                : errObj?.response?.data?.message ||
                  errObj?.message ||
                  'Could not fetch file content from server.'}
          </p>
        </div>
        <div className='flex items-center gap-3 pt-2'>
          <Button variant='outline' size='sm' onClick={() => refetch()}>
            <RefreshCw className='w-3.5 h-3.5' />
            <span>Retry Loading</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className='flex flex-col flex-1 min-h-0 h-full bg-slate-900/60 rounded-2xl border border-slate-800 backdrop-blur-md overflow-hidden p-3 sm:p-4'>
      {/* PDF Viewer */}
      {isPdf && blobUrl && (
        <iframe
          src={blobUrl}
          title={document.original_name}
          className='w-full flex-1 h-full min-h-[420px] rounded-xl border border-slate-800 bg-slate-950'
        />
      )}

      {/* Text / Word Extracted Content Viewer */}
      {(isText || isDocx) && (
        <div className='flex-1 min-h-0 bg-slate-950 rounded-xl border border-slate-800 p-4 font-mono text-xs text-slate-200 overflow-auto'>
          {displayedText ? (
            displayedText.split('\n').map((line, idx) => (
              <div
                key={idx}
                className='flex gap-4 py-0.5 hover:bg-slate-900/60 rounded px-1 group'
              >
                <span className='text-slate-600 select-none w-10 text-right shrink-0 group-hover:text-slate-400'>
                  {idx + 1}
                </span>
                <span className='whitespace-pre-wrap flex-1 text-slate-200'>
                  {line || ' '}
                </span>
              </div>
            ))
          ) : (
            <p className='text-slate-500 italic'>
              No text content available.
            </p>
          )}
        </div>
      )}

      {/* Fallback for other file types */}
      {!isPdf && !isText && !isDocx && (
        <div className='flex flex-col items-center justify-center flex-1 min-h-[400px] bg-slate-900/40 rounded-2xl border border-slate-800 p-8 text-center space-y-4'>
          <div className='p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400'>
            <HardDrive className='w-10 h-10' />
          </div>
          <div className='space-y-1'>
            <h4 className='text-base font-bold text-slate-200'>
              {document.original_name}
            </h4>
            <p className='text-xs text-slate-400'>
              Type: {document.mime_type} • Size:{' '}
              {formatBytes(document.file_size)}
            </p>
          </div>
          <Button onClick={handleDownload} size='md' className='mt-2'>
            <Download className='w-4 h-4' />
            <span>Download File</span>
          </Button>
        </div>
      )}
    </div>
  );
}
