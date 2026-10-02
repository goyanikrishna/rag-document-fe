# Document Intelligence RAG — Next.js Frontend Architecture & Implementation Plan

A comprehensive, production-ready, secure architectural blueprint for building the **Document Intelligence RAG Frontend** using **Next.js (App Router), TypeScript, TanStack Query v5, React Hot Toast, Yup, ESLint, and Prettier**.

---

## 1. Core Technology Stack

| Layer | Technology / Package | Purpose |
|---|---|---|
| **Framework** | Next.js 14+ (App Router) | React framework with Server Components & SSR |
| **Language** | TypeScript 5+ (Strict mode) | Type safety across API contracts and UI |
| **State & Data Fetching** | `@tanstack/react-query` v5 | Server-state management, caching, optimistic updates |
| **HTTP Client** | `axios` | HTTP requests with interceptors and cancel tokens |
| **Forms & Validation** | `react-hook-form` + `yup` + `@hookform/resolvers` | Form state management and schema validation |
| **Notifications** | `react-hot-toast` | Toast notification queue |
| **Styling** | Tailwind CSS / CSS Modules | Utility-first styling and UI design system |
| **Code Quality** | ESLint + Prettier + Husky + lint-staged | Code formatting, linting, and git hooks |

---

## 2. Production Folder Structure

```
document-rag-fe/
├── .eslintrc.json
├── .prettierrc
├── .env.example
├── next.config.js
├── package.json
├── tsconfig.json
├── public/
│   ├── favicon.ico
│   └── logo.svg
└── src/
    ├── app/                         # Next.js App Router Pages & Layouts
    │   ├── layout.tsx               # Root Layout with QueryClient & Toast Provider
    │   ├── page.tsx                 # Landing / Redirect Page
    │   ├── (auth)/                  # Auth Route Group
    │   │   ├── login/
    │   │   │   └── page.tsx
    │   │   └── register/
    │   │       └── page.tsx
    │   └── (dashboard)/             # Protected Dashboard Route Group
    │       ├── layout.tsx           # Dashboard Layout with Sidebar & Header
    │       ├── documents/
    │       │   ├── page.tsx         # Document List & Upload Dropzone
    │       │   └── [id]/
    │       │       └── page.tsx     # Single Document View & Single Q&A
    │       └── query/
    │           └── page.tsx         # Global Multi-Document AI Q&A Chat
    ├── components/                  # Shared UI Components
    │   ├── ui/
    │   │   ├── button.tsx
    │   │   ├── input.tsx
    │   │   ├── modal.tsx
    │   │   ├── table.tsx
    │   │   ├── badge.tsx
    │   │   ├── spinner.tsx
    │   │   └── dropzone.tsx
    │   └── layout/
    │       ├── sidebar.tsx
    │       ├── navbar.tsx
    │       └── user-avatar.tsx
    ├── config/                      # Application Constants & Env Config
    │   ├── env.ts
    │   └── constants.ts
    ├── features/                    # Modular Feature Domain Logic
    │   ├── auth/
    │   │   ├── components/          # LoginForm, RegisterForm
    │   │   ├── hooks/               # useLogin, useRegister, useLogout
    │   │   ├── schemas/             # auth.schema.ts (Yup)
    │   │   ├── services/            # auth.api.ts
    │   │   └── types/               # auth.types.ts
    │   ├── documents/
    │   │   ├── components/          # DocumentTable, FileUploader, StatusBadge
    │   │   ├── hooks/               # useDocuments, useUploadDocument, useDeleteDocument
    │   │   ├── schemas/             # document.schema.ts (Yup)
    │   │   ├── services/            # document.api.ts
    │   │   └── types/               # document.types.ts
    │   └── rag/
    │       ├── components/          # ChatWindow, MessageItem, SourceCitationCard
    │       ├── hooks/               # useQueryRAG, useStreamRAG (SSE reader)
    │       ├── schemas/             # rag.schema.ts (Yup)
    │       ├── services/            # rag.api.ts
    │       └── types/               # rag.types.ts
    ├── hooks/                       # Shared Custom React Hooks
    │   ├── use-auth.ts
    │   ├── use-debounce.ts
    │   └── use-sse.ts
    ├── lib/                         # Core Utilities & Library Wrappers
    │   ├── api-client.ts            # Axios instance with interceptors
    │   ├── query-client.ts          # TanStack Query Client instance & config
    │   ├── toast.ts                 # Notification helper functions
    │   └── utils.ts                 # File size formatters, date formatters
    ├── providers/                   # Context & Query Providers
    │   ├── app-provider.tsx         # Master Provider Wrapper
    │   ├── auth-provider.tsx        # Auth state context
    │   └── query-provider.tsx       # QueryClientProvider
    └── types/                       # Global Shared TypeScript Definitions
        ├── api.types.ts             # Standard API Response & Error Envelopes
        └── index.d.ts
```

---

## 3. Security Architecture

### 3.1 Token Management & Request Authorization
- Store JWT tokens in **HttpOnly Cookies** (preferred for production) or **Secure Encrypted Storage**.
- Attach the Bearer Token to all API calls using Axios Request Interceptor:
  ```typescript
  // src/lib/api-client.ts
  import axios from 'axios';
  import { env } from '@/config/env';

  export const apiClient = axios.create({
    baseURL: env.NEXT_PUBLIC_API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  apiClient.interceptors.request.use((config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  ```

### 3.2 Automated 401 Unauthorized Interceptor
- Handle expired or invalid tokens automatically across the entire app:
  ```typescript
  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          window.location.href = '/login?expired=true';
        }
      }
      return Promise.reject(error);
    }
  );
  ```

### 3.3 Protected Route Guards
- Use Next.js `middleware.ts` to inspect auth cookies / tokens before rendering protected dashboard pages:
  ```typescript
  // middleware.ts
  import { NextResponse } from 'next/server';
  import type { NextRequest } from 'next/request';

  export function middleware(request: NextRequest) {
    const token = request.cookies.get('token')?.value;
    const isAuthPage = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/register');

    if (!token && !isAuthPage) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (token && isAuthPage) {
      return NextResponse.redirect(new URL('/documents', request.url));
    }

    return NextResponse.next();
  }

  export const config = {
    matcher: ['/documents/:path*', '/query/:path*', '/login', '/register'],
  };
  ```

---

## 4. API Client & TanStack Query Strategy

### 4.1 Query Key Factory Pattern
Eliminates magic strings in query invalidation:

```typescript
// src/lib/query-keys.ts
export const queryKeys = {
  auth: {
    user: ['auth', 'user'] as const,
  },
  documents: {
    all: ['documents'] as const,
    list: (params: Record<string, any>) => ['documents', 'list', params] as const,
    detail: (id: string) => ['documents', 'detail', id] as const,
  },
  rag: {
    query: (question: string) => ['rag', 'query', question] as const,
  },
};
```

### 4.2 Standardized Error Normalization
Convert backend error codes (`VALIDATION_ERROR`, `FORBIDDEN`, `NO_INDEXABLE_TEXT`) into user-friendly notifications:

```typescript
// src/lib/error-handler.ts
import { showToast } from '@/lib/toast';

export function handleApiError(error: any, fallbackMessage: string = 'An unexpected error occurred') {
  const backendMessage = error.response?.data?.message;
  const errorCode = error.response?.data?.error?.code;

  const errorMessage = backendMessage || fallbackMessage;
  showToast.error(`${errorMessage}${errorCode ? ` (${errorCode})` : ''}`);
}
```

---

## 5. Server-Sent Events (SSE) Real-Time Reader

Custom custom hook for LLM stream reader (`stream: true`):

```typescript
// src/features/rag/hooks/use-sse-stream.ts
import { useState, useCallback } from 'react';
import { env } from '@/config/env';

export function useSSEStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [sources, setSources] = useState<any[]>([]);

  const streamQuery = useCallback(async (endpoint: string, payload: { question: string }) => {
    setIsStreaming(true);
    setStreamedText('');
    setSources([]);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ ...payload, stream: true }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder('utf-8');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');

        for (const line of lines) {
          if (line.startsWith('event: metadata')) {
            const data = JSON.parse(line.replace('event: metadata\ndata: ', ''));
            setSources(data.sources || []);
          } else if (line.startsWith('event: content')) {
            const data = JSON.parse(line.replace('event: content\ndata: ', ''));
            setStreamedText((prev) => prev + data.text);
          } else if (line.startsWith('event: error')) {
            const data = JSON.parse(line.replace('event: error\ndata: ', ''));
            throw new Error(data.message);
          }
        }
      }
    } catch (err: any) {
      console.error('SSE Stream Error:', err.message);
    } finally {
      setIsStreaming(false);
    }
  }, []);

  return { streamQuery, isStreaming, streamedText, sources };
}
```

---

## 6. Form Validation Schemas (Yup)

```typescript
// src/features/auth/schemas/auth.schema.ts
import * as yup from 'yup';

export const registerSchema = yup.object({
  name: yup.string().trim().min(2, 'Name must be at least 2 characters').max(100).required('Name is required'),
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').max(128).required('Password is required'),
});

export const loginSchema = yup.object({
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().required('Password is required'),
});
```

```typescript
// src/features/documents/schemas/document.schema.ts
import * as yup from 'yup';

export const documentFilterSchema = yup.object({
  search: yup.string().trim().optional(),
  sort: yup.string().oneOf(['uploaded_at', 'original_name', 'size']).default('uploaded_at'),
  order: yup.string().oneOf(['asc', 'desc']).default('desc'),
  page: yup.number().min(1).default(1),
  limit: yup.number().min(1).max(100).default(20),
});
```

```typescript
// src/features/rag/schemas/rag.schema.ts
import * as yup from 'yup';

export const querySchema = yup.object({
  question: yup.string().trim().min(1, 'Question cannot be empty').max(1000, 'Question too long').required('Question is required'),
  stream: yup.boolean().default(false),
});
```

---

## 7. Step-by-Step Implementation Roadmap

```
Phase 1: Project Initialization & Configuration
  ├── Create Next.js 14 App Router project: `npx create-next-app@latest document-rag-fe`
  ├── Install dependencies: `@tanstack/react-query`, `axios`, `react-hook-form`, `yup`, `@hookform/resolvers`, `react-hot-toast`
  ├── Configure ESLint + Prettier + tsconfig.json (path alias `@/*`)
  └── Set up environment variables (`.env.local` & `src/config/env.ts`)

Phase 2: Core Foundation & API Layer
  ├── Implement `src/lib/api-client.ts` with Axios Bearer interceptor & 401 handler
  ├── Implement `src/lib/query-client.ts` with TanStack Query default settings
  ├── Implement `src/lib/toast.ts` with `react-hot-toast` wrappers
  └── Create Query Key Factory (`src/lib/query-keys.ts`)

Phase 3: State & Providers Setup
  ├── Create `src/providers/query-provider.tsx`
  ├── Create `src/providers/auth-provider.tsx`
  └── Wire Providers in `src/app/layout.tsx`

Phase 4: Authentication Feature Implementation
  ├── Create Yup schemas (`registerSchema`, `loginSchema`)
  ├── Build API services (`auth.api.ts`)
  ├── Create custom hooks (`useLogin`, `useRegister`, `useLogout`)
  ├── Build Register Page (`/register`) & Login Page (`/login`)
  └── Implement Next.js Auth Middleware (`middleware.ts`) for route protection

Phase 5: Document Management Feature Implementation
  ├── Create Document API service (`document.api.ts`)
  ├── Build `useDocuments` query hook with pagination, search, & sorting
  ├── Build `useUploadDocument` mutation hook with file dropzone UI
  ├── Build `useDeleteDocument` mutation hook with confirmation modal
  ├── Build Paginated Document Table (`/documents`)
  └── Display status badges (`PENDING`, `PROCESSING`, `READY`, `FAILED`)

Phase 6: Multi-Document & Single Document RAG Q&A Feature
  ├── Build custom SSE Hook (`useSSEStream`) for streaming responses
  ├── Build Global Multi-Document Chat Page (`/query`)
  ├── Build Single Document Detail & Q&A Page (`/documents/[id]`)
  └── Render Markdown AI responses + Source Citation Cards (document_name, page_number, similarity)

Phase 7: Testing, Polish & Production Audit
  ├── Verify all API request/response field names match backend `snake_case`
  ├── Audit Error Toast handling for 400, 401, 403, 404, 409, 429 errors
  └── Run ESLint, Prettier format, and production build (`npm run build`)
```

---

## 8. Definition of Done Checklist

- [ ] All API payload and response interfaces use `snake_case` field names (`user_id`, `original_name`, `mime_type`, `uploaded_at`, `processed_at`, `error_message`, `total_pages`, `document_id`, `document_name`, `page_number`).
- [ ] JWT Bearer Token automatically attached via Axios interceptors.
- [ ] Automated 401 token expiry handler clears storage and redirects to `/login`.
- [ ] All forms validated via `react-hook-form` + `yup` before API submission.
- [ ] Enum inputs (`sort`, `order`, `status`) strictly validated in UI and query params.
- [ ] File Upload dropzone limits file types to `.pdf`, `.docx`, `.doc`, `.txt` and size <= 20MB.
- [ ] SSE real-time streaming correctly reads `event: metadata`, `event: content`, `event: error`, `event: done`.
- [ ] TypeScript compilation (`tsc --noEmit`) passes with 0 errors.
- [ ] Next.js production build (`npm run build`) compiles cleanly without warnings.
