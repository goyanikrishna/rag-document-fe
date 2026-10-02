import { apiClient } from '@/lib/api-client';
import {
  IRAGQueryRequest,
  IRAGQueryResponse,
  IQueryHistoryItem,
  IHistoryPagination,
  IQueryHistoryResponse,
} from '../types/rag.types';

export type { IQueryHistoryItem, IHistoryPagination, IQueryHistoryResponse };
export type QueryHistoryItem = IQueryHistoryItem;
export type HistoryPagination = IHistoryPagination;
export type QueryHistoryResponse = IQueryHistoryResponse;

export const ragApi = {
  query: async (payload: IRAGQueryRequest): Promise<IRAGQueryResponse> => {
    const res = await apiClient.post('/rag/query', payload);
    return res.data?.data || res.data;
  },

  queryDocument: async (
    documentId: string,
    payload: { question: string; stream?: boolean },
  ): Promise<IRAGQueryResponse> => {
    const res = await apiClient.post(`/rag/${documentId}/query`, payload);
    return res.data?.data || res.data;
  },

  getQueryHistory: async (params?: {
    document_id?: string;
    page?: number;
    limit?: number;
  }): Promise<IQueryHistoryResponse> => {
    const res = await apiClient.get('/rag/history', { params });
    return res.data?.data || res.data;
  },
};
