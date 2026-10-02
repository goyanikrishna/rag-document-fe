'use client';

import React from 'react';
import { Toaster } from 'react-hot-toast';
import { QueryProvider } from './query-provider';
import { AuthProvider } from './auth-provider';

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AuthProvider>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
          }}
        />
      </AuthProvider>
    </QueryProvider>
  );
}
