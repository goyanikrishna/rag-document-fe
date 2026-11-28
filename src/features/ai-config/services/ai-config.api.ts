import { apiClient } from '@/lib/api-client';
import { ApiRoutes } from '@/enums/routes.enum';
import { AIProvider } from '../enums/ai-config.enum';
import {
  IAIConfig,
  IAIUsageSummary,
  IProviderModelCatalog,
  IReindexResponse,
  IUpdateAIConfigPayload,
} from '../types/ai-config.types';

export const aiConfigApi = {
  getConfig: async (): Promise<IAIConfig> => {
    const res = await apiClient.get(ApiRoutes.AI_CONFIG);
    return res.data?.data || res.data;
  },

  getModels: async (provider: AIProvider): Promise<IProviderModelCatalog> => {
    const res = await apiClient.get(ApiRoutes.AI_CONFIG_MODELS, { params: { provider } });
    return res.data?.data || res.data;
  },

  getUsage: async (): Promise<IAIUsageSummary> => {
    const res = await apiClient.get(ApiRoutes.AI_CONFIG_USAGE);
    return res.data?.data || res.data;
  },

  updateConfig: async (payload: IUpdateAIConfigPayload): Promise<IAIConfig> => {
    const res = await apiClient.put(ApiRoutes.AI_CONFIG, payload);
    return res.data?.data || res.data;
  },

  reindexDocuments: async (): Promise<IReindexResponse> => {
    const res = await apiClient.post(ApiRoutes.AI_CONFIG_REINDEX);
    return res.data?.data || res.data;
  },

  deleteKey: async (): Promise<IAIConfig> => {
    const res = await apiClient.delete(ApiRoutes.AI_CONFIG_KEY);
    return res.data?.data || res.data;
  },

  getOpenRouterAuthorizeUrl: async (): Promise<string> => {
    const res = await apiClient.get(ApiRoutes.AI_CONFIG_OPENROUTER_AUTHORIZE);
    return res.data?.data?.authorize_url;
  },
};
