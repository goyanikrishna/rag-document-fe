import { DocumentStatus } from '../enums/document.enum';

export interface IDocumentItem {
  id: string;
  user_id?: string;
  original_name: string;
  file_name?: string;
  filename?: string;
  mime_type: string;
  file_size: number;
  size?: number;
  status: DocumentStatus | 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
  error_message?: string | null;
  total_pages?: number | null;
  chunk_count?: number | null;
  uploaded_at: string;
  processed_at?: string | null;
}

export interface IGetDocumentsParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export interface IUploadDocumentResponse {
  document: IDocumentItem;
}

export interface IDocumentTableProps {
  documents: IDocumentItem[];
  isLoading: boolean;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
}

export interface IFileUploaderProps {
  onSuccess?: () => void;
}

export interface IDocumentViewerProps {
  document: IDocumentItem;
  isOpen: boolean;
  onClose: () => void;
}

export interface IStatusBadgeProps {
  status: DocumentStatus | 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
  className?: string;
}
