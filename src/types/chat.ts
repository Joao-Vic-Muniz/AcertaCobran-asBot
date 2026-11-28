export type MessageRole = 'agent' | 'user';

export type MessageStatus = 'sent' | 'error';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  status?: MessageStatus;
  retryInput?: string;
}

export interface QuickReplyOption {
  id: string;
  label: string;
  value: string;
  highlight?: boolean;
}

export interface WebhookRequestPayload {
  sessionId: string;
  chatInput: string;
}
