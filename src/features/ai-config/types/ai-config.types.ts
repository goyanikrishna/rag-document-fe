import { AIKeyStatus } from '../enums/ai-config.enum';

export interface IAIConfig {
  llm_model: string;
  embedding_model: string;
  has_api_key: boolean;
  key_last4: string | null;
  key_status: AIKeyStatus;
  platform_fallback_enabled: boolean;
}

export interface IUpdateAIConfigPayload {
  api_key?: string;
  llm_model?: string;
  embedding_model?: string;
}

export interface IAISettingsFormProps {
  config: IAIConfig;
}
