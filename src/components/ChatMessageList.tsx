import { useEffect, useRef } from 'react';
import type { ChatMessage } from '../types/chat';
import { ChatMessageBubble } from './ChatMessageBubble';
import { TypingIndicator } from './TypingIndicator';

interface ChatMessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onRetry: (messageId: string, retryInput: string) => void;
}

export function ChatMessageList({
  messages,
  isLoading,
  onRetry,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading]);

  return (
    <main className="chat-scroll min-h-0 flex-1 overflow-y-auto bg-[var(--chat-surface)]">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
        {messages.map((message) => (
          <ChatMessageBubble
            key={message.id}
            message={message}
            onRetry={onRetry}
            isLoading={isLoading}
          />
        ))}

        {isLoading && <TypingIndicator />}

        <div ref={bottomRef} className="h-1 shrink-0" />
      </div>
    </main>
  );
}
