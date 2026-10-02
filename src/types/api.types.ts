export interface IUser {
  id: string;
  email: string;
  name: string;
  created_at: string;
  updated_at?: string;
}

export interface IAuthTokens {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
}

export interface IAuthResponse {
  user: IUser;
  token: string;
  tokens?: IAuthTokens;
}

export interface IDocumentItem {
  id: string;
  user_id?: string;
  original_name: string;
  file_name?: string;
  filename?: string;
  mime_type: string;
  file_size: number;
  size?: number;
  status: 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
  error_message?: string | null;
  total_pages?: number | null;
  chunk_count?: number | null;
  uploaded_at: string;
  processed_at?: string | null;
}

export interface IPaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ISourceCitation {
  document_id: string;
  document_name: string;
  page_number?: number | null;
  similarity_score?: number | null;
  snippet?: string | null;
}

export interface IRAGQueryRequest {
  question: string;
  document_id?: string;
  stream?: boolean;
}

export interface IRAGQueryResponse {
  answer: string;
  question: string;
  sources: ISourceCitation[];
}

export interface IApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
}

export interface IApiErrorResponse {
  success: false;
  message: string;
  error?: {
    code: string;
    details?: unknown;
  };
}

// Aliases for backwards compatibility
export type User = IUser;
export type AuthTokens = IAuthTokens;
export type AuthResponse = IAuthResponse;
export type DocumentItem = IDocumentItem;
export type PaginatedResponse<T> = IPaginatedResponse<T>;
export type SourceCitation = ISourceCitation;
export type RAGQueryRequest = IRAGQueryRequest;
export type RAGQueryResponse = IRAGQueryResponse;
export type ApiResponse<T = unknown> = IApiResponse<T>;
export type ApiErrorResponse = IApiErrorResponse;
