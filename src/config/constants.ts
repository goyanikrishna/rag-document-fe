export const APP_NAME = 'Document Intelligence RAG';

export enum PublicRoutes {
  LOGIN = '/login',
  REGISTER = '/register',
}

export enum ProtectedRoutes {
  DOCUMENTS = '/documents',
  QUERY = '/query',
}

export const DOCUMENT_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  READY: 'READY',
  FAILED: 'FAILED',
} as const;

export type DocumentStatus =
  (typeof DOCUMENT_STATUS)[keyof typeof DOCUMENT_STATUS];

export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
];

export const ALLOWED_FILE_EXTENSIONS = ['.pdf', '.docx', '.doc', '.txt'];

export const MAX_FILE_SIZE_MB = 20;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const DEFAULT_PAGINATION = {
  PAGE: 1,
  LIMIT: 10,
};
