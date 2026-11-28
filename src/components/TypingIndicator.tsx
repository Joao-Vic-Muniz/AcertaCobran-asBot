export function TypingIndicator() {
  return (
    <div
      className="flex items-start gap-2.5 animate-message-in sm:gap-3"
      role="status"
      aria-live="polite"
      aria-label="Agente digitando"
    >
      <div
        aria-hidden="true"
        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--chat-avatar-border)] bg-[var(--chat-avatar)] text-xs font-semibold text-[var(--chat-avatar-text)] sm:h-9 sm:w-9"
      >
        AC
      </div>

      <div className="rounded-[12px] rounded-tl-[4px] border border-[var(--chat-bubble-agent-border)] bg-[var(--chat-bubble-agent)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="typing-dot-1 h-1.5 w-1.5 rounded-full bg-[#86bba7]" />
            <span className="typing-dot-2 h-1.5 w-1.5 rounded-full bg-[#86bba7]" />
            <span className="typing-dot-3 h-1.5 w-1.5 rounded-full bg-[#86bba7]" />
          </div>

          <span className="text-xs font-medium text-[#9aaca4]">
            Digitando
          </span>
        </div>
      </div>
    </div>
  );
}