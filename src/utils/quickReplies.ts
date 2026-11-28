import type { ChatMessage, QuickReplyOption } from '../types/chat';

const BASE_CHIPS: QuickReplyOption[] = [
  { id: 'sim-opcoes', label: 'Sim, quero ver as opções', value: 'Sim, quero ver as opções' },
  { id: 'aguas-da-serra', label: 'Águas da Serra', value: 'Águas da Serra' },
  { id: 'vale-verde', label: 'Vale Verde Saneamento', value: 'Vale Verde Saneamento' },
  { id: 'a-vista', label: 'À vista', value: 'À vista' },
  { id: 'nova-consulta', label: 'Nova consulta', value: 'Nova consulta' },
];

/**
 * Seleciona e ordena chips de resposta rápida conforme o contexto da última
 * mensagem do agente, mantendo acesso prático às principais ações.
 */
export function getContextualQuickReplies(messages: ChatMessage[]): QuickReplyOption[] {
  const lastAgentMessage = [...messages]
    .reverse()
    .find((msg) => msg.role === 'agent' && msg.status !== 'error');

  if (!lastAgentMessage) {
    return BASE_CHIPS;
  }

  const text = lastAgentMessage.content.toLowerCase();

  // Etapa de proposta / condições de pagamento
  if (
    text.includes('à vista') ||
    text.includes('a vista') ||
    text.includes('parcelad') ||
    text.includes('proposta') ||
    text.includes('r$')
  ) {
    return [
      { id: 'a-vista', label: 'À vista', value: 'À vista', highlight: true },
      { id: 'parcelado', label: 'Parcelado', value: 'Quero ver o parcelamento', highlight: true },
      { id: 'sim-opcoes', label: 'Sim, quero ver as opções', value: 'Sim, quero ver as opções' },
      { id: 'nova-consulta', label: 'Nova consulta', value: 'Nova consulta' },
    ];
  }

  // Etapa de escolha do credor
  if (
    text.includes('credor') ||
    text.includes('concessionária') ||
    text.includes('águas da serra') ||
    text.includes('vale verde')
  ) {
    return [
      { id: 'aguas-da-serra', label: 'Águas da Serra', value: 'Águas da Serra', highlight: true },
      {
        id: 'vale-verde',
        label: 'Vale Verde Saneamento',
        value: 'Vale Verde Saneamento',
        highlight: true,
      },
      { id: 'sim-opcoes', label: 'Sim, quero ver as opções', value: 'Sim, quero ver as opções' },
      { id: 'nova-consulta', label: 'Nova consulta', value: 'Nova consulta' },
    ];
  }

  return BASE_CHIPS;
}
