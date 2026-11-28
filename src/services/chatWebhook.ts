import type { WebhookRequestPayload } from '../types/chat';

export class ChatWebhookError extends Error {
  readonly code: 'MISSING_URL' | 'TIMEOUT' | 'NETWORK' | 'HTTP_ERROR' | 'INVALID_RESPONSE';
  readonly status?: number;

  constructor(
    message: string,
    code: 'MISSING_URL' | 'TIMEOUT' | 'NETWORK' | 'HTTP_ERROR' | 'INVALID_RESPONSE',
    status?: number,
  ) {
    super(message);
    this.name = 'ChatWebhookError';
    this.code = code;
    this.status = status;
  }
}

export function getWebhookUrl(): string {
  const url = import.meta.env.VITE_CHAT_WEBHOOK_URL;
  return typeof url === 'string' ? url.trim() : '';
}

export function getRequestTimeoutMs(): number {
  const raw = import.meta.env.VITE_CHAT_REQUEST_TIMEOUT_MS;
  const parsed = Number(raw);
  if (Number.isFinite(parsed) && parsed >= 3000) {
    return parsed;
  }
  return 30_000;
}

/**
 * Extrai o texto de resposta de formatos comuns retornados por n8n (Chat Trigger / Webhook / AI Agent).
 */
export function extractAgentReply(payload: unknown): string | null {
  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(payload)) {
    for (const item of payload) {
      const extracted = extractAgentReply(item);
      if (extracted) return extracted;
    }
    return null;
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const candidateKeys = [
      'output',
      'reply',
      'response',
      'text',
      'message',
      'answer',
      'content',
      'chatOutput',
    ];

    for (const key of candidateKeys) {
      const value = record[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }

    if (record.data !== undefined) {
      const nested = extractAgentReply(record.data);
      if (nested) return nested;
    }

    if (record.json !== undefined) {
      const nested = extractAgentReply(record.json);
      if (nested) return nested;
    }
  }

  return null;
}

export async function sendChatMessage(
  payload: WebhookRequestPayload,
  options?: { signal?: AbortSignal; webhookUrl?: string; timeoutMs?: number },
): Promise<string> {
  const webhookUrl = options?.webhookUrl ?? getWebhookUrl();
  if (!webhookUrl) {
    throw new ChatWebhookError(
      'A URL do webhook não está configurada. Defina VITE_CHAT_WEBHOOK_URL no arquivo .env.',
      'MISSING_URL',
    );
  }

  const timeoutMs = options?.timeoutMs ?? getRequestTimeoutMs();
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (options?.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/plain;q=0.9, */*;q=0.8',
      },
      body: JSON.stringify({
        sessionId: payload.sessionId,
        chatInput: payload.chatInput,
      }),
      signal: controller.signal,
    });

    const rawText = await response.text();

    if (!response.ok) {
      let detail = '';
      try {
        const errorJson = JSON.parse(rawText) as Record<string, unknown>;
        if (typeof errorJson.message === 'string') detail = errorJson.message;
        else if (typeof errorJson.error === 'string') detail = errorJson.error;
      } catch {
        detail = rawText.slice(0, 140).trim();
      }

      throw new ChatWebhookError(
        detail
          ? `Não foi possível concluir a solicitação (HTTP ${response.status}: ${detail}).`
          : `O servidor de atendimento retornou erro (HTTP ${response.status}). Tente novamente em instantes.`,
        'HTTP_ERROR',
        response.status,
      );
    }

    if (!rawText.trim()) {
      throw new ChatWebhookError(
        'O servidor respondeu sem conteúdo. Verifique o nó de resposta do workflow no n8n.',
        'INVALID_RESPONSE',
      );
    }

    try {
      const parsed: unknown = JSON.parse(rawText);
      const reply = extractAgentReply(parsed);
      if (reply) return reply;
    } catch {
      // Se não for JSON válido, utiliza o texto puro retornado pelo webhook
      return rawText.trim();
    }

    throw new ChatWebhookError(
      'Formato de resposta inesperado do servidor. Esperado campo "output", "reply", "text" ou texto.',
      'INVALID_RESPONSE',
    );
  } catch (err) {
    if (err instanceof ChatWebhookError) {
      throw err;
    }

    if (err instanceof DOMException && err.name === 'AbortError') {
      if (timedOut) {
        throw new ChatWebhookError(
          'O atendimento demorou mais que o esperado para responder. Você pode tentar enviar novamente.',
          'TIMEOUT',
        );
      }
      throw new ChatWebhookError('Envio cancelado.', 'TIMEOUT');
    }

    if (err instanceof Error && err.name === 'AbortError') {
      throw new ChatWebhookError(
        timedOut
          ? 'O atendimento demorou mais que o esperado para responder. Você pode tentar enviar novamente.'
          : 'Envio cancelado.',
        'TIMEOUT',
      );
    }

    throw new ChatWebhookError(
      'Não foi possível conectar ao servidor de atendimento. Verifique sua internet ou a configuração do webhook.',
      'NETWORK',
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
    options?.signal?.removeEventListener('abort', onExternalAbort);
  }
}
