export enum PublicRoutes {
  LOGIN = '/login',
  REGISTER = '/register',
}

export enum ProtectedRoutes {
  DOCUMENTS = '/documents',
  QUERY = '/query',
  EMBED = '/embed',
  AI_SETTINGS = '/ai-settings',
}

export enum ApiRoutes {
  AUTH_LOGIN = '/auth/login',
  AUTH_REGISTER = '/auth/register',
  AUTH_ME = '/auth/me',
  AUTH_LOGOUT = '/auth/logout',
  DOCUMENTS = '/documents',
  RAG_QUERY = '/rag/query',
  RAG_HISTORY = '/rag/history',
  WIDGET_SETTINGS = '/widget/settings',
  WIDGET_ROTATE_KEY = '/widget/rotate-key',
  AI_CONFIG = '/ai-config',
  AI_CONFIG_KEY = '/ai-config/key',
  AI_CONFIG_MODELS = '/ai-config/models',
  AI_CONFIG_REINDEX = '/ai-config/reindex',
  AI_CONFIG_USAGE = '/ai-config/usage',
  AI_CONFIG_OPENROUTER_AUTHORIZE = '/ai-config/oauth/openrouter/authorize',
}
