'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { querySchema, QueryInput } from '../schemas/rag.schema';
import { useQueryRAG, useInfiniteQueryHistory } from '../hooks/use-query-rag';
import { useSSEStream } from '../hooks/use-sse-stream';
import { QueryHistoryItem, QueryHistoryResponse } from '../services/rag.api';
import {
  IChatMessage,
  IChatWindowProps,
  ISourceCitation,
} from '../types/rag.types';
import { MessageItem } from './message-item';
import { Button } from '@/components/ui/button';
import { Send, Zap, Bot, Loader2, Square } from 'lucide-react';

export type ChatWindowProps = IChatWindowProps;

export function ChatWindow({ documentId, documentName }: IChatWindowProps) {
  const [messages, setMessages] = useState<IChatMessage[]>([]);
  const [useStream, setUseStream] = useState<boolean>(true);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const isInitialScrollDoneRef = useRef<boolean>(false);
  const isFetchingOlderRef = useRef<boolean>(false);
  const shouldAutoScrollRef = useRef<boolean>(true);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { mutate: queryStandard, isPending: isStandardLoading } = useQueryRAG();
  const { streamQuery, abort, isStreaming } = useSSEStream();
  const {
    data: historyData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQueryHistory(documentId, 10);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<QueryInput>({
    resolver: yupResolver(querySchema),
    defaultValues: {
      question: '',
      stream: true,
      document_id: documentId,
    },
  });

  const questionValue: string = watch('question') || '';
  const isQuestionEmpty: boolean = !questionValue || !questionValue.trim();

  const scrollToBottom = useCallback((smooth: boolean = false): void => {
    const container = scrollContainerRef.current;
    if (!container) return;

    isProgrammaticScrollRef.current = true;
    shouldAutoScrollRef.current = true;

    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);

    if (smooth) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    } else {
      container.scrollTop = container.scrollHeight;
    }

    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto',
      block: 'end',
    });

    scrollTimeoutRef.current = setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop =
          scrollContainerRef.current.scrollHeight;
      }
    }, 350);
  }, []);

  // Populate messages from all paginated history pages
  useEffect(() => {
    if (!historyData?.pages) {
      if (!isInitialScrollDoneRef.current) {
        setMessages([]);
      }
      return;
    }

    const allRawItems: QueryHistoryItem[] = [];
    historyData.pages.forEach((page: QueryHistoryResponse) => {
      const list: QueryHistoryItem[] = Array.isArray(page)
        ? page
        : Array.isArray(page?.history)
          ? page.history
          : Array.isArray(page?.data)
            ? page.data
            : [];
      allRawItems.push(...list);
    });

    const formattedMessages: IChatMessage[] = [];

    // Sort chronologically (oldest first so latest messages appear at the bottom)
    const sorted: QueryHistoryItem[] = [...allRawItems].sort(
      (a, b) =>
        new Date(a.created_at || 0).getTime() -
        new Date(b.created_at || 0).getTime(),
    );

    sorted.forEach((item: QueryHistoryItem) => {
      // In global chat, only show chats that do NOT belong to any specific document
      if (!documentId && item.document_id) {
        return;
      }
      if (documentId && item.document_id && item.document_id !== documentId) {
        return;
      }

      if (item.question) {
        formattedMessages.push({
          id: `hist-q-${item.id || Math.random()}`,
          sender: 'user',
          content: item.question,
          timestamp: item.created_at,
        });
      }

      if (item.answer) {
        formattedMessages.push({
          id: `hist-a-${item.id || Math.random()}`,
          sender: 'assistant',
          content: item.answer,
          sources: item.sources || [],
          timestamp: item.created_at,
        });
      }
    });

    setMessages((prev: IChatMessage[]) => {
      const sessionMessages = prev.filter(
        (m: IChatMessage) => !m.id.startsWith('hist-'),
      );
      return [...formattedMessages, ...sessionMessages];
    });
  }, [historyData, documentId]);

  // Adjust scroll position after prepending older messages, or scroll to bottom on initial load / new response
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (prevScrollHeightRef.current > 0) {
      // Restore scroll position after loading older messages at the top
      const newScrollHeight = container.scrollHeight;
      const heightDifference = newScrollHeight - prevScrollHeightRef.current;
      container.scrollTop = container.scrollTop + heightDifference;
      prevScrollHeightRef.current = 0;
      isFetchingOlderRef.current = false;
    } else if (shouldAutoScrollRef.current || !isInitialScrollDoneRef.current) {
      // Scroll to bottom (latest message) on initial load, new input, or incoming response
      scrollToBottom(isInitialScrollDoneRef.current);
      isInitialScrollDoneRef.current = true;
    }
  }, [messages, scrollToBottom]);

  // Reset scroll tracker on document switch
  useEffect(() => {
    isInitialScrollDoneRef.current = false;
    prevScrollHeightRef.current = 0;
    shouldAutoScrollRef.current = true;
  }, [documentId]);

  const loadOlderMessages = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage || isFetchingOlderRef.current)
      return;
    const container = scrollContainerRef.current;
    if (container) {
      prevScrollHeightRef.current = container.scrollHeight;
    }
    isFetchingOlderRef.current = true;
    fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // OnScroll listener for deliberately scrolling up towards top and tracking near-bottom position
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (!isProgrammaticScrollRef.current) {
      const isNearBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight <=
        150;
      shouldAutoScrollRef.current = isNearBottom;
    }

    // Only load older messages if user scrolled to top and container is scrollable and initial scroll finished
    const hasScrollbar = container.scrollHeight > container.clientHeight + 40;
    if (
      container.scrollTop <= 20 &&
      hasScrollbar &&
      isInitialScrollDoneRef.current &&
      !isProgrammaticScrollRef.current &&
      hasNextPage &&
      !isFetchingNextPage &&
      !isFetchingOlderRef.current
    ) {
      loadOlderMessages();
    }
  };

  // Handle live input sanitization: disallow leading spaces & collapse multiple spaces
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    // Disallow leading spaces
    raw = raw.replace(/^\s+/, '');
    // Replace multiple spaces with a single space
    raw = raw.replace(/\s{2,}/g, ' ');
    setValue('question', raw, { shouldValidate: true });
  };

  const onSubmit = (data: QueryInput) => {
    const questionText = data.question.trim();
    if (!questionText) return;

    shouldAutoScrollRef.current = true;

    const userMessage: IChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      content: questionText,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    reset({ question: '', stream: true, document_id: documentId });

    scrollToBottom(true);

    const assistantMsgId = (Date.now() + 1).toString();

    if (useStream) {
      const initialAssistantMessage: IChatMessage = {
        id: assistantMsgId,
        sender: 'assistant',
        content: '',
        sources: [],
        isStreaming: true,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, initialAssistantMessage]);

      const endpoint = documentId ? `/rag/${documentId}/query` : '/rag/query';
      const payload = { question: questionText };

      streamQuery(
        endpoint,
        payload,
        // On text chunk
        (accumulatedText) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? { ...msg, content: accumulatedText }
                : msg,
            ),
          );
        },
        // On sources metadata
        (sources: ISourceCitation[]) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId ? { ...msg, sources } : msg,
            ),
          );
        },
        // On complete
        (finalText, finalSources) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    content: finalText,
                    sources: finalSources,
                    isStreaming: false,
                  }
                : msg,
            ),
          );
        },
        // On error
        (errorMessage) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    content:
                      errorMessage ||
                      'AI quota or rate limit exceeded. Please wait a few moments and try again.',
                    sources: [],
                    isStreaming: false,
                  }
                : msg,
            ),
          );
        },
      );
    } else {
      const loadingAssistantMessage: IChatMessage = {
        id: assistantMsgId,
        sender: 'assistant',
        content: 'Analyzing repository and synthesizing answer...',
        isStreaming: true,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, loadingAssistantMessage]);

      const payload = documentId
        ? { question: questionText, document_id: documentId }
        : { question: questionText };

      queryStandard(payload, {
        onSuccess: (response: {
          answer: string;
          sources?: ISourceCitation[];
        }) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    content: response.answer || 'No answer generated.',
                    sources: response.sources || [],
                    isStreaming: false,
                  }
                : msg,
            ),
          );
        },
        onError: (error: Error) => {
          const axiosErr = error as any;
          const errorMsg =
            axiosErr?.response?.data?.message ||
            error?.message ||
            'AI quota or rate limit exceeded. Please wait a few moments and try again.';
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    content: errorMsg,
                    sources: [],
                    isStreaming: false,
                  }
                : msg,
            ),
          );
        },
      });
    }
  };

  const isLoading = isStreaming || isStandardLoading;

  return (
    <div className='flex flex-col flex-1 min-h-0 h-full bg-slate-900/60 rounded-2xl border border-slate-800 backdrop-blur-md overflow-hidden'>
      {/* Header Bar */}
      <div className='px-3 sm:px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0'>
        <div className='flex items-center gap-2 min-w-0 flex-1'>
          <div className='w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0' />
          <span className='text-xs font-semibold text-slate-200 truncate'>
            {documentName
              ? `Targeting: ${documentName}`
              : 'All Indexed Documents'}
          </span>
        </div>

        <div className='flex items-center gap-3 shrink-0'>
          <label className='flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none'>
            <Zap
              className={`w-3.5 h-3.5 ${useStream ? 'text-amber-400' : 'text-slate-500'}`}
            />
            <span>SSE Stream</span>
            <input
              type='checkbox'
              checked={useStream}
              onChange={(e) => setUseStream(e.target.checked)}
              className='rounded bg-slate-900 border-slate-700 text-blue-500 focus:ring-blue-500'
            />
          </label>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className='flex-1 min-h-0 p-3 sm:p-5 overflow-y-auto space-y-4 sm:space-y-6'
      >
        {/* Loading Indicator or Manual Load Button at Top */}
        {isFetchingNextPage && (
          <div className='flex items-center justify-center py-2 text-xs text-blue-400 gap-2 bg-slate-900/50 rounded-lg border border-slate-800/80'>
            <Loader2 className='w-3.5 h-3.5 animate-spin text-blue-400' />
            <span>Loading earlier messages...</span>
          </div>
        )}

        {hasNextPage && !isFetchingNextPage && (
          <div className='flex justify-center py-1'>
            <button
              type='button'
              onClick={loadOlderMessages}
              className='text-xs text-slate-400 hover:text-blue-400 transition-colors bg-slate-800/60 hover:bg-slate-800 px-3 py-1 rounded-full border border-slate-700/50'
            >
              Load earlier messages
            </button>
          </div>
        )}

        {messages.length === 0 ? (
          <div className='flex flex-col items-center justify-center h-full text-center py-12 space-y-3'>
            <div className='p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400'>
              <Bot className='w-8 h-8' />
            </div>
            <h3 className='text-base font-semibold text-slate-200'>
              Ask Document Intelligence AI
            </h3>
            <p className='text-xs text-slate-400 max-w-sm'>
              {documentName
                ? `Ask questions specifically regarding ${documentName}.`
                : 'Type any question across all your uploaded documents in the repository.'}
            </p>
          </div>
        ) : (
          messages.map((msg) => <MessageItem key={msg.id} message={msg} />)
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Question Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className='p-4 bg-slate-950/80 border-t border-slate-800 shrink-0'
      >
        <div className='flex items-center gap-2'>
          <input
            {...register('question')}
            onChange={handleInputChange}
            placeholder={
              documentName
                ? `Ask anything about ${documentName}...`
                : 'Ask a question across all your uploaded documents...'
            }
            disabled={isLoading}
            className='flex-1 bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition-all disabled:opacity-50'
          />
          {isStreaming ? (
            <Button
              type='button'
              variant='danger'
              onClick={abort}
              size='lg'
              className='px-5 rounded-xl'
            >
              <Square className='w-4 h-4 fill-current' />
              <span className='hidden sm:inline'>Stop</span>
            </Button>
          ) : (
            <Button
              type='submit'
              isLoading={isLoading}
              disabled={isQuestionEmpty || isLoading}
              size='lg'
              className='px-5 rounded-xl'
            >
              <Send className='w-4 h-4' />
              <span className='hidden sm:inline'>Ask AI</span>
            </Button>
          )}
        </div>
        {errors.question && (
          <p className='text-xs text-red-400 mt-1.5 ml-1 font-medium'>
            {errors.question.message}
          </p>
        )}
      </form>
    </div>
  );
}
