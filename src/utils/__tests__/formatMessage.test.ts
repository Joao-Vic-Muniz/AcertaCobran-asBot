import { describe, expect, it } from 'vitest';
import { parseInlineSegments, parseMessageBlocks } from '../formatMessage';

describe('parseMessageBlocks', () => {
  it('separa parágrafos, listas não ordenadas e ordenadas corretamente', () => {
    const input = [
      'Confira as opções disponíveis:',
      '',
      '- **Águas da Serra**',
      '- **Vale Verde Saneamento**',
      '',
      '1. À vista: R$ 480,00',
      '2. Parcelado: 4x de R$ 118,00',
    ].join('\n');

    const blocks = parseMessageBlocks(input);
    expect(blocks).toEqual([
      { type: 'paragraph', text: 'Confira as opções disponíveis:' },
      {
        type: 'unordered-list',
        items: ['**Águas da Serra**', '**Vale Verde Saneamento**'],
      },
      {
        type: 'ordered-list',
        items: ['À vista: R$ 480,00', 'Parcelado: 4x de R$ 118,00'],
      },
    ]);
  });
});

describe('parseInlineSegments', () => {
  it('destaca valores monetários e negrito no mesmo texto', () => {
    const segments = parseInlineSegments(
      '**Pagamento à vista:** R$ 1.250,00 com economia de R$ 350,00.',
    );

    expect(segments).toEqual([
      { type: 'bold', value: 'Pagamento à vista:' },
      { type: 'text', value: ' ' },
      { type: 'currency', value: 'R$ 1.250,00' },
      { type: 'text', value: ' com economia de ' },
      { type: 'currency', value: 'R$ 350,00' },
      { type: 'text', value: '.' },
    ]);
  });
});
