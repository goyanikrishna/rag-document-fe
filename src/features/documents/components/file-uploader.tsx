'use client';

import { useState } from 'react';
import { Dropzone } from '@/components/ui/dropzone';
import { Button } from '@/components/ui/button';
import { useUploadDocument } from '../hooks/use-documents';
import { IFileUploaderProps } from '../types/document.types';
import { Upload } from 'lucide-react';

export type FileUploaderProps = IFileUploaderProps;

export function FileUploader({ onSuccess }: IFileUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { mutate: upload, isPending } = useUploadDocument();

  const handleUpload = () => {
    if (!selectedFile) return;
    upload(selectedFile, {
      onSuccess: () => {
        setSelectedFile(null);
        if (onSuccess) onSuccess();
      },
    });
  };

  return (
    <div className='space-y-4'>
      <Dropzone
        selectedFile={selectedFile}
        onFileSelect={setSelectedFile}
        onClear={() => setSelectedFile(null)}
        isLoading={isPending}
      />

      {selectedFile && (
        <div className='flex justify-end gap-2'>
          <Button
            type='button'
            variant='ghost'
            onClick={() => setSelectedFile(null)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type='button' onClick={handleUpload} isLoading={isPending}>
            <Upload className='w-4 h-4' />
            <span>Upload Document</span>
          </Button>
        </div>
      )}
    </div>
  );
}
