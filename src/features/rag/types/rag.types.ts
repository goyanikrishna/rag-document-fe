import { MessageSender } from '../enums/rag.enum';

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

export interface IQueryHistoryItem {
  id: string;
  user_id?: string;
  document_id?: string | null;
  document_name?: string | null;
  question: string;
  answer: string;
  sources?: ISourceCitation[];
  created_at?: string;
}

export interface IHistoryPagination {
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  total_pages?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
  has_next_page?: boolean;
  has_prev_page?: boolean;
}

export interface IQueryHistoryResponse {
  history?: IQueryHistoryItem[];
  data?: IQueryHistoryItem[];
  pagination?: IHistoryPagination;
}

export interface IChatMessage {
  id: string;
  sender: MessageSender | 'user' | 'assistant';
  content: string;
  sources?: ISourceCitation[];
  timestamp?: string;
  isStreaming?: boolean;
}

export interface IChatWindowProps {
  documentId?: string;
  documentName?: string;
}

export interface IMessageItemProps {
  message: IChatMessage;
}

export interface ISourceCitationCardProps {
  citation: ISourceCitation;
}

export interface ISSEPayload {
  question: string;
  document_id?: string;
  stream?: boolean;
}

export interface IUseSSEStreamReturn {
  streamQuery: (
    endpoint: string,
    payload: ISSEPayload,
    onChunk?: (text: string) => void,
    onSourcesReceived?: (sources: ISourceCitation[]) => void,
    onComplete?: (finalText: string, finalSources: ISourceCitation[]) => void,
    onError?: (errorMessage: string) => void,
  ) => Promise<void>;
  isStreaming: boolean;
  streamedText: string;
  sources: ISourceCitation[];
}
