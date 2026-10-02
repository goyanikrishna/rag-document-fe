import { ReactNode } from 'react';

export interface IUser {
  id: string;
  email: string;
  name: string;
  created_at: string;
  updated_at?: string;
}

export interface IAuthTokens {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
}

export interface IAuthResponse {
  user: IUser;
  token: string;
  tokens?: IAuthTokens;
}

export interface ILoginCredentials {
  email: string;
  password?: string;
}

export interface IRegisterCredentials {
  name: string;
  email: string;
  password?: string;
}

export interface IAuthContextType {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: IAuthResponse) => void;
  logout: () => void;
}

export interface IAuthProviderProps {
  children: ReactNode;
}
