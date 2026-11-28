# Acerta Cobranças — Interface de Atendimento por Chat

Interface web moderna, escura e responsiva para negociação transparente de dívidas de concessionárias (**Águas da Serra** e **Vale Verde Saneamento**), alinhada ao Código de Defesa do Consumidor (CDC) e integrada a workflows **n8n** via Webhook.

## Principais Recursos

- **Visual institucional discreto:** superfícies claras, verde-azulado sóbrio e hierarquia baseada em conteúdo.
- **Formatação inteligente nas respostas do agente:** suporte a **negrito**, listas numeradas e com marcadores, blocos de código e destaque automático de valores monetários (`R$ 480,00`).
- **Sessão persistente (`sessionId`):** gerado automaticamente e persistido em `sessionStorage`, enviado em todas as mensagens até o clique em **Nova conversa**.
- **Chips de resposta rápida contextuais:** ações rápidas em um clique (`Sim, quero ver as opções`, `Águas da Serra`, `Vale Verde Saneamento`, `À vista`, `Nova consulta`).
- **Tratamento robusto de rede:** estado animado de `"digitando..."`, timeout configurável com `AbortController`, mensagens amigáveis em erro de rede/HTTP e botão **Tentar novamente**.
- **Modo demonstração local:** caso `VITE_CHAT_WEBHOOK_URL` esteja vazio, a interface simula o atendimento localmente para testes visuais imediatos.

---

## Onde configurar a URL do Webhook (n8n)

1. Abra o arquivo `.env` na raiz do projeto (ou copie `.env.example` para `.env`).
2. Preencha a variável `VITE_CHAT_WEBHOOK_URL` com a URL do seu webhook no n8n:

```env
VITE_CHAT_WEBHOOK_URL=https://seu-n8n.exemplo.com/webhook/acerta-cobrancas-chat
VITE_CHAT_REQUEST_TIMEOUT_MS=30000
```

> **Importante:** após alterar o `.env`, reinicie o servidor de desenvolvimento (`npm run dev`).

### Contrato JSON enviado ao n8n (`POST`)

```json
{
  "sessionId": "acerta-9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "chatInput": "Olá, quero negociar minha fatura da Águas da Serra"
}
```

### Formatos de resposta aceitos do n8n

A interface aceita automaticamente respostas em texto puro ou JSON nos formatos mais comuns do n8n (`Chat Trigger`, `AI Agent` ou `Respond to Webhook`):

- `{ "output": "..." }`
- `{ "reply": "..." }`
- `{ "response": "..." }`
- `{ "text": "..." }`
- `{ "message": "..." }`
- `[{ "output": "..." }]`

---

## Como rodar e testar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar em modo desenvolvimento
npm run dev

# 3. Rodar testes unitários
npm test

# 4. Gerar build de produção
npm run build
```
