export enum AIProvider {
  GEMINI = 'GEMINI',
  OPENAI = 'OPENAI',
  ANTHROPIC = 'ANTHROPIC',
  GROQ = 'GROQ',
  OPENROUTER = 'OPENROUTER',
}

export enum AIEmbeddingProvider {
  GEMINI = 'GEMINI',
  OPENAI = 'OPENAI',
}

export enum AIAuthType {
  BYOK = 'BYOK',
  OAUTH = 'OAUTH',
}

export enum AIKeyStatus {
  ACTIVE = 'ACTIVE',
  INVALID = 'INVALID',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  MODEL_UNAVAILABLE = 'MODEL_UNAVAILABLE',
}
