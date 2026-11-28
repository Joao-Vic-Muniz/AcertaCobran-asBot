import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { ChatMessage } from '../types/chat';
import { FormattedAgentContent } from './FormattedAgentContent';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  onRetry?: (messageId: string, retryInput: string) => void;
  isLoading?: boolean;
}

export function ChatMessageBubble({
  message,
  onRetry,
  isLoading = false,
}: ChatMessageBubbleProps) {
  const isUser = message.role === 'user';
  const isError = message.status === 'error';

  if (isUser) {
    return (
      <div className="flex justify-end animate-message-in">
        <div className="max-w-[86%] sm:max-w-[72%]">
          <div className="rounded-[12px] rounded-br-[4px] bg-[var(--chat-bubble-user)] px-4 py-3 text-[14.5px] leading-relaxed text-white whitespace-pre-wrap break-words">
            {message.content}
          </div>
          <div className="mt-1.5 flex items-center justify-end gap-1.5 px-1">
            <span className="text-[10.5px] text-[#7f958c]">{message.timestamp}</span>
            <span className="text-[10.5px] text-[#86b29f]">✓✓</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 animate-message-in">
      <div
        aria-hidden="true"
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border text-xs font-semibold ${
          isError
            ? 'border-[#806942] bg-[var(--chat-error-bg)] text-[#e2be76]'
            : 'border-[var(--chat-avatar-border)] bg-[var(--chat-avatar)] text-[var(--chat-avatar-text)]'
        }`}
      >
        {isError ? <AlertTriangle className="h-4 w-4" /> : 'AC'}
      </div>

      <div className="max-w-[88%] sm:max-w-[78%]">
        <div
          className={`rounded-[12px] rounded-tl-[4px] px-4 py-3.5 ${
            isError
              ? 'border border-[var(--chat-error-border)] bg-[var(--chat-error-bg)] text-[var(--chat-error-text)]'
              : 'border border-[var(--chat-bubble-agent-border)] bg-[var(--chat-bubble-agent)] text-[var(--chat-bubble-agent-text)]'
          }`}
        >
          <div className="mb-1.5 flex items-center gap-2">
            <span className="text-xs font-semibold text-[#9fb4ab]">
              {isError ? 'Aviso de conexão' : 'Acerta Cobranças'}
            </span>
          </div>

          {isError ? (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-[#eedab0]">{message.content}</p>
              {message.retryInput && onRetry && (
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => onRetry(message.id, message.retryInput!)}
                  className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#806942] bg-[#3a3222] px-3 py-1.5 text-xs font-medium text-[#e8cb91] transition hover:bg-[#493e29] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Tentar novamente
                </button>
              )}
            </div>
          ) : (
            <FormattedAgentContent content={message.content} />
          )}
        </div>

        <div className="mt-1 px-1">
          <span className="text-[11px] text-[#7f958c]">{message.timestamp}</span>
        </div>
      </div>
    </div>
  );
}
