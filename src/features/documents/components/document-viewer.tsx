'use client';

import { useState, useEffect } from 'react';
import { IDocumentItem, IDocumentViewerProps } from '../types/document.types';
import { useDocumentFile } from '../hooks/use-documents';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/utils';
import {
  FileText,
  Download,
  ExternalLink,
  AlertTriangle,
  RefreshCw,
  FileCode,
  CheckCircle2,
  HardDrive,
  Copy,
  Check,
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
  const [copied, setCopied] = useState(false);

  const mime = (document.mime_type || '').toLowerCase();
  const name = (document.original_name || '').toLowerCase();

  const isPdf = mime.includes('pdf') || name.endsWith('.pdf');
  const isText = mime.includes('text') || name.endsWith('.txt');
  const isDocx =
    mime.includes('wordprocessingml') ||
    mime.includes('msword') ||
    name.endsWith('.docx') ||
    name.endsWith('.doc');

  useEffect(() => {
    if (!fileBlob) return;

    const url = URL.createObjectURL(fileBlob);
    setBlobUrl(url);

    if (isText || isDocx) {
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
  }, [fileBlob, document.id, isText, isDocx]);

  const handleDownload = () => {
    if (!fileBlob && !blobUrl) return;
    const downloadUrl = blobUrl || URL.createObjectURL(fileBlob!);
    const a = window.document.createElement('a');
    a.href = downloadUrl;
    a.download = document.original_name;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
  };

  const handleCopyText = () => {
    if (!textContent) return;
    navigator.clipboard.writeText(textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Skeleton Loading State
  if (isLoading || isReadingText) {
    return (
      <div className='flex flex-col flex-1 h-full min-h-[500px] bg-slate-900/60 rounded-2xl border border-slate-800 p-6 space-y-4 animate-pulse'>
        <div className='flex items-center justify-between'>
          <div className='h-6 w-48 bg-slate-800 rounded-lg' />
          <div className='h-8 w-28 bg-slate-800 rounded-lg' />
        </div>
        <div className='flex-1 bg-slate-950/80 rounded-xl border border-slate-800/80 flex flex-col items-center justify-center space-y-3 p-8'>
          <div className='w-12 h-12 rounded-full bg-slate-800 animate-spin' />
          <p className='text-xs text-slate-400 font-medium'>
            Fetching secure file binary & generating blob URL...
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
      <div className='flex flex-col items-center justify-center flex-1 min-h-[450px] bg-slate-900/60 rounded-2xl border border-slate-800 p-8 text-center space-y-4'>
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
    <div className='flex flex-col flex-1 min-h-0 h-full bg-slate-900/60 rounded-2xl border border-slate-800 backdrop-blur-md overflow-hidden'>
      {/* Viewer Action Toolbar */}
      <div className='px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0'>
        <div className='flex items-center gap-2 truncate'>
          <FileText className='w-4 h-4 text-blue-400 shrink-0' />
          <span className='text-xs font-semibold text-slate-200 truncate'>
            {document.original_name}
          </span>
          <span className='text-[10px] text-slate-500 font-mono uppercase bg-slate-900 px-2 py-0.5 rounded border border-slate-800 shrink-0'>
            {document.mime_type.split('/')[1] || 'File'}
          </span>
        </div>

        <div className='flex items-center gap-2 shrink-0'>
          {isText && textContent && (
            <Button
              variant='ghost'
              size='sm'
              onClick={handleCopyText}
              title='Copy Raw Text'
            >
              {copied ? (
                <Check className='w-3.5 h-3.5 text-emerald-400' />
              ) : (
                <Copy className='w-3.5 h-3.5' />
              )}
              <span className='hidden sm:inline'>
                {copied ? 'Copied' : 'Copy'}
              </span>
            </Button>
          )}

          {blobUrl && (
            <a
              href={blobUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors'
              title='Open raw file in new tab'
            >
              <ExternalLink className='w-3.5 h-3.5' />
              <span className='hidden sm:inline'>New Tab</span>
            </a>
          )}
        </div>
      </div>

      {/* Viewer Content Matrix */}
      <div className='flex-1 min-h-0 p-4 bg-slate-950/40 overflow-hidden flex flex-col'>
        {/* PDF Viewer */}
        {isPdf && blobUrl && (
          <iframe
            src={blobUrl}
            title={document.original_name}
            className='w-full flex-1 h-full min-h-[500px] rounded-xl border border-slate-800 bg-slate-950'
          />
        )}

        {/* Text Viewer */}
        {isText && (
          <div className='flex-1 min-h-0 bg-slate-950 rounded-xl border border-slate-800 p-4 font-mono text-xs text-slate-200 overflow-auto'>
            {textContent ? (
              textContent.split('\n').map((line, idx) => (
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

        {/* DOCX / Word Document Viewer */}
        {isDocx && (
          <div className='flex-1 min-h-0 flex flex-col space-y-4 overflow-y-auto pr-1'>
            {/* Word Header Summary Card */}
            <div className='p-5 bg-slate-900/80 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
              <div className='flex items-center gap-4'>
                <div className='p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-blue-400 shrink-0'>
                  <FileCode className='w-7 h-7' />
                </div>
                <div>
                  <h4 className='font-bold text-slate-100 text-sm'>
                    {document.original_name}
                  </h4>
                  <div className='flex items-center gap-3 text-xs text-slate-400 mt-1'>
                    <span>Format: Microsoft Word (DOCX)</span>
                    <span>•</span>
                    <span>Size: {formatBytes(document.file_size)}</span>
                  </div>
                </div>
              </div>

              <Button onClick={handleDownload} size='md' className='shrink-0'>
                <Download className='w-4 h-4' />
                <span>Download File</span>
              </Button>
            </div>

            {/* Parsed Text Preview Section */}
            {textContent && (
              <div className='bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3'>
                <div className='flex items-center justify-between border-b border-slate-800/80 pb-3'>
                  <div className='flex items-center gap-2'>
                    <CheckCircle2 className='w-4 h-4 text-emerald-400' />
                    <span className='text-xs font-semibold text-slate-200'>
                      Extracted Text Content
                    </span>
                  </div>
                  <Button variant='ghost' size='sm' onClick={handleCopyText}>
                    {copied ? (
                      <Check className='w-3.5 h-3.5 text-emerald-400' />
                    ) : (
                      <Copy className='w-3.5 h-3.5' />
                    )}
                    <span>{copied ? 'Copied' : 'Copy Text'}</span>
                  </Button>
                </div>
                <div className='max-h-[450px] overflow-auto font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap p-2'>
                  {textContent}
                </div>
              </div>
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
              <p className='text-xs text-slate-500 mt-2 max-w-sm'>
                Direct in-browser inline preview is optimized for PDF and Text
                files. Click below to securely download the original file.
              </p>
            </div>
            <Button onClick={handleDownload} size='md' className='mt-2'>
              <Download className='w-4 h-4' />
              <span>Download File</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
