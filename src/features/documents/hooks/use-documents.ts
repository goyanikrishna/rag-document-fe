import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentApi } from '../services/document.api';
import { queryKeys } from '@/lib/query-keys';
import { showToast } from '@/lib/toast';
import { handleApiError } from '@/lib/error-handler';
import { DocumentFilterInput } from '../schemas/document.schema';

export function useDocuments(params?: DocumentFilterInput) {
  return useQuery({
    queryKey: queryKeys.documents.list(params),
    queryFn: () => documentApi.getDocuments(params),
    // Auto poll every 4 seconds if any document is currently in PROCESSING or PENDING state
    refetchInterval: (query) => {
      const docs = query.state.data?.data;
      if (Array.isArray(docs)) {
        const hasProcessing = docs.some(
          (doc) => doc.status === 'PROCESSING' || doc.status === 'PENDING',
        );
        if (hasProcessing) return 4000;
      }
      return false;
    },
  });
}

export function useDocumentDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.documents.detail(id),
    queryFn: () => documentApi.getDocumentById(id),
    enabled: !!id,
    refetchInterval: (query) => {
      const doc = query.state.data;
      if (doc && (doc.status === 'PROCESSING' || doc.status === 'PENDING')) {
        return 3000;
      }
      return false;
    },
  });
}

export function useDocumentFile(id: string) {
  return useQuery({
    queryKey: queryKeys.documents.file(id),
    queryFn: () => documentApi.getDocumentFile(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useDocumentContent(id: string, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.documents.detail(id), 'content'],
    queryFn: () => documentApi.getDocumentContent(id),
    enabled: !!id && enabled,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => documentApi.uploadDocument(file),
    onSuccess: (res) => {
      if (res?.message) {
        showToast.success(res.message);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => documentApi.deleteDocument(id),
    onSuccess: (res) => {
      if (res?.message) {
        showToast.success(res.message);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
    onError: (error) => {
      handleApiError(error);
    },
  });
}
