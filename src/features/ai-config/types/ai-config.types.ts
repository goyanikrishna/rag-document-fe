export interface IAIConfig {
  provider: string;
  auth_type: string;
  llm_model: string;
  embedding_model: string;
  has_api_key: boolean;
  key_last4: string | null;
  key_status: 'ACTIVE' | 'INVALID' | 'QUOTA_EXCEEDED' | string;
  last_verified_at: string | null;
  platform_fallback_enabled: boolean;
}

export interface IUpdateAIConfigPayload {
  api_key?: string;
  llm_model?: string;
  embedding_model?: string;
}
