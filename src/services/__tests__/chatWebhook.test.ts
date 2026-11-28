import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ChatWebhookError,
  extractAgentReply,
  sendChatMessage,
} from '../chatWebhook';

describe('extractAgentReply', () => {
  it('extrai resposta de objeto padrão do n8n e de array', () => {
    expect(extractAgentReply({ output: 'Olá!' })).toBe('Olá!');
    expect(extractAgentReply([{ reply: 'Proposta pronta.' }])).toBe('Proposta pronta.');
    expect(extractAgentReply({ data: { text: 'Confirmado.' } })).toBe('Confirmado.');
  });
});

describe('sendChatMessage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('envia POST com sessionId e chatInput e retorna a resposta do agente', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ output: 'Valor atualizado: R$ 320,00' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const reply = await sendChatMessage(
      { sessionId: 'sessao-123', chatInput: 'Águas da Serra' },
      { webhookUrl: 'https://n8n.exemplo.com/webhook/chat', timeoutMs: 5000 },
    );

    expect(reply).toBe('Valor atualizado: R$ 320,00');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://n8n.exemplo.com/webhook/chat');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({
      sessionId: 'sessao-123',
      chatInput: 'Águas da Serra',
    });
  });

  it('lança ChatWebhookError HTTP_ERROR em status >= 400', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: 'Workflow offline' }), { status: 503 }),
      ),
    );

    await expect(
      sendChatMessage(
        { sessionId: 'sessao-123', chatInput: 'Oi' },
        { webhookUrl: 'https://n8n.exemplo.com/webhook/chat', timeoutMs: 5000 },
      ),
    ).rejects.toMatchObject({
      name: 'ChatWebhookError',
      code: 'HTTP_ERROR',
      status: 503,
    } satisfies Partial<ChatWebhookError>);
  });

  it('lança ChatWebhookError NETWORK quando fetch falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(
      sendChatMessage(
        { sessionId: 'sessao-123', chatInput: 'Oi' },
        { webhookUrl: 'https://n8n.exemplo.com/webhook/chat', timeoutMs: 5000 },
      ),
    ).rejects.toMatchObject({
      code: 'NETWORK',
    });
  });
});
