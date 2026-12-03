'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { IChatMessage, IMessageItemProps } from '../types/rag.types';
import { Cpu, User } from 'lucide-react';

export type { IChatMessage, IMessageItemProps };
export type ChatMessage = IChatMessage;
export type MessageItemProps = IMessageItemProps;

export function MessageItem({ message }: IMessageItemProps) {
  const isUser = message.sender === 'user';

  return (
    <div
      className={`flex gap-3 text-sm ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div className='w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20 border border-blue-400/30'>
          <Cpu className='w-4 h-4' />
        </div>
      )}

      <div
        className={`max-w-[85%] sm:max-w-3xl min-w-0 space-y-2 ${isUser ? 'items-end' : 'items-start'}`}
      >
        <div
          className={`p-3 sm:p-4 rounded-2xl border overflow-x-auto ${
            isUser
              ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/10 rounded-tr-none'
              : 'bg-slate-900/90 text-slate-200 border-slate-800 rounded-tl-none shadow-sm'
          }`}
        >
          {isUser ? (
            <p className='whitespace-pre-wrap leading-relaxed'>
              {message.content}
            </p>
          ) : (
            <div className='prose prose-invert prose-sm max-w-none leading-relaxed'>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content || (message.isStreaming ? '...' : '')}
              </ReactMarkdown>
              {message.isStreaming && (
                <span className='inline-block w-2 h-4 bg-blue-400 ml-1 animate-pulse' />
              )}
            </div>
          )}
        </div>
      </div>

      {isUser && (
        <div className='w-8 h-8 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 border border-slate-700'>
          <User className='w-4 h-4' />
        </div>
      )}
    </div>
  );
}
