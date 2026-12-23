import { ArrowUpRight } from 'lucide-react';
import type { TranslationStrings } from '../i18n/translations';
import { TajLogo } from './TajLogo';

interface WelcomeScreenProps {
  t: TranslationStrings;
  onSelectSuggestion: (prompt: string) => void;
}

export function WelcomeScreen({ t, onSelectSuggestion }: WelcomeScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-[740px] flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
      <div
        className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--accent)',
        }}
      >
        <TajLogo size={28} />
      </div>

      <h1
        className="max-w-xl text-center font-semibold tracking-tight text-balance"
        style={{
          color: 'var(--text-primary)',
          fontSize: 'clamp(1.75rem, 4vw, 2.35rem)',
          lineHeight: 1.2,
        }}
      >
        {t.welcomeTitle}
      </h1>

      <p
        className="mt-3 max-w-lg text-center text-[15px] leading-relaxed"
        style={{ color: 'var(--text-muted)' }}
      >
        {t.welcomeSubtitle}
      </p>

      <div className="mt-8 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
        {t.suggestions.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => onSelectSuggestion(item.prompt)}
            className="group flex min-h-[78px] flex-col justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className="text-sm font-medium leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.title}
              </span>
              <ArrowUpRight
                className="mt-0.5 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: 'var(--text-muted)' }}
              />
            </div>
            <p
              className="mt-2 line-clamp-2 text-[13px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {item.prompt}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
