import { Fragment } from 'react';
import {
  parseInlineSegments,
  parseMessageBlocks,
  type InlineSegment,
} from '../utils/formatMessage';

interface FormattedAgentContentProps {
  content: string;
}

function renderInlineSegment(segment: InlineSegment, key: number) {
  switch (segment.type) {
    case 'bold':
      return (
        <strong key={key} className="font-semibold text-[var(--chat-text)]">
          {segment.value}
        </strong>
      );
    case 'italic':
      return (
        <em key={key} className="italic text-[var(--chat-muted)]">
          {segment.value}
        </em>
      );
    case 'code':
      return (
        <code
          key={key}
          className="rounded-[4px] bg-[#263731] px-1.5 py-0.5 font-mono text-[0.85em] text-[#b5d2c6]"
        >
          {segment.value}
        </code>
      );
    case 'currency':
      return (
        <span
          key={key}
          className="inline-flex items-center font-mono text-[0.92em] font-semibold tabular-nums text-[#86bba7]"
        >
          {segment.value}
        </span>
      );
    default:
      return <Fragment key={key}>{segment.value}</Fragment>;
  }
}

function renderInlineText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const segments = parseInlineSegments(line);
    return (
      <Fragment key={lineIdx}>
        {segments.map((segment, segIdx) => renderInlineSegment(segment, segIdx))}
        {lineIdx < lines.length - 1 && <br />}
      </Fragment>
    );
  });
}

export function FormattedAgentContent({ content }: FormattedAgentContentProps) {
  const blocks = parseMessageBlocks(content);

  if (blocks.length === 0) {
    return <p className="text-sm leading-relaxed text-[var(--chat-bubble-agent-text)]">{content}</p>;
  }

  return (
    <div className="space-y-2.5 text-[14.5px] leading-relaxed text-[var(--chat-bubble-agent-text)]">
      {blocks.map((block, index) => {
        if (block.type === 'divider') {
          return <hr key={index} className="my-2 border-[#33443e]" />;
        }

        if (block.type === 'unordered-list') {
          return (
            <ul key={index} className="space-y-1.5 pl-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6f9183]"
                  />
                  <span className="flex-1">{renderInlineText(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ordered-list') {
          return (
            <ol key={index} className="space-y-2 pl-0.5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border border-[#40554d] bg-[#263731] font-mono text-[11px] font-semibold text-[#b1cbbf]">
                    {itemIdx + 1}
                  </span>
                  <span className="flex-1">{renderInlineText(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return <p key={index}>{renderInlineText(block.text)}</p>;
      })}
    </div>
  );
}
