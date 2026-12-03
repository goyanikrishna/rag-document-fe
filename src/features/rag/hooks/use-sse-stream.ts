import { useState, useCallback, useRef, useEffect } from 'react';
import { env } from '@/config/env';
import { SourceCitation } from '@/types/api.types';
import { showToast } from '@/lib/toast';

export interface SSEPayload {
  question: string;
  document_id?: string;
  stream?: boolean;
}

export interface UseSSEStreamReturn {
  streamQuery: (
    endpoint: string,
    payload: SSEPayload,
    onChunk?: (text: string) => void,
    onSourcesReceived?: (sources: SourceCitation[]) => void,
    onComplete?: (finalText: string, finalSources: SourceCitation[]) => void,
    onError?: (errorMessage: string) => void,
  ) => Promise<void>;
  abort: () => void;
  isStreaming: boolean;
  streamedText: string;
  sources: SourceCitation[];
}

function normalizeSources(rawSources: Array<Record<string, unknown>>): SourceCitation[] {
  return rawSources.map((s) => ({
    document_id: String(s.document_id ?? ''),
    document_name: String(s.document_name ?? 'Document'),
    page_number: typeof s.page_number === 'number' ? s.page_number : null,
    similarity_score:
      typeof s.similarity_score === 'number'
        ? s.similarity_score
        : typeof s.similarity === 'number'
          ? s.similarity
          : null,
    snippet:
      typeof s.snippet === 'string'
        ? s.snippet
        : typeof s.content === 'string'
          ? s.content
          : null,
  }));
}

export function useSSEStream(): UseSSEStreamReturn {
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [streamedText, setStreamedText] = useState<string>('');
  const [sources, setSources] = useState<SourceCitation[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const streamQuery = useCallback(
    async (
      endpoint: string,
      payload: SSEPayload,
      onChunk?: (text: string) => void,
      onSourcesReceived?: (sources: SourceCitation[]) => void,
      onComplete?: (finalText: string, finalSources: SourceCitation[]) => void,
      onError?: (errorMessage: string) => void,
    ): Promise<void> => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsStreaming(true);
      setStreamedText('');
      setSources([]);

      let accumulatedText = '';
      let accumulatedSources: SourceCitation[] = [];

      const processBlock = (block: string) => {
        const lines = block.trim().split('\n');
        let eventType = 'message';
        const dataLines: string[] = [];

        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventType = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).replace(/^ /, ''));
          }
        }

        const dataString = dataLines.join('\n').trim();
        if (!dataString || dataString === '[DONE]') return;

        try {
          const data = JSON.parse(dataString);

          if (eventType === 'metadata') {
            const rawList = Array.isArray(data.sources)
              ? data.sources
              : Array.isArray(data.citations)
                ? data.citations
                : [];
            const receivedSources = normalizeSources(rawList);
            accumulatedSources = receivedSources;
            setSources(receivedSources);
            onSourcesReceived?.(receivedSources);
          } else if (eventType === 'content') {
            const textChunk: string = data.text || data.content || data.delta || '';
            accumulatedText += textChunk;
            setStreamedText(accumulatedText);
            onChunk?.(accumulatedText);
          } else if (eventType === 'error') {
            throw new Error(data.message || 'Streaming request failed. Please try again.');
          }
        } catch (jsonErr: unknown) {
          if (eventType === 'error') {
            throw jsonErr instanceof Error
              ? jsonErr
              : new Error('Streaming request failed. Please try again.');
          }
          if (eventType === 'content') {
            accumulatedText += dataString;
            setStreamedText(accumulatedText);
            onChunk?.(accumulatedText);
          }
        }
      };

      try {
        const token: string | null =
          typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const response: Response = await fetch(`${env.NEXT_PUBLIC_API_URL}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ ...payload, stream: true }),
          signal: controller.signal,
        });

        if (response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
            if (!window.location.pathname.startsWith('/login')) {
              window.location.href = '/login?expired=true';
            }
          }
          throw new Error('Session expired. Please log in again.');
        }

        if (!response.ok) {
          const errorData = (await response.json().catch(() => ({}))) as { message?: string };
          const errMsg = errorData.message || `Request failed (${response.status}). Please try again.`;
          throw new Error(errMsg);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('Response body is not readable');

        const decoder = new TextDecoder('utf-8');
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            buffer += decoder.decode();
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const normalized = buffer.replace(/\r\n/g, '\n');
          const blocks = normalized.split('\n\n');
          buffer = blocks.pop() ?? '';

          for (const block of blocks) {
            if (block.trim()) processBlock(block);
          }
        }

        if (buffer.trim()) {
          for (const block of buffer.replace(/\r\n/g, '\n').split('\n\n')) {
            if (block.trim()) processBlock(block);
          }
        }

        onComplete?.(accumulatedText, accumulatedSources);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          onComplete?.(accumulatedText, accumulatedSources);
          return;
        }
        const errorMsg =
          err instanceof Error ? err.message : 'Streaming request failed. Please try again.';
        showToast.error(errorMsg);
        console.error('SSE Stream Error:', err);
        onError?.(errorMsg);
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsStreaming(false);
      }
    },
    [],
  );

  return { streamQuery, abort, isStreaming, streamedText, sources };
}
