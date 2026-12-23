import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';
import type { TranslationStrings } from '../i18n/translations';

interface CodeBlockProps {
  language: string;
  code: string;
  t: TranslationStrings;
}

function CodeBlock({ language, code, t }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="my-3 overflow-hidden rounded-xl border"
      style={{
        backgroundColor: 'var(--bg-code)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="flex items-center justify-between gap-3 border-b px-3.5 py-2 text-xs"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <span className="truncate font-mono">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{ color: copied ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label={copied ? t.copied : t.copy}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? t.copied : t.copy}</span>
        </button>
      </div>
      <div className="taj-scroll overflow-x-auto p-3.5">
        <pre
          className="m-0 font-mono text-[13px] leading-relaxed"
          style={{ color: 'var(--text-primary)' }}
        >
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

interface MarkdownContentProps {
  text: string;
  isStreaming?: boolean;
  t: TranslationStrings;
}

export function MarkdownContent({
  text,
  isStreaming = false,
  t,
}: MarkdownContentProps) {
  return (
    <div className="taj-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const match = /language-([\w-]+)/.exec(className || '');
            const content = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || content.includes('\n');

            if (isBlock) {
              return (
                <CodeBlock
                  language={match ? match[1] : ''}
                  code={content}
                  t={t}
                />
              );
            }
            return <code>{children}</code>;
          },
        }}
      >
        {text}
      </ReactMarkdown>
      {isStreaming && (
        <span className="taj-streaming-cursor" aria-hidden="true" />
      )}
    </div>
  );
}
