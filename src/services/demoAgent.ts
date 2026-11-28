/**
 * Simulador local usado exclusivamente quando VITE_CHAT_WEBHOOK_URL não está definido,
 * permitindo testar visualmente o fluxo completo da Acerta Cobranças sem backend n8n ativo.
 */
export async function simulateDemoReply(
  chatInput: string,
  signal?: AbortSignal,
): Promise<string> {
  await new Promise<void>((resolve, reject) => {
    const timer = globalThis.setTimeout(resolve, 750);
    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          globalThis.clearTimeout(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        },
        { once: true },
      );
    }
  });

  const text = chatInput.trim().toLowerCase();

  if (text.includes('nova consulta')) {
    return [
      'Perfeito! Vamos iniciar uma **nova consulta** com total transparência.',
      'Qual concessionária você deseja consultar agora?',
      '- **Águas da Serra**',
      '- **Vale Verde Saneamento**',
      'Se preferir, já pode informar seu **CPF** para agilizar o atendimento.',
    ].join('\n\n');
  }

  if (text.includes('águas da serra') || text.includes('aguas da serra')) {
    return [
      'Certo! Atendimento selecionado para **Águas da Serra**.',
      'Para proteger seus dados conforme o **Código de Defesa do Consumidor (CDC)** e a LGPD, informe seu **CPF** (somente números ou formatado) para localizarmos seus débitos em aberto.',
    ].join('\n\n');
  }

  if (text.includes('vale verde')) {
    return [
      'Certo! Atendimento selecionado para **Vale Verde Saneamento**.',
      'Para proteger seus dados conforme o **Código de Defesa do Consumidor (CDC)** e a LGPD, informe seu **CPF** para verificarmos as faturas disponíveis para negociação.',
    ].join('\n\n');
  }

  if (/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/.test(text) || /^\d{11}$/.test(text.replace(/\D/g, ''))) {
    return [
      'CPF localizado com segurança. Antes de exibir os valores em aberto, preciso confirmar sua titularidade.',
      'Por favor, informe um dos dados abaixo:',
      '- **Data de nascimento** (ex.: 15/04/1988)',
      '- **Telefone cadastrado** com DDD',
    ].join('\n\n');
  }

  if (
    /\d{2}\/\d{2}\/\d{4}/.test(text) ||
    /\(?\d{2}\)?\s?\d{4,5}-?\d{4}/.test(text) ||
    text.includes('opções') ||
    text.includes('opcoes')
  ) {
    return [
      'Dados confirmados! Encontramos **2 faturas em aberto** com valor total atualizado de R$ 640,00.',
      'Confira as condições especiais preparadas para você sem cobranças abusivas:',
      '1. **Pagamento à vista (PIX ou boleto):** R$ 480,00 (desconto de 25% — economia de R$ 160,00)',
      '2. **Parcelamento facilitado:** entrada de R$ 120,00 + 4x de R$ 118,00 (total R$ 592,00)',
      'Qual opção funciona melhor para o seu orçamento?',
    ].join('\n\n');
  }

  if (text.includes('à vista') || text.includes('a vista')) {
    return [
      'Excelente escolha! Resumo da proposta **à vista**:',
      '- **Valor final:** R$ 480,00',
      '- **Desconto aplicado:** R$ 160,00 (25%)',
      '- **Vencimento do boleto / PIX:** próximo dia útil',
      'Deseja que eu emita o código PIX/boleto agora ou prefere ajustar a data de vencimento?',
    ].join('\n\n');
  }

  if (text.includes('parcel')) {
    return [
      'Aqui estão as opções de **parcelamento**:',
      '- **Plano A:** Entrada de R$ 120,00 + 4 parcelas de R$ 118,00',
      '- **Plano B:** Entrada de R$ 90,00 + 6 parcelas de R$ 89,50',
      'Todas as parcelas são fixas, com transparência total de encargos. Qual plano prefere?',
    ].join('\n\n');
  }

  return [
    'Obrigado pela mensagem! Este ambiente está em **modo de demonstração local** porque `VITE_CHAT_WEBHOOK_URL` ainda não foi configurado.',
    'Você pode testar informando um **credor** (**Águas da Serra** ou **Vale Verde Saneamento**), um **CPF** fictício (ex.: `123.456.789-00`) ou clicar nos chips de resposta rápida abaixo.',
  ].join('\n\n');
}
