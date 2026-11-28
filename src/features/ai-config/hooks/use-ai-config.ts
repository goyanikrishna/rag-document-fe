'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { queryKeys } from '@/lib/query-keys';
import { handleApiError } from '@/lib/error-handler';
import { aiConfigApi } from '../services/ai-config.api';
import { IUpdateAIConfigPayload } from '../types/ai-config.types';

export function useAIConfig() {
  return useQuery({
    queryKey: queryKeys.aiConfig.detail,
    queryFn: () => aiConfigApi.getConfig(),
  });
}

export function useUpdateAIConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IUpdateAIConfigPayload) => aiConfigApi.updateConfig(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.aiConfig.detail, data);
      toast.success('Gemini API key verified and saved.');
    },
    onError: (err) => {
      handleApiError(err, 'Failed to verify and save API key.');
    },
  });
}

export function useDeleteAIKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => aiConfigApi.deleteKey(),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.aiConfig.detail, data);
      toast.success('Stored Gemini API key removed.');
    },
    onError: (err) => {
      handleApiError(err, 'Failed to remove API key.');
    },
  });
}
