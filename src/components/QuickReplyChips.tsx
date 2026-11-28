import type { QuickReplyOption } from '../types/chat';

interface QuickReplyChipsProps {
  options: QuickReplyOption[];
  disabled: boolean;
  onSelect: (value: string) => void;
}

export function QuickReplyChips({
  options,
  disabled,
  onSelect,
}: QuickReplyChipsProps) {
  if (options.length === 0) return null;

  return (
    <div
      className="flex items-center gap-2 overflow-x-auto pb-2.5 no-scrollbar"
      role="group"
      aria-label="Respostas rápidas"
    >
      {options.map((chip) => (
        <button
          key={chip.id}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(chip.value)}
          className={`shrink-0 rounded-[8px] border px-3.5 py-1.5 text-[11.5px] font-medium transition duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
            chip.highlight
              ? 'border-[var(--chat-chip-highlight-border)] bg-[var(--chat-chip-highlight)] text-[var(--chat-chip-highlight-text)]'
              : 'border-[var(--chat-chip-border)] bg-[var(--chat-chip)] text-[var(--chat-chip-text)]'
          }`}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
