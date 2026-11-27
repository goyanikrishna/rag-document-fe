export enum PublicRoutes {
  LOGIN = '/login',
  REGISTER = '/register',
}

export enum ProtectedRoutes {
  DOCUMENTS = '/documents',
  QUERY = '/query',
  EMBED = '/embed',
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
}
