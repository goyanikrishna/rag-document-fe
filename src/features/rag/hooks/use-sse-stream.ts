import { useState, useCallback } from 'react';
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
  isStreaming: boolean;
  streamedText: string;
  sources: SourceCitation[];
}

export function useSSEStream(): UseSSEStreamReturn {
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [streamedText, setStreamedText] = useState<string>('');
  const [sources, setSources] = useState<SourceCitation[]>([]);

  const streamQuery = useCallback(
    async (
      endpoint: string,
      payload: SSEPayload,
      onChunk?: (text: string) => void,
      onSourcesReceived?: (sources: SourceCitation[]) => void,
      onComplete?: (finalText: string, finalSources: SourceCitation[]) => void,
      onError?: (errorMessage: string) => void,
    ): Promise<void> => {
      setIsStreaming(true);
      setStreamedText('');
      setSources([]);

      let accumulatedText: string = '';
      let accumulatedSources: SourceCitation[] = [];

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
        });

        if (!response.ok) {
          const errorData: any = await response.json().catch(() => ({}));
          const errMsg: string =
            errorData.message ||
            'AI quota or rate limit exceeded. Please wait a few moments and try again.';
          throw new Error(errMsg);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('Response body is not readable');

        const decoder = new TextDecoder('utf-8');
        let buffer: string = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const blocks: string[] = buffer.split('\n\n');
          buffer = blocks.pop() || ''; // Keep trailing incomplete block in buffer

          for (const block of blocks) {
            const lines: string[] = block.trim().split('\n');
            let eventType: string = 'message';
            let dataString: string = '';

            for (const line of lines) {
              if (line.startsWith('event: ')) {
                eventType = line.replace('event: ', '').trim();
              } else if (line.startsWith('data: ')) {
                dataString += line.replace('data: ', '').trim();
              }
            }

            if (!dataString) continue;

            try {
              const data: any = JSON.parse(dataString);

              if (eventType === 'metadata') {
                const receivedSources: SourceCitation[] =
                  data.sources || data.citations || [];
                accumulatedSources = receivedSources;
                setSources(receivedSources);
                if (onSourcesReceived) onSourcesReceived(receivedSources);
              } else if (eventType === 'content') {
                const textChunk: string =
                  data.text || data.content || data.delta || '';
                accumulatedText += textChunk;
                setStreamedText(accumulatedText);
                if (onChunk) onChunk(accumulatedText);
              } else if (eventType === 'error') {
                throw new Error(
                  data.message ||
                    'AI quota or rate limit exceeded. Please wait a few moments and try again.',
                );
              }
            } catch (jsonErr: any) {
              if (eventType === 'error') {
                throw new Error(
                  jsonErr.message ||
                    'AI quota or rate limit exceeded. Please wait a few moments and try again.',
                );
              }
              // Fallback for raw text line if not JSON
              if (eventType === 'content') {
                accumulatedText += dataString;
                setStreamedText(accumulatedText);
                if (onChunk) onChunk(accumulatedText);
              }
            }
          }
        }

        if (onComplete) {
          onComplete(accumulatedText, accumulatedSources);
        }
      } catch (err: unknown) {
        const errorMsg: string =
          err instanceof Error
            ? err.message
            : 'AI quota or rate limit exceeded. Please wait a few moments and try again.';
        showToast.error(errorMsg);
        console.error('SSE Stream Error:', err);
        if (onError) {
          onError(errorMsg);
        }
      } finally {
        setIsStreaming(false);
      }
    },
    [],
  );

  return { streamQuery, isStreaming, streamedText, sources };
}
