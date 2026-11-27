'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { queryKeys } from '@/lib/query-keys';
import { handleApiError } from '@/lib/error-handler';
import { widgetApi } from '../services/widget.api';
import { IUpdateWidgetSettingsPayload } from '../types/widget.types';

export function useWidgetSettings() {
  return useQuery({
    queryKey: queryKeys.widget.settings,
    queryFn: () => widgetApi.getSettings(),
  });
}

export function useUpdateWidgetSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IUpdateWidgetSettingsPayload) => widgetApi.updateSettings(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.widget.settings, data);
      toast.success('Widget settings saved.');
    },
    onError: (err) => {
      handleApiError(err, 'Failed to save widget settings.');
    },
  });
}

export function useRotateWidgetKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => widgetApi.rotateKey(),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.widget.settings, data);
      toast.success('Widget key rotated. Update your embedded script tags.');
    },
    onError: (err) => {
      handleApiError(err, 'Failed to rotate widget key.');
    },
  });
}
