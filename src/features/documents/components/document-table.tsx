'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IDocumentItem, IDocumentTableProps } from '../types/document.types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { StatusBadge } from './status-badge';
import { formatBytes, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { KebabMenu } from '@/components/ui/kebab-menu';
import { useDeleteDocument } from '../hooks/use-documents';
import { documentApi } from '../services/document.api';
import { handleApiError } from '@/lib/error-handler';
import {
  FileText,
  Trash2,
  MessageSquare,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Eye,
  Download,
  Upload,
} from 'lucide-react';

export interface IDocumentTableComponentProps {
  documents: IDocumentItem[];
  isLoading: boolean;
  total: number;
  page: number;
  limit: number;
  onPageChange: (newPage: number) => void;
  search: string;
  onSearchChange: (val: string) => void;
  onUploadClick?: () => void;
}

export type DocumentTableProps = IDocumentTableComponentProps;

export function DocumentTable({
  documents,
  isLoading,
  total,
  page,
  limit,
  onPageChange,
  search,
  onSearchChange,
  onUploadClick,
}: IDocumentTableComponentProps) {
  const [deleteTarget, setDeleteTarget] = useState<IDocumentItem | null>(null);
  const { mutate: deleteDoc, isPending: isDeleting } = useDeleteDocument();

  const [openKebabId, setOpenKebabId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownload = async (doc: IDocumentItem) => {
    try {
      setDownloadingId(doc.id);
      const blob = await documentApi.getDocumentFile(doc.id);
      const url = URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = doc.original_name;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      handleApiError(err, 'Failed to download document file');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteDoc(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
        if (documents.length === 1 && page > 1) {
          onPageChange(page - 1);
        }
      },
    });
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className='flex flex-col flex-1 min-h-0 h-full justify-between space-y-4'>
      <div className='flex flex-col flex-1 min-h-0 space-y-4'>
        {/* Search and Action Toolbar */}
        <div className='flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/40 p-3 rounded-xl border border-slate-800 shrink-0'>
          <div className='w-full sm:w-80'>
            <Input
              placeholder='Search documents by name...'
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              leftIcon={<Search className='w-4 h-4 text-slate-400' />}
            />
          </div>

          {onUploadClick && (
            <Button
              onClick={onUploadClick}
              size='md'
              className='w-full sm:w-auto shrink-0'
            >
              <Upload className='w-4 h-4' />
              <span>Upload Document</span>
            </Button>
          )}
        </div>

        {/* Table Content */}
        <Table containerClassName='flex-1 min-h-0 flex flex-col justify-between'>
          <TableHeader>
            <TableRow>
              <TableHead className='w-auto'>Document</TableHead>
              <TableHead className='w-32'>Size</TableHead>
              <TableHead className='w-36'>Status</TableHead>
              <TableHead className='w-48'>Uploaded</TableHead>
              <TableHead className='w-20 text-right'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i} disableHover>
                  <TableCell colSpan={5}>
                    <div className='h-6 bg-slate-800/40 rounded animate-pulse w-full' />
                  </TableCell>
                </TableRow>
              ))
            ) : documents.length === 0 ? (
              <TableRow disableHover>
                <TableCell
                  colSpan={5}
                  className='text-center py-12 text-slate-400'
                >
                  <FileText className='w-10 h-10 mx-auto text-slate-600 mb-2' />
                  <p className='font-medium text-slate-300'>
                    No documents found
                  </p>
                  <p className='text-xs text-slate-500 mt-1'>
                    Upload a document above to get started with RAG AI.
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className='w-auto'>
                    {doc.status === 'FAILED' ? (
                      <div className='flex items-center gap-3'>
                        <div className='p-2 bg-red-500/10 rounded-lg text-red-400 shrink-0'>
                          <FileText className='w-5 h-5' />
                        </div>
                        <div className='min-w-0 flex-1'>
                          <p className='font-medium text-slate-300 truncate'>
                            {doc.original_name}
                          </p>
                          <p className='text-xs text-slate-500 uppercase'>
                            {doc.mime_type.split('/')[1] || 'Document'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <Link
                        href={`/documents/${doc.id}`}
                        className='flex items-center gap-3 group'
                      >
                        <div className='p-2 bg-slate-800/80 rounded-lg text-blue-400 group-hover:bg-blue-600/20 group-hover:text-blue-300 transition-colors shrink-0'>
                          <FileText className='w-5 h-5' />
                        </div>
                        <div className='min-w-0 flex-1'>
                          <p className='font-medium text-slate-200 group-hover:text-blue-400 transition-colors truncate'>
                            {doc.original_name}
                          </p>
                          <p className='text-xs text-slate-500 uppercase'>
                            {doc.mime_type.split('/')[1] || 'Document'}
                          </p>
                        </div>
                      </Link>
                    )}
                  </TableCell>
                  <TableCell className='w-32 text-xs text-slate-300'>
                    {formatBytes(doc.file_size)}
                  </TableCell>
                  <TableCell className='w-36'>
                    <StatusBadge status={doc.status} />
                  </TableCell>
                  <TableCell className='w-48 text-xs text-slate-400'>
                    {formatDate(doc.uploaded_at)}
                  </TableCell>
                  <TableCell className='w-20 text-right'>
                    <div className='flex items-center justify-end'>
                      <KebabMenu
                        isOpen={openKebabId === doc.id}
                        onToggle={() =>
                          setOpenKebabId((prev) =>
                            prev === doc.id ? null : doc.id,
                          )
                        }
                        onClose={() => setOpenKebabId(null)}
                        items={[
                          ...(doc.status !== 'FAILED'
                            ? [
                                {
                                  label: 'View Document',
                                  icon: Eye,
                                  href: `/documents/${doc.id}?tab=viewer`,
                                },
                              ]
                            : []),
                          ...(doc.status === 'READY'
                            ? [
                                {
                                  label: 'Ask AI Q&A',
                                  icon: MessageSquare,
                                  href: `/documents/${doc.id}?tab=chat`,
                                },
                              ]
                            : []),
                          ...(doc.status !== 'FAILED'
                            ? [
                                {
                                  label:
                                    downloadingId === doc.id
                                      ? 'Downloading...'
                                      : 'Download File',
                                  icon: Download,
                                  onClick: () => handleDownload(doc),
                                  disabled: downloadingId === doc.id,
                                },
                              ]
                            : []),
                          {
                            label: 'Delete Document',
                            icon: Trash2,
                            onClick: () => setDeleteTarget(doc),
                            variant: 'danger',
                          },
                        ]}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className='flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-slate-900/40 border border-slate-800 rounded-xl text-xs text-slate-400'>
          <div className='flex items-center gap-2'>
            <span>Page</span>
            <select
              value={page}
              onChange={(e) => onPageChange(Number(e.target.value))}
              className='bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-blue-500 font-semibold cursor-pointer'
              aria-label='Select page number'
            >
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <span>
              of{' '}
              <span className='font-semibold text-slate-200'>{totalPages}</span>{' '}
              ({total} items)
            </span>
          </div>

          <div className='flex items-center gap-1.5'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
            >
              <ChevronLeft className='w-4 h-4' />
              <span className='hidden sm:inline'>Previous</span>
            </Button>

            {/* Numeric Page Buttons */}
            <div className='flex items-center gap-1'>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => {
                  if (totalPages <= 7) return true;
                  if (p === 1 || p === totalPages) return true;
                  if (Math.abs(p - page) <= 1) return true;
                  return false;
                })
                .map((p, index, array) => {
                  const showEllipsis = index > 0 && p - array[index - 1] > 1;
                  return (
                    <div key={p} className='flex items-center gap-1'>
                      {showEllipsis && (
                        <span className='px-1 text-slate-600 text-xs select-none'>
                          ...
                        </span>
                      )}
                      <button
                        onClick={() => onPageChange(p)}
                        className={`w-7 h-7 text-xs font-medium rounded-lg transition-all ${
                          p === page
                            ? 'bg-blue-600 text-white font-bold shadow-sm'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-slate-800/60'
                        }`}
                      >
                        {p}
                      </button>
                    </div>
                  );
                })}
            </div>

            <Button
              variant='outline'
              size='sm'
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
            >
              <span className='hidden sm:inline'>Next</span>
              <ChevronRight className='w-4 h-4' />
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title='Delete Document'
        description='Are you sure you want to permanently delete this document?'
        footer={
          <>
            <Button
              variant='ghost'
              onClick={() => setDeleteTarget(null)}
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
                {deleteTarget?.original_name}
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
