import {
  AIAuthType,
  AIEmbeddingProvider,
  AIKeyStatus,
  AIProvider,
} from '../enums/ai-config.enum';

export interface IAIConfig {
  provider: AIProvider;
  auth_type: AIAuthType;
  llm_model: string;
  fallback_llm_model: string | null;
  embedding_provider: AIEmbeddingProvider;
  embedding_model: string;
  has_api_key: boolean;
  key_last4: string | null;
  has_embedding_key: boolean;
  embedding_key_last4: string | null;
  key_status: AIKeyStatus;
  needs_reindex: boolean;
  platform_fallback_enabled: boolean;
}

export interface IUpdateAIConfigPayload {
  provider?: AIProvider;
  api_key?: string;
  llm_model?: string;
  fallback_llm_model?: string | null;
  embedding_provider?: AIEmbeddingProvider;
  embedding_model?: string;
  embedding_api_key?: string;
}

export interface IDiscoveredModel {
  id: string;
  label: string;
}

export interface IProviderModelCatalog {
  llm_models: IDiscoveredModel[];
  embedding_models: IDiscoveredModel[];
  supports_embeddings: boolean;
}

export interface IReindexResponse {
  reindexed_count: number;
  failed_count: number;
}

export interface IAIUsageSummary {
  total_requests: number;
  chat_requests: number;
  embedding_requests: number;
  avg_latency_ms: number;
}

export interface IAISettingsFormProps {
  config: IAIConfig;
}
