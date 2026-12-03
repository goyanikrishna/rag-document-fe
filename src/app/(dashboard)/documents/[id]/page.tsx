'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  useDocumentDetail,
  useDeleteDocument,
  useDocumentFile,
  useDocumentContent,
} from '@/features/documents/hooks/use-documents';
import { StatusBadge } from '@/features/documents/components/status-badge';
import { DocumentViewer } from '@/features/documents/components/document-viewer';
import { ChatWindow } from '@/features/rag/components/chat-window';
import { formatBytes, formatDate } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { KebabMenu } from '@/components/ui/kebab-menu';
import {
  Calendar,
  HardDrive,
  ArrowLeft,
  Trash2,
  Eye,
  MessageSquare,
  Columns,
  AlertTriangle,
  Download,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import Link from 'next/link';

export default function SingleDocumentPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const tabParam = searchParams.get('tab');
  const resolvedInitialTab =
    tabParam === 'chat' || tabParam === 'split' || tabParam === 'viewer'
      ? tabParam
      : 'viewer';

  const [activeTab, setActiveTab] = useState<'viewer' | 'chat' | 'split'>(
    resolvedInitialTab,
  );

  useEffect(() => {
    if (tabParam === 'chat' || tabParam === 'split' || tabParam === 'viewer') {
      setActiveTab(tabParam);
    }
  }, [tabParam]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const { data: document, isLoading, error } = useDocumentDetail(id);
  const { mutate: deleteDoc, isPending: isDeleting } = useDeleteDocument();

  const isNotFailed = Boolean(document && document.status !== 'FAILED');
  const mime = (document?.mime_type || '').toLowerCase();
  const docName = (document?.original_name || '').toLowerCase();
  const isText = mime.includes('text') || docName.endsWith('.txt');
  const isDocx =
    mime.includes('wordprocessingml') ||
    mime.includes('msword') ||
    docName.endsWith('.docx') ||
    docName.endsWith('.doc');

  const { data: fileBlob } = useDocumentFile(isNotFailed ? id : '');
  const { data: extractedDocxText } = useDocumentContent(
    id,
    isNotFailed && isDocx,
  );

  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string | null>(null);
  const [textTabUrl, setTextTabUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!fileBlob) return;
    const url = URL.createObjectURL(fileBlob);
    setBlobUrl(url);
    if (isText) {
      fileBlob
        .text()
        .then((txt) => setTextContent(txt))
        .catch(() => {});
    }
    return () => {
      URL.revokeObjectURL(url);
      setBlobUrl(null);
      setTextContent(null);
    };
  }, [fileBlob, isText]);

  useEffect(() => {
    if (!isDocx || !extractedDocxText) {
      setTextTabUrl(null);
      return;
    }
    const textBlob = new Blob([extractedDocxText], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(textBlob);
    setTextTabUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [isDocx, extractedDocxText]);

  const displayedText = isDocx ? (extractedDocxText ?? null) : textContent;
  const newTabUrl = isDocx ? textTabUrl || blobUrl : blobUrl;

  const handleCopyText = () => {
    if (!displayedText) return;
    navigator.clipboard.writeText(displayedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!fileBlob || !document) return;
    const downloadUrl = blobUrl || URL.createObjectURL(fileBlob);
    const a = window.document.createElement('a');
    a.href = downloadUrl;
    a.download = document.original_name;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    if (!blobUrl) {
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    }
  };

  const handleDeleteConfirm = () => {
    if (!document) return;
    deleteDoc(document.id, {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        router.push('/documents');
      },
    });
  };

  // Skeleton Loading State
  if (isLoading) {
    return (
      <div className='flex flex-col flex-1 w-full space-y-4 animate-pulse'>
        <div className='h-10 w-full bg-slate-900/60 rounded-xl border border-slate-800' />
        <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className='h-16 bg-slate-900/60 rounded-xl border border-slate-800'
            />
          ))}
        </div>
        <div className='flex-1 min-h-[500px] bg-slate-900/60 rounded-2xl border border-slate-800 flex items-center justify-center'>
          <Spinner size='lg' label='Loading document metadata & status...' />
        </div>
      </div>
    );
  }

  // Error 404 / 403 handling state
  if (error || !document) {
    const status = (error as any)?.response?.status;
    const isNotFound = status === 404 || !document;
    const isForbidden = status === 403;

    return (
      <div className='flex flex-col items-center justify-center flex-1 min-h-[60vh] w-full'>
        <div className='p-8 text-center bg-slate-900/80 border border-slate-800 rounded-2xl max-w-md w-full space-y-4 shadow-xl'>
          <div className='p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 w-fit mx-auto'>
            <AlertTriangle className='w-10 h-10' />
          </div>
          <div>
            <h3 className='text-lg font-bold text-slate-200'>
              {isForbidden ? '403 Forbidden Access' : '404 Document Not Found'}
            </h3>
            <p className='text-xs text-slate-400 mt-1'>
              {isForbidden
                ? 'You do not have administrative permission to view this document.'
                : 'The document ID does not exist or has been permanently deleted.'}
            </p>
          </div>
          <Link
            href='/documents'
            className='inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-xs font-medium rounded-xl hover:bg-blue-500 transition-colors w-full justify-center'
          >
            <ArrowLeft className='w-4 h-4' />
            <span>Back to Document Repository</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='flex flex-col flex-1 h-full min-h-0 space-y-4 w-full'>
      {/* Top Naming & Control Card */}
      <div className='shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800'>
        <div className='flex items-center gap-3 min-w-0'>
          <Link
            href='/documents'
            className='p-2.5 text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800 rounded-xl transition-colors shrink-0'
            title='Back to Documents'
          >
            <ArrowLeft className='w-4 h-4' />
          </Link>
          <div className='min-w-0 flex-1'>
            <div className='flex items-center gap-2 min-w-0'>
              <h1 className='text-base sm:text-lg font-bold text-slate-100 truncate min-w-0'>
                {document.original_name}
              </h1>
              <StatusBadge status={document.status} />
            </div>
            <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1 font-mono'>
              <span>ID: {document.id}</span>
              <span>•</span>
              <span className='flex items-center gap-1 text-slate-300'>
                <HardDrive className='w-3.5 h-3.5 text-blue-400' />
                {formatBytes(document.file_size)}
              </span>
              <span>•</span>
              <span className='flex items-center gap-1 text-slate-300'>
                <Calendar className='w-3.5 h-3.5 text-emerald-400' />
                {formatDate(document.uploaded_at)}
              </span>
            </div>
          </div>
        </div>

        <div className='flex items-center gap-2 justify-end shrink-0 flex-wrap'>
          {document.status !== 'FAILED' && (
            <>
              {displayedText && (
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={handleCopyText}
                  title='Copy Text'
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

              <Button
                variant='ghost'
                size='sm'
                onClick={handleDownload}
                disabled={!fileBlob}
                title='Download File'
              >
                <Download className='w-3.5 h-3.5' />
                <span className='hidden sm:inline'>Download</span>
              </Button>

              {newTabUrl && (
                <a
                  href={newTabUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors'
                  title='Open in new tab'
                >
                  <ExternalLink className='w-3.5 h-3.5' />
                  <span className='hidden sm:inline'>New Tab</span>
                </a>
              )}
            </>
          )}

          <KebabMenu
            items={[
              ...(document.status !== 'FAILED'
                ? [
                    {
                      label: 'View Document',
                      icon: Eye,
                      onClick: () => setActiveTab('viewer'),
                    },
                    {
                      label: 'Ask AI Q&A',
                      icon: MessageSquare,
                      onClick: () => setActiveTab('chat'),
                    },
                    {
                      label: 'Split View',
                      icon: Columns,
                      onClick: () => setActiveTab('split'),
                    },
                  ]
                : []),
              {
                label: 'Delete Document',
                icon: Trash2,
                onClick: () => setIsDeleteModalOpen(true),
                variant: 'danger',
              },
            ]}
          />
        </div>
      </div>

      {/* Tab Panels Body */}
      <div className='flex-1 min-h-0 flex flex-col'>
        {document.status === 'FAILED' ? (
          <div className='flex flex-col items-center justify-center flex-1 min-h-[400px] bg-slate-900/40 rounded-2xl border border-red-500/20 p-8 text-center space-y-3'>
            <div className='p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400'>
              <AlertTriangle className='w-10 h-10' />
            </div>
            <h3 className='text-base font-semibold text-slate-200'>
              Document Processing Failed
            </h3>
            <p className='text-xs text-slate-400 max-w-md'>
              {document.error_message ||
                'This document failed during processing and cannot be viewed or downloaded.'}
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'viewer' && <DocumentViewer document={document} />}

            {activeTab === 'chat' && (
              <ChatWindow
                documentId={document.id}
                documentName={document.original_name}
              />
            )}

            {activeTab === 'split' && (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0 h-full'>
                <DocumentViewer document={document} />
                <ChatWindow
                  documentId={document.id}
                  documentName={document.original_name}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title='Delete Document'
        description='Are you sure you want to permanently delete this document?'
        footer={
          <>
            <Button
              variant='ghost'
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant='danger'
              onClick={handleDeleteConfirm}
              isLoading={isDeleting}
            >
              Delete Document
            </Button>
          </>
        }
      >
        <div className='flex items-start gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-slate-200 text-sm'>
          <AlertTriangle className='w-5 h-5 text-red-400 shrink-0 mt-0.5' />
          <div>
            <p className='font-semibold text-red-400'>Warning</p>
            <p className='text-xs text-slate-300 mt-1'>
              Deleting &quot;
              <span className='font-mono text-slate-100'>
                {document.original_name}
              </span>
              &quot; will remove all its vector embeddings and index cache. This
              action cannot be undone.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
