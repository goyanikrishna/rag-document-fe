'use client';

import { ChatWindow } from '@/features/rag/components/chat-window';

export default function QueryPage() {
  return (
    <div className='flex flex-col flex-1 h-full min-h-0 space-y-4 w-full'>
      <ChatWindow />
    </div>
  );
}
