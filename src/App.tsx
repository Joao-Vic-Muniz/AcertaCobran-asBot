import { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import { ChatHeader } from './components/ChatHeader';
import { ChatInputBar } from './components/ChatInputBar';
import { ChatMessageList } from './components/ChatMessageList';
import { useChat } from './hooks/useChat';

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const storedTheme = localStorage.getItem('acerta-chat-theme');
    return storedTheme === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    localStorage.setItem('acerta-chat-theme', theme);
  }, [theme]);

  const {
    sessionId,
    messages,
    isLoading,
    isWebhookConfigured,
    quickReplies,
    sendMessage,
    retryMessage,
    startNewConversation,
  } = useChat();

  return (
    <div
      data-theme={theme}
      className="relative flex h-dvh items-center justify-center overflow-hidden bg-[var(--chat-canvas)] text-[var(--chat-text)] sm:p-3 lg:p-5"
    >
      <section className="relative z-10 flex h-full w-full flex-col overflow-hidden bg-[var(--chat-surface)] sm:h-[calc(100dvh-24px)] sm:max-w-[920px] sm:rounded-[18px] sm:border sm:border-[var(--chat-border)] sm:shadow-[var(--chat-shadow)] lg:h-[calc(100dvh-40px)]">
        <ChatHeader
          onNewConversation={startNewConversation}
          isWebhookConfigured={isWebhookConfigured}
          theme={theme}
          onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        />

        {!isWebhookConfigured && (
          <div className="shrink-0 border-b border-[var(--chat-border)] bg-[var(--chat-demo)]">
            <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-4 py-2 text-[11.5px] leading-5 text-[var(--chat-muted)] sm:px-6">
              <Info className="h-3.5 w-3.5 shrink-0 text-[var(--chat-accent-muted)]" />
              <span>Modo de demonstração. As respostas são simuladas neste ambiente.</span>
            </div>
          </div>
        )}

        <ChatMessageList
          messages={messages}
          isLoading={isLoading}
          onRetry={retryMessage}
        />

        <ChatInputBar
          onSend={sendMessage}
          isLoading={isLoading}
          quickReplies={quickReplies}
          sessionId={sessionId}
        />
      </section>
    </div>
  );
}

export default App;