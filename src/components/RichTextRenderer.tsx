import React from 'react';

interface RichTextRendererProps {
  content: string;
}

/**
 * Redă inline formatting (**bold**, *italic*, `cod/formulă`) ca elemente React sigure,
 * fără dangerouslySetInnerHTML.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong
          key={`${keyPrefix}-b-${partIdx++}`}
          className="font-semibold text-stone-900 dark:text-stone-50"
        >
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={`${keyPrefix}-c-${partIdx++}`}
          className="font-mono text-[0.9em] px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800/90 text-indigo-900 dark:text-indigo-200 border border-stone-200/70 dark:border-stone-700/80"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em
          key={`${keyPrefix}-i-${partIdx++}`}
          className="italic text-stone-700 dark:text-stone-300"
        >
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

/**
 * Randează conținutul formatat al unei lecții sau fișe de lucru într-un format
 * academic ușor de citit și pregătit pentru tipărire.
 */
export const RichTextRenderer: React.FC<RichTextRendererProps> = ({ content }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i++;
      continue;
    }

    // Titlu de secțiune (## ...)
    if (line.startsWith('## ')) {
      blocks.push(
        <h3
          key={`h2-${blockKey++}`}
          className="font-sans text-lg sm:text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 mt-7 first:mt-0 mb-2.5 pb-1.5 border-b border-stone-200/80 dark:border-stone-800"
        >
          {renderInline(line.slice(3), `h2-${blockKey}`)}
        </h3>
      );
      i++;
      continue;
    }

    // Subtitlu (### ...)
    if (line.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h3-${blockKey++}`}
          className="font-sans text-base font-semibold text-stone-800 dark:text-stone-100 mt-5 mb-2"
        >
          {renderInline(line.slice(4), `h3-${blockKey}`)}
        </h4>
      );
      i++;
      continue;
    }

    // Bloc de formulă / teoremă / observație (> ...)
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <div
          key={`quote-${blockKey++}`}
          className="my-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/80 dark:border-indigo-800/60 px-4 py-3.5 font-mono text-sm sm:text-[15px] leading-relaxed text-indigo-950 dark:text-indigo-100 space-y-1.5"
        >
          {quoteLines.map((ql, idx) => (
            <div key={idx}>{renderInline(ql, `q-${blockKey}-${idx}`)}</div>
          ))}
        </div>
      );
      continue;
    }

    // Listă cu marcatori (- ...)
    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${blockKey++}`}
          className="my-3 space-y-2 pl-5 list-disc marker:text-indigo-500 dark:marker:text-indigo-400 text-[15.5px] leading-relaxed text-stone-700 dark:text-stone-200"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ul-${blockKey}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Listă numerotată (1. ...)
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${blockKey++}`}
          className="my-3 space-y-2 pl-5 list-decimal marker:font-semibold marker:text-indigo-600 dark:marker:text-indigo-400 text-[15.5px] leading-relaxed text-stone-700 dark:text-stone-200"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ol-${blockKey}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraf obișnuit
    blocks.push(
      <p
        key={`p-${blockKey++}`}
        className="my-3 text-[15.5px] leading-[1.72] text-stone-700 dark:text-stone-200 font-serif"
      >
        {renderInline(line, `p-${blockKey}`)}
      </p>
    );
    i++;
  }

  return <div className="max-w-[72ch]">{blocks}</div>;
};
