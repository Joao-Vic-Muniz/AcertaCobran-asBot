import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChatWebhookError,
  getWebhookUrl,
  sendChatMessage,
} from '../services/chatWebhook';
import { simulateDemoReply } from '../services/demoAgent';
import type { ChatMessage } from '../types/chat';
import { getContextualQuickReplies } from '../utils/quickReplies';
import {
  getOrCreateSessionId,
  loadStoredMessages,
  resetSessionId,
  saveStoredMessages,
} from '../utils/session';

function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function createWelcomeMessage(): ChatMessage {
  return {
    id: createMessageId(),
    role: 'agent',
    timestamp: formatTimeNow(),
    content: [
      'Olá! Sou o atendimento da **Acerta Cobranças**.',
      'Posso ajudar você a consultar e negociar débitos da **Águas da Serra** ou da **Vale Verde Saneamento**.',
      'Escolha o credor abaixo ou informe seu **CPF** para iniciar a consulta.',
    ].join('\n\n'),
  };
}

export function useChat() {
  const [sessionId, setSessionId] = useState<string>(() => getOrCreateSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const currentSessionId = getOrCreateSessionId();
    const stored = loadStoredMessages(currentSessionId);
    if (stored && stored.length > 0) {
      return stored;
    }
    return [createWelcomeMessage()];
  });
  const [isLoading, setIsLoading] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const webhookUrl = useMemo(() => getWebhookUrl(), []);
  const isWebhookConfigured = webhookUrl.length > 0;

  useEffect(() => {
    saveStoredMessages(sessionId, messages);
  }, [sessionId, messages]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const dispatchToBackend = useCallback(
    async (chatInput: string, activeSessionId: string) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      try {
        const replyText = isWebhookConfigured
          ? await sendChatMessage(
              { sessionId: activeSessionId, chatInput },
              { signal: controller.signal },
            )
          : await simulateDemoReply(chatInput, controller.signal);

        if (controller.signal.aborted) return;

        const agentMessage: ChatMessage = {
          id: createMessageId(),
          role: 'agent',
          content: replyText,
          timestamp: formatTimeNow(),
          status: 'sent',
        };
        setMessages((prev) => [...prev, agentMessage]);
      } catch (err) {
        if (controller.signal.aborted && !(err instanceof ChatWebhookError && err.code === 'TIMEOUT')) {
          return;
        }

        const friendlyError =
          err instanceof ChatWebhookError
            ? err.message
            : 'Ocorreu uma instabilidade momentânea ao processar sua solicitação. Tente novamente.';

        const errorMessage: ChatMessage = {
          id: createMessageId(),
          role: 'agent',
          content: friendlyError,
          timestamp: formatTimeNow(),
          status: 'error',
          retryInput: chatInput,
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        if (abortControllerRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    [isWebhookConfigured],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return;

      const userMessage: ChatMessage = {
        id: createMessageId(),
        role: 'user',
        content: trimmed,
        timestamp: formatTimeNow(),
        status: 'sent',
      };

      setMessages((prev) => [...prev, userMessage]);
      await dispatchToBackend(trimmed, sessionId);
    },
    [dispatchToBackend, isLoading, sessionId],
  );

  const retryMessage = useCallback(
    async (errorMessageId: string, retryInput: string) => {
      if (isLoading || !retryInput.trim()) return;
      setMessages((prev) => prev.filter((msg) => msg.id !== errorMessageId));
      await dispatchToBackend(retryInput, sessionId);
    },
    [dispatchToBackend, isLoading, sessionId],
  );

  const startNewConversation = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    const nextSessionId = resetSessionId();
    const welcome = createWelcomeMessage();
    setSessionId(nextSessionId);
    setMessages([welcome]);
  }, []);

  const quickReplies = useMemo(() => getContextualQuickReplies(messages), [messages]);

  return {
    sessionId,
    messages,
    isLoading,
    isWebhookConfigured,
    quickReplies,
    sendMessage,
    retryMessage,
    startNewConversation,
  };
}
