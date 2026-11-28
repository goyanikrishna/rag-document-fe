export const queryKeys = {
  auth: {
    user: ['auth', 'user'] as const,
  },
  documents: {
    all: ['documents'] as const,
    list: (params?: Record<string, any>) =>
      ['documents', 'list', params || {}] as const,
    detail: (id: string) => ['documents', 'detail', id] as const,
    file: (id: string) => ['documents', 'file', id] as const,
  },
  rag: {
    query: (question: string) => ['rag', 'query', question] as const,
  },
  widget: {
    settings: ['widget', 'settings'] as const,
  },
  aiConfig: {
    detail: ['ai-config', 'detail'] as const,
    models: (provider: string) => ['ai-config', 'models', provider] as const,
    usage: ['ai-config', 'usage'] as const,
  },
};
