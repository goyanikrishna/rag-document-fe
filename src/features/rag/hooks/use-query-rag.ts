import { useMutation, useQuery, useInfiniteQuery, InfiniteData } from '@tanstack/react-query';
import { ragApi, QueryHistoryResponse } from '../services/rag.api';
import { RAGQueryRequest, RAGQueryResponse } from '@/types/api.types';
import { handleApiError } from '@/lib/error-handler';

export function useQueryRAG() {
  return useMutation<RAGQueryResponse, Error, RAGQueryRequest>({
    mutationFn: (payload: RAGQueryRequest) => {
      if (payload.document_id) {
        return ragApi.queryDocument(payload.document_id, {
          question: payload.question,
          stream: false,
        });
      }
      return ragApi.query(payload);
    },
    onError: (error) => {
      handleApiError(error, 'Failed to fetch AI answer.');
    },
  });
}

export function useInfiniteQueryHistory(documentId?: string, limit: number = 10) {
  return useInfiniteQuery<
    QueryHistoryResponse,
    Error,
    InfiniteData<QueryHistoryResponse>,
    [string, string],
    number
  >({
    queryKey: ['query-history', documentId || 'global'],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      const res = await ragApi.getQueryHistory({
        document_id: documentId,
        page: pageParam,
        limit,
      });
      return res;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const rawList = Array.isArray(lastPage)
        ? lastPage
        : Array.isArray(lastPage?.history)
          ? lastPage.history
          : Array.isArray(lastPage?.data)
            ? lastPage.data
            : [];

      const pagination = lastPage?.pagination;
      if (pagination) {
        if (typeof pagination.hasNextPage === 'boolean') {
          return pagination.hasNextPage ? allPages.length + 1 : undefined;
        }
        if (typeof pagination.has_next_page === 'boolean') {
          return pagination.has_next_page ? allPages.length + 1 : undefined;
        }
        const totalPages =
          pagination.totalPages ||
          pagination.total_pages ||
          (pagination.total ? Math.ceil(pagination.total / (pagination.limit || limit)) : 0);
        if (totalPages > allPages.length) {
          return allPages.length + 1;
        }
        return undefined;
      }

      if (rawList.length >= limit) {
        return allPages.length + 1;
      }

      return undefined;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useQueryHistory(documentId?: string) {
  return useQuery({
    queryKey: ['query-history-single', documentId || 'global'],
    queryFn: async () => {
      const res = await ragApi.getQueryHistory(
        documentId ? { document_id: documentId } : undefined,
      );
      return res;
    },
    staleTime: 1000 * 60 * 5,
  });
}
