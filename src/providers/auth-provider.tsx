'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { IUser } from '@/types/api.types';
import { apiClient } from '@/lib/api-client';

export interface IAuthContextType {
  user: IUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setAuth: (user: IUser, token: string) => void;
  logout: () => void;
}

export interface IAuthProviderProps {
  children: React.ReactNode;
}

export type AuthContextType = IAuthContextType;
export type AuthProviderProps = IAuthProviderProps;

const AuthContext = createContext<IAuthContextType | undefined>(undefined);

export function AuthProvider({ children }: IAuthProviderProps) {
  const [user, setUser] = useState<IUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      document.cookie =
        'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
      window.location.href = '/login';
    }
  }, []);

  const setAuth = useCallback((newUser: IUser, newToken: string) => {
    setUser(newUser);
    setToken(newToken);
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(newUser));
      document.cookie = `token=${newToken}; path=/; max-age=86400; SameSite=Lax`;
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          // Verify with backend
          try {
            const res = await apiClient.get('/auth/me');
            if (res.data?.data?.user) {
              setUser(res.data.data.user);
              localStorage.setItem('user', JSON.stringify(res.data.data.user));
            }
          } catch (err) {
            // me endpoint might not exist or failed, keep local user
          }
        }
      } catch (err) {
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token,
        setAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
