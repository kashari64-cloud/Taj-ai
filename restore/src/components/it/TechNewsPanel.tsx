import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Newspaper,
  RefreshCw,
  Search,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import type { Language } from '../../types/chat';
import type { TechNewsCategory, TechNewsSnapshot } from '../../types/it';
import type { TranslationStrings } from '../../i18n/translations';
import {
  buildNewsExplainPrompt,
  filterAndSearchNews,
  formatNewsDate,
  loadNewsCache,
  sanitizeNewsSnapshot,
  saveNewsCache,
  validateSafeArticleLink,
} from '../../utils/itNewsCache';

interface TechNewsPanelProps {
  language: Language;
  t: TranslationStrings;
  onAskAi: (prompt: string) => void;
}

const CATEGORIES: ReadonlyArray<{
  id: TechNewsCategory;
  label: (t: TranslationStrings) => string;
}> = [
  { id: 'latest', label: (t) => t.itNewsCatLatest },
  { id: 'ai', label: (t) => t.itNewsCatAi },
  { id: 'android', label: (t) => t.itNewsCatAndroid },
  { id: 'computer', label: (t) => t.itNewsCatComputer },
  { id: 'cybersecurity', label: (t) => t.itNewsCatCybersecurity },
  { id: 'networking', label: (t) => t.itNewsCatNetworking },
  { id: 'science', label: (t) => t.itNewsCatScience },
];

export function TechNewsPanel({
  language,
  t,
  onAskAi,
}: TechNewsPanelProps) {
  const [snapshot, setSnapshot] = useState<TechNewsSnapshot | null>(() => loadNewsCache());
  const [category, setCategory] = useState<TechNewsCategory>('latest');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState<boolean>(() => loadNewsCache() === null);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [usingOfflineCache, setUsingOfflineCache] = useState<boolean>(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [cooldownSeconds, setCooldownSeconds] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const fetchNews = useCallback(
    async (forceRefresh = false) => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setUsingOfflineCache(true);
        setLoading(false);
        setRefreshing(false);
        setErrorMessage(null);
        return;
      }

      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoading((prev) => (snapshot ? prev : true));
      }
      setErrorMessage(null);
      setCooldownSeconds(null);

      try {
        const query = forceRefresh ? '?refresh=1' : '';
        const res = await fetch(`/api/it/news${query}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data: unknown = await res.json();
        const clean = sanitizeNewsSnapshot(data);
        if (!clean) {
          throw new Error('Invalid news response format.');
        }

        setSnapshot(clean);
        saveNewsCache(clean);
        setUsingOfflineCache(false);
        if (clean.refreshCooldownSeconds && clean.refreshCooldownSeconds > 0) {
          setCooldownSeconds(clean.refreshCooldownSeconds);
        }
      } catch (err) {
        const fallback = loadNewsCache();
        if (fallback) {
          setSnapshot(fallback);
          setUsingOfflineCache(true);
          setErrorMessage(null);
        } else {
          setErrorMessage(
            err instanceof Error ? err.message : t.itNewsErrorTitle
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [snapshot, t.itNewsErrorTitle]
  );

  // Initial load on mount
  useEffect(() => {
    void fetchNews(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track browser online/offline transitions
  useEffect(() => {
    const handleOnline = () => {
      setUsingOfflineCache(false);
      void fetchNews(false);
    };
    const handleOffline = () => {
      setUsingOfflineCache(true);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchNews]);

  const filteredArticles = useMemo(() => {
    if (!snapshot) return [];
    return filterAndSearchNews(snapshot.articles, category, searchQuery);
  }, [snapshot, category, searchQuery]);

  const failedPublishers = useMemo(() => {
    if (!snapshot?.feedErrors?.length) return '';
    return snapshot.feedErrors.map((e) => e.publisher).join(', ');
  }, [snapshot]);

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <Newspaper className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <h2
                className="text-[16px] font-semibold leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.itNewsTitle}
              </h2>
              <p
                className="mt-0.5 text-[12.5px] leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.itNewsSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void fetchNews(true)}
            disabled={refreshing || loading}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-[13px] font-medium transition-colors cursor-pointer touch-manipulation disabled:opacity-50 hover:bg-[var(--bg-surface-hover)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--accent)',
            }}
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? t.itNewsRefreshing : t.itNewsRefresh}</span>
          </button>
        </div>

        {/* Status meta line */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
          {snapshot?.lastUpdated && (
            <span style={{ color: 'var(--text-muted)' }}>
              {t.itNewsLastUpdated(formatNewsDate(snapshot.lastUpdated, language))}
            </span>
          )}
          {usingOfflineCache && (
            <span
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-medium"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: '#f59e0b',
                color: '#f59e0b',
              }}
            >
              <WifiOff className="h-3 w-3" />
              <span>{t.itNewsOfflineBadge}</span>
            </span>
          )}
          {snapshot && (
            <span style={{ color: 'var(--text-secondary)' }}>
              · {t.itNewsCountLabel(filteredArticles.length)}
            </span>
          )}
        </div>

        {usingOfflineCache && snapshot && (
          <p
            className="mt-2.5 rounded-xl border px-3 py-2 text-[12.5px]"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: '#f59e0b',
              color: '#f59e0b',
            }}
          >
            {t.itNewsCachedNotice}
          </p>
        )}

        {cooldownSeconds !== null && (
          <p className="mt-2 text-[12px]" style={{ color: 'var(--text-muted)' }}>
            {t.itNewsCooldownNotice(cooldownSeconds)}
          </p>
        )}

        {failedPublishers && !usingOfflineCache && (
          <div
            className="mt-2.5 flex items-start gap-2 rounded-xl border px-3 py-2 text-[12px]"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f59e0b]" />
            <span>{t.itNewsPartialError(failedPublishers)}</span>
          </div>
        )}

        {/* Search */}
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.itNewsSearchPlaceholder}
            aria-label={t.itNewsSearchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border bg-transparent pl-9 pr-3 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {/* Category Filter */}
        <div
          className="mt-3 flex gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label={t.itNewsTitle}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className="min-h-[40px] shrink-0 rounded-xl border px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                  borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {cat.label(t)}
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-[11.5px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {t.itNewsAttributionNote}
        </p>
      </section>

      {/* Content States */}
      {loading && !snapshot ? (
        <div
          className="rounded-2xl border px-4 py-10 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <RefreshCw className="mx-auto mb-2.5 h-5 w-5 animate-spin text-[var(--accent)]" />
          <p className="text-[13.5px]">{t.itNewsLoading}</p>
        </div>
      ) : errorMessage && !snapshot ? (
        <div
          className="rounded-2xl border px-4 py-8 text-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--danger)',
          }}
        >
          <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-[var(--danger)]" />
          <p className="text-[14px] font-medium" style={{ color: 'var(--text-primary)' }}>
            {t.itNewsErrorTitle}
          </p>
          <p className="mt-1 text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={() => void fetchNews(true)}
            className="mt-4 min-h-[42px] rounded-xl px-4 text-[13px] font-medium cursor-pointer touch-manipulation"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            {t.itNewsRetry}
          </button>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div
          className="rounded-2xl border px-4 py-8 text-center text-[13.5px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          {t.itNewsEmpty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredArticles.map((article) => {
            const safeUrl = validateSafeArticleLink(article.url);
            const safeImg =
              article.imageUrl && !brokenImages[article.id]
                ? validateSafeArticleLink(article.imageUrl)
                : null;
            const formattedDate = formatNewsDate(article.publishedAt, language);

            return (
              <article
                key={article.id}
                className="flex flex-col overflow-hidden rounded-2xl border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {safeImg && (
                  <div
                    className="h-40 w-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-canvas)' }}
                  >
                    <img
                      src={safeImg}
                      alt={article.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [article.id]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11.5px]">
                    <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                      {article.publisher}
                    </span>
                    {formattedDate && (
                      <span style={{ color: 'var(--text-muted)' }}>
                        {formattedDate}
                      </span>
                    )}
                  </div>

                  <h3
                    className="mt-1.5 text-[14.5px] font-semibold leading-snug"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {article.title}
                  </h3>

                  {article.summary && (
                    <p
                      className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {article.summary}
                    </p>
                  )}

                  <div className="mt-auto flex flex-wrap gap-2 pt-3.5">
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.itNewsReadFull}</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => onAskAi(buildNewsExplainPrompt(article, language))}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-[12.5px] font-medium whitespace-nowrap transition-opacity cursor-pointer touch-manipulation hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.itNewsAskExplain}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
