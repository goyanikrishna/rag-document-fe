'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { queryKeys } from '@/lib/query-keys';
import { handleApiError } from '@/lib/error-handler';
import { aiConfigApi } from '../services/ai-config.api';
import { AIProvider } from '../enums/ai-config.enum';
import { IUpdateAIConfigPayload } from '../types/ai-config.types';

export function useAIConfig() {
  return useQuery({
    queryKey: queryKeys.aiConfig.detail,
    queryFn: () => aiConfigApi.getConfig(),
  });
}

export function useAIModels(provider: AIProvider) {
  return useQuery({
    queryKey: queryKeys.aiConfig.models(provider),
    queryFn: () => aiConfigApi.getModels(provider),
  });
}

export function useAIUsage() {
  return useQuery({
    queryKey: queryKeys.aiConfig.usage,
    queryFn: () => aiConfigApi.getUsage(),
  });
}

export function useUpdateAIConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IUpdateAIConfigPayload) => aiConfigApi.updateConfig(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.aiConfig.detail, data);
      queryClient.invalidateQueries({ queryKey: queryKeys.aiConfig.models(data.provider) });
      toast.success('AI configuration verified and saved.');
    },
    onError: (err) => {
      handleApiError(err, 'Failed to verify and save AI configuration.');
    },
  });
}

export function useReindexDocuments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => aiConfigApi.reindexDocuments(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.aiConfig.detail });
      toast.success(`Re-indexed ${data.reindexed_count} document(s).`);
    },
    onError: (err) => {
      handleApiError(err, 'Failed to re-index documents.');
    },
  });
}

export function useDeleteAIKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => aiConfigApi.deleteKey(),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.aiConfig.detail, data);
      toast.success('Stored AI API keys removed.');
    },
    onError: (err) => {
      handleApiError(err, 'Failed to remove API keys.');
    },
  });
}
