import { Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { QuickReplyOption } from '../types/chat';
import { QuickReplyChips } from './QuickReplyChips';

interface ChatInputBarProps {
  onSend: (text: string) => void;
  isLoading: boolean;
  quickReplies: QuickReplyOption[];
  sessionId: string;
}

export function ChatInputBar({
  onSend,
  isLoading,
  quickReplies,
  sessionId,
}: ChatInputBarProps) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [text]);

  const submitCurrentText = () => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setText('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitCurrentText();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitCurrentText();
    }
  };

  const canSend = text.trim().length > 0 && !isLoading;

  return (
    <footer className="relative z-20 shrink-0 border-t border-[var(--chat-border)] bg-[var(--chat-surface)] px-0 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 sm:pb-3">
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6">
        <QuickReplyChips
          options={quickReplies}
          disabled={isLoading}
          onSelect={(value) => onSend(value)}
        />

        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 rounded-[12px] border border-[var(--chat-input-border)] bg-[var(--chat-input)] p-1.5 transition duration-200 focus-within:border-[var(--chat-accent-muted)] focus-within:ring-2 focus-within:ring-[var(--chat-accent-muted)]/10"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escreva uma mensagem..."
            aria-label="Mensagem para o atendimento"
            className="max-h-[140px] min-h-[42px] flex-1 resize-none bg-transparent px-3 py-2 text-[14.5px] leading-relaxed text-[var(--chat-text)] placeholder:text-[var(--chat-muted)] focus:outline-none"
          />

          <button
            type="submit"
            disabled={!canSend}
            aria-label="Enviar mensagem"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[9px] bg-[var(--chat-send)] text-white transition duration-200 hover:bg-[var(--chat-send-hover)] active:scale-95 disabled:cursor-not-allowed disabled:bg-[var(--chat-send-disabled)] disabled:text-[var(--chat-send-disabled-text)] cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-1.5 hidden items-center justify-between px-1 text-[10.5px] text-[var(--chat-muted)] sm:flex">
          <span>Enter para enviar · Shift + Enter para nova linha</span>
          <span className="font-mono" title={`sessionId: ${sessionId}`}>
            Sessão {sessionId.slice(0, 12)}…
          </span>
        </div>
      </div>
    </footer>
  );
}
