export type MessageBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'unordered-list'; items: string[] }
  | { type: 'ordered-list'; items: string[] }
  | { type: 'divider' };

export type InlineSegment =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string }
  | { type: 'currency'; value: string };

const UNORDERED_ITEM_RE = /^\s*(?:[-•*]|\u2022)\s+(.+)$/;
const ORDERED_ITEM_RE = /^\s*(\d+)[.)]\s+(.+)$/;
const DIVIDER_RE = /^\s*[-*_]{3,}\s*$/;

/**
 * Converte texto do agente (suportando negrito, listas e quebras de linha)
 * em blocos estruturados para renderização segura.
 */
export function parseMessageBlocks(content: string): MessageBlock[] {
  const normalized = content.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n');
  const blocks: MessageBlock[] = [];

  let paragraphLines: string[] = [];
  let unorderedItems: string[] = [];
  let orderedItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraphLines.join('\n') });
      paragraphLines = [];
    }
  };

  const flushUnordered = () => {
    if (unorderedItems.length > 0) {
      blocks.push({ type: 'unordered-list', items: unorderedItems });
      unorderedItems = [];
    }
  };

  const flushOrdered = () => {
    if (orderedItems.length > 0) {
      blocks.push({ type: 'ordered-list', items: orderedItems });
      orderedItems = [];
    }
  };

  const flushAll = () => {
    flushParagraph();
    flushUnordered();
    flushOrdered();
  };

  for (const line of lines) {
    if (line.trim() === '') {
      flushAll();
      continue;
    }

    if (DIVIDER_RE.test(line)) {
      flushAll();
      blocks.push({ type: 'divider' });
      continue;
    }

    const unorderedMatch = line.match(UNORDERED_ITEM_RE);
    if (unorderedMatch) {
      flushParagraph();
      flushOrdered();
      unorderedItems.push(unorderedMatch[1].trim());
      continue;
    }

    const orderedMatch = line.match(ORDERED_ITEM_RE);
    if (orderedMatch) {
      flushParagraph();
      flushUnordered();
      orderedItems.push(orderedMatch[2].trim());
      continue;
    }

    flushUnordered();
    flushOrdered();
    paragraphLines.push(line);
  }

  flushAll();
  return blocks;
}

const INLINE_TOKEN_RE =
  /(\*\*[^*]+\*\*|`[^`]+`|R\$\s?\d{1,3}(?:\.\d{3})*(?:,\d{2})?|R\$\s?\d+(?:,\d{2})?|\*[^*\n]+\*)/g;

/**
 * Divide uma linha ou trecho em segmentos inline (negrito, itálico, código e valores em R$).
 */
export function parseInlineSegments(text: string): InlineSegment[] {
  if (!text) return [];

  const segments: InlineSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, index) });
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      segments.push({ type: 'bold', value: token.slice(2, -2) });
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      segments.push({ type: 'code', value: token.slice(1, -1) });
    } else if (token.startsWith('R$')) {
      segments.push({ type: 'currency', value: token });
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      segments.push({ type: 'italic', value: token.slice(1, -1) });
    } else {
      segments.push({ type: 'text', value: token });
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments;
}
