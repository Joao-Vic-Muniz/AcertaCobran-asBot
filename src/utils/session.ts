import type { ChatMessage } from '../types/chat';

const SESSION_ID_KEY = 'acerta_cobrancas_session_id';
const MESSAGES_KEY_PREFIX = 'acerta_cobrancas_messages_';

export function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `acerta-${crypto.randomUUID()}`;
  }
  const randomPart = Math.random().toString(36).slice(2, 10);
  const timePart = Date.now().toString(36);
  return `acerta-${timePart}-${randomPart}`;
}

export function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_ID_KEY);
    if (existing && existing.trim().length > 0) {
      return existing;
    }
    const created = generateSessionId();
    sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return generateSessionId();
  }
}

export function resetSessionId(): string {
  const newId = generateSessionId();
  try {
    const oldId = sessionStorage.getItem(SESSION_ID_KEY);
    if (oldId) {
      sessionStorage.removeItem(`${MESSAGES_KEY_PREFIX}${oldId}`);
    }
    sessionStorage.setItem(SESSION_ID_KEY, newId);
  } catch {
    // Ignora falhas de storage em ambientes restritos
  }
  return newId;
}

export function loadStoredMessages(sessionId: string): ChatMessage[] | null {
  try {
    const raw = sessionStorage.getItem(`${MESSAGES_KEY_PREFIX}${sessionId}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed as ChatMessage[];
  } catch {
    return null;
  }
}

export function saveStoredMessages(sessionId: string, messages: ChatMessage[]): void {
  try {
    sessionStorage.setItem(`${MESSAGES_KEY_PREFIX}${sessionId}`, JSON.stringify(messages));
  } catch {
    // Ignora falhas de storage (quota/privacidade)
  }
}
