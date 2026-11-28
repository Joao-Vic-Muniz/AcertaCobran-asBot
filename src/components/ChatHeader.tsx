import { Moon, RotateCcw, Sun } from 'lucide-react';

interface ChatHeaderProps {
  onNewConversation: () => void;
  isWebhookConfigured: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function ChatHeader({
  onNewConversation,
  isWebhookConfigured,
  theme,
  onToggleTheme,
}: ChatHeaderProps) {
  return (
    <header className="relative z-20 shrink-0 border-b border-[var(--chat-header-border)] bg-[var(--chat-header)]">
      <div className="mx-auto flex h-[68px] w-full max-w-3xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[15.5px] font-semibold tracking-[-0.01em] text-white sm:text-[17px]">
                Acerta Cobranças
              </h1>
            </div>

            <div className="mt-1 flex items-center gap-1.5 text-[11.5px] leading-none text-[#b6cbc4] sm:text-xs">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isWebhookConfigured ? 'bg-[#79c69d]' : 'bg-[#d2b46b]'
                }`}
              />
              <span>{isWebhookConfigured ? 'Atendimento conectado' : 'Atendimento em demonstração'}</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[9px] border border-white/15 text-[#dce9e5] transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.97]"
            title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onNewConversation}
            className="group inline-flex h-10 shrink-0 items-center gap-2 rounded-[9px] border border-white/15 px-2.5 text-xs font-medium text-[#dce9e5] transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.97] sm:px-3"
            title="Reiniciar conversa"
            aria-label="Iniciar nova conversa"
          >
            <RotateCcw className="h-4 w-4 text-[#b6cbc4] transition-transform duration-300 group-hover:-rotate-90" />
            <span className="hidden sm:inline">Nova conversa</span>
          </button>
        </div>
      </div>
    </header>
  );
}