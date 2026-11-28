import { apiClient } from '@/lib/api-client';
import { ApiRoutes } from '@/enums/routes.enum';
import { IAIConfig, IUpdateAIConfigPayload } from '../types/ai-config.types';

export const aiConfigApi = {
  getConfig: async (): Promise<IAIConfig> => {
    const res = await apiClient.get(ApiRoutes.AI_CONFIG);
    return res.data?.data || res.data;
  },

  updateConfig: async (payload: IUpdateAIConfigPayload): Promise<IAIConfig> => {
    const res = await apiClient.put(ApiRoutes.AI_CONFIG, payload);
    return res.data?.data || res.data;
  },

  deleteKey: async (): Promise<IAIConfig> => {
    const res = await apiClient.delete(ApiRoutes.AI_CONFIG_KEY);
    return res.data?.data || res.data;
  },
};
