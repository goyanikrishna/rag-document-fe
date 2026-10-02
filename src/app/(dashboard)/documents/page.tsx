'use client';

import { useState, useEffect } from 'react';
import { useDocuments } from '@/features/documents/hooks/use-documents';
import { DocumentTable } from '@/features/documents/components/document-table';
import { FileUploader } from '@/features/documents/components/file-uploader';
import { Modal } from '@/components/ui/modal';
import { useDebounce } from '@/hooks/use-debounce';

export default function DocumentsPage() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useDocuments({
    search: debouncedSearch || undefined,
    sort: 'uploaded_at',
    order: 'desc',
    page,
    limit: 8,
  });

  const documents = data?.data || [];
  const total = data?.total || 0;

  // Automatically fall back to previous page if deletion or search empties the current page
  useEffect(() => {
    if (!isLoading && data) {
      const maxPage = Math.ceil(total / 8) || 1;
      if (page > maxPage) {
        setPage(maxPage);
      }
    }
  }, [data, isLoading, page, total]);

  return (
    <div className='flex flex-col flex-1 min-h-0 h-full w-full space-y-4'>
      {/* Document Table */}
      <DocumentTable
        documents={documents}
        isLoading={isLoading}
        total={total}
        page={page}
        limit={8}
        onPageChange={setPage}
        search={search}
        onSearchChange={setSearch}
        onUploadClick={() => setIsUploadModalOpen(true)}
      />

      {/* File Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title='Upload Document to RAG Engine'
        description='Select a file to parse, chunk, and embed into your vector index.'
        maxWidth='lg'
      >
        <FileUploader onSuccess={() => setIsUploadModalOpen(false)} />
      </Modal>
    </div>
  );
}
