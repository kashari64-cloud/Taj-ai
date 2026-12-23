import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { ChatMessage, MessageImage } from '../types/chat';
import type { TranslationStrings } from '../i18n/translations';
import { toImageSrc } from '../utils/image';
import { MarkdownContent } from './MarkdownContent';
import { TajLogo } from './TajLogo';

interface ChatMessageItemProps {
  message: ChatMessage;
  isStreaming: boolean;
  isLastAssistant: boolean;
  disableActions: boolean;
  uiLanguage: 'en' | 'bn';
  localAiReady: boolean;
  ttsStatus: 'idle' | 'playing' | 'paused';
  ttsError: string | null;
  ttsWarning: string | null;
  t: TranslationStrings;
  onEditUserMessage: (messageId: string, newText: string) => void;
  onRegenerate: (assistantMessageId: string) => void;
  onUseLocalAi: (assistantMessageId: string) => void;
  onSwitchToCpu?: (assistantMessageId: string) => void;
  onOpenImage: (image: MessageImage) => void;
  onPlayVoice: (messageId: string, text: string) => void;
  onPauseVoice: () => void;
  onResumeVoice: () => void;
  onStopVoice: () => void;
}

function formatPublishedDate(iso: string | undefined, uiLanguage: 'en' | 'bn'): string | null {
  if (!iso) return null;
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return null;
  try {
    return new Intl.DateTimeFormat(uiLanguage === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(ts));
  } catch {
    return iso.slice(0, 10);
  }
}

export function ChatMessageItem({
  message,
  isStreaming,
  isLastAssistant,
  disableActions,
  uiLanguage,
  localAiReady,
  ttsStatus,
  ttsError,
  ttsWarning,
  t,
  onEditUserMessage,
  onRegenerate,
  onUseLocalAi,
  onSwitchToCpu,
  onOpenImage,
  onPlayVoice,
  onPauseVoice,
  onResumeVoice,
  onStopVoice,
}: ChatMessageItemProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(message.text);
  const [showAllSources, setShowAllSources] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSaveEdit = () => {
    const trimmed = draft.trim();
    if (!trimmed && !message.image) return;
    setIsEditing(false);
    onEditUserMessage(message.id, trimmed);
  };

  if (message.role === 'user') {
    return (
      <div className="group flex justify-end">
        <div className="flex max-w-[88%] flex-col items-end gap-1.5 sm:max-w-[78%]">
          {message.image && (
            <button
              type="button"
              onClick={() => onOpenImage(message.image!)}
              className="overflow-hidden rounded-2xl border transition-opacity cursor-pointer hover:opacity-90 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              style={{ borderColor: 'var(--border-subtle)' }}
              aria-label={message.image.fileName || 'Attached image'}
            >
              <img
                src={toImageSrc(message.image)}
                alt={message.image.fileName || 'Uploaded image'}
                referrerPolicy="no-referrer"
                className="max-h-64 max-w-[260px] object-cover sm:max-w-[320px]"
              />
            </button>
          )}

          {isEditing ? (
            <div
              className="w-full min-w-[240px] rounded-2xl border p-3 sm:min-w-[360px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    handleSaveEdit();
                  }
                  if (e.key === 'Escape') {
                    setDraft(message.text);
                    setIsEditing(false);
                  }
                }}
                rows={3}
                autoFocus
                className="w-full resize-y bg-transparent outline-none"
                style={{
                  color: 'var(--text-primary)',
                  fontSize: 'var(--chat-font-size)',
                  lineHeight: 1.6,
                }}
              />
              <div className="mt-2.5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(message.text);
                    setIsEditing(false);
                  }}
                  className="min-h-[36px] rounded-lg px-3 text-xs font-medium whitespace-nowrap cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={!draft.trim() && !message.image}
                  className="min-h-[36px] rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-opacity cursor-pointer disabled:opacity-45"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  {t.saveAndResend}
                </button>
              </div>
            </div>
          ) : (
            message.text && (
              <div
                className="rounded-2xl px-4 py-2.5 whitespace-pre-wrap break-words"
                style={{
                  backgroundColor: 'var(--bg-user-bubble)',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--chat-font-size)',
                  lineHeight: 1.65,
                }}
              >
                {message.text}
              </div>
            )
          )}

          {!isEditing && (
            <div className="flex items-center gap-0.5 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
              {message.text && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{
                    color: copied ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                  aria-label={copied ? t.copied : t.copy}
                  title={copied ? t.copied : t.copy}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
              <button
                type="button"
                disabled={disableActions}
                onClick={() => {
                  setDraft(message.text);
                  setIsEditing(true);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ color: 'var(--text-muted)' }}
                aria-label={t.edit}
                title={t.edit}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Assistant message
  const showThinking = isStreaming && !message.text && !message.error;
  const sources = message.sources ?? [];
  const visibleSources = showAllSources ? sources : sources.slice(0, 4);
  const searchQueries = message.searchQueries ?? [];
  const showNoSourcesNote =
    !isStreaming &&
    !message.error &&
    Boolean(message.usedWebSearch) &&
    !message.searchUnavailable &&
    sources.length === 0 &&
    Boolean(message.text);

  return (
    <div className="group flex items-start gap-3 sm:gap-3.5">
      <div
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--accent)',
        }}
        aria-hidden="true"
      >
        <TajLogo size={16} />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        {showThinking ? (
          <div className="space-y-1.5 py-1">
            <div
              className="flex items-center gap-2 text-sm"
              style={{ color: 'var(--text-muted)' }}
              role="status"
              aria-live="polite"
            >
              {message.isSearching && (
                <Globe className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
              )}
              <span>{message.isSearching ? t.searchingWeb : t.thinking}</span>
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span
                  className="taj-thinking-dot h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent)', animationDelay: '0ms' }}
                />
                <span
                  className="taj-thinking-dot h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent)', animationDelay: '160ms' }}
                />
                <span
                  className="taj-thinking-dot h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent)', animationDelay: '320ms' }}
                />
              </span>
            </div>
            {message.isSearching && searchQueries.length > 0 && (
              <p
                className="truncate text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.searchQueriesLabel}: {searchQueries.join(' · ')}
              </p>
            )}
          </div>
        ) : message.error ? (
          <div
            className="rounded-xl border p-3.5"
            style={{
              backgroundColor: 'var(--danger-soft)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
            role="alert"
          >
            <div className="flex items-start gap-2.5 text-sm leading-relaxed">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: 'var(--danger)' }}
              />
              <div className="min-w-0 flex-1">
                {message.provider && (
                  <p
                    className="m-0 mb-1 text-xs font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {message.provider.label}
                    {message.provider.model ? ` · ${message.provider.model}` : ''}
                  </p>
                )}
                {(message.noCloudProvider || message.quotaBlocked) && (
                  <p
                    className="m-0 mb-1 text-[13px] font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {message.quotaBlocked ? t.quotaBlockedTitle : t.noCloudProviderTitle}
                  </p>
                )}
                <p className="m-0 break-words whitespace-pre-wrap">{message.error}</p>
                {message.noCloudProvider &&
                  Array.isArray(message.providerFailures) &&
                  message.providerFailures.length > 1 && (
                    <ul
                      className="mt-2 space-y-1 text-xs leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {message.providerFailures.map((f, idx) => (
                        <li key={`${f.providerId}-${idx}`}>
                          {f.providerLabel}: {f.message}
                        </li>
                      ))}
                    </ul>
                  )}
                {message.text && (
                  <div className="mt-3 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <MarkdownContent text={message.text} t={t} />
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={disableActions}
                    onClick={() => onRegenerate(message.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap cursor-pointer disabled:opacity-45"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.retry}</span>
                  </button>
                  {(message.noCloudProvider || message.quotaBlocked) && (
                    <button
                      type="button"
                      disabled={disableActions}
                      onClick={() => onUseLocalAi(message.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-45"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: localAiReady ? 'var(--accent)' : 'var(--text-secondary)',
                      }}
                    >
                      <span>
                        {localAiReady ? t.switchToLocalAi : t.openLocalAiSettings}
                      </span>
                    </button>
                  )}
                  {message.cpuFallbackAvailable && onSwitchToCpu && (
                    <button
                      type="button"
                      disabled={disableActions}
                      onClick={() => onSwitchToCpu(message.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap cursor-pointer disabled:opacity-45"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      <span>{t.localAiSwitchToCpu}</span>
                    </button>
                  )}
                </div>
                {(message.noCloudProvider || message.quotaBlocked) && !localAiReady && (
                  <p
                    className="mt-2 text-xs leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {t.localAiOfferNotice}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            {message.searchUnavailable && (
              <div
                role="status"
                className="mb-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[13px] leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-secondary)',
                }}
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: 'var(--accent)' }}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="m-0">{t.searchUnavailableNotice}</p>
                  {message.searchErrorReason && (
                    <p
                      className="m-0 text-xs leading-relaxed break-words"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {message.searchErrorReason}
                    </p>
                  )}
                </div>
              </div>
            )}

            <MarkdownContent text={message.text} isStreaming={isStreaming} t={t} />

            {/* Grounded source links & citations */}
            {sources.length > 0 && (
              <div
                className="mt-4 border-t pt-3"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div
                  className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Globe className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {t.sourcesLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t.searchedWeb}</span>
                </div>

                <ol className="space-y-1.5">
                  {visibleSources.map((src, idx) => {
                    const publishedLabel = formatPublishedDate(src.publishedAt, uiLanguage);
                    return (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/link flex min-h-[40px] items-start gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                        >
                          <span
                            className="mt-0.5 w-4 shrink-0 text-xs font-medium tabular-nums"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {idx + 1}.
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className="block truncate text-[13.5px] font-medium leading-snug group-hover/link:underline"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {src.title}
                            </span>
                            <span
                              className="flex flex-wrap items-center gap-x-1.5 text-xs"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              <span className="truncate">{src.domain}</span>
                              {publishedLabel && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">{publishedLabel}</span>
                                </>
                              )}
                            </span>
                          </span>
                          <ExternalLink
                            className="mt-1 h-3.5 w-3.5 shrink-0 opacity-60 transition-opacity group-hover/link:opacity-100"
                            style={{ color: 'var(--text-muted)' }}
                          />
                        </a>
                      </li>
                    );
                  })}
                </ol>

                {sources.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setShowAllSources((prev) => !prev)}
                    className="mt-1.5 inline-flex min-h-[34px] items-center rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    style={{ color: 'var(--accent)' }}
                  >
                    {showAllSources ? t.showFewerSources : t.showAllSources(sources.length)}
                  </button>
                )}
              </div>
            )}

            {showNoSourcesNote && (
              <p
                className="mt-3 text-xs leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.noSourcesFound}
              </p>
            )}

            {!isStreaming && message.text && (
              <div className="mt-2 space-y-1.5">
                <div
                  className={`flex flex-wrap items-center gap-1 transition-opacity ${
                    isLastAssistant || ttsStatus !== 'idle'
                      ? 'opacity-100'
                      : 'opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100'
                  }`}
                >
                  {ttsStatus === 'idle' ? (
                    <button
                      type="button"
                      onClick={() => onPlayVoice(message.id, message.text)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2 text-xs whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                      style={{ color: 'var(--text-muted)' }}
                      aria-label={t.listenButton}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{t.listenButton}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={ttsStatus === 'playing' ? onPauseVoice : onResumeVoice}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                        style={{
                          color: 'var(--accent)',
                          backgroundColor: 'var(--accent-soft)',
                        }}
                        aria-label={
                          ttsStatus === 'playing' ? t.pauseButton : t.resumeButton
                        }
                      >
                        {ttsStatus === 'playing' ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {ttsStatus === 'playing' ? t.pauseButton : t.resumeButton}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onStopVoice}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2 text-xs whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                        style={{ color: 'var(--text-muted)' }}
                        aria-label={t.stopButton}
                      >
                        <Square className="h-3 w-3 fill-current" />
                        <span>{t.stopButton}</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2 text-xs whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    style={{
                      color: copied ? 'var(--accent)' : 'var(--text-muted)',
                    }}
                    aria-label={copied ? t.copied : t.copy}
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? t.copied : t.copy}</span>
                  </button>

                  <button
                    type="button"
                    disabled={disableActions}
                    onClick={() => onRegenerate(message.id)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2 text-xs whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label={t.regenerate}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.regenerate}</span>
                  </button>
                </div>

                {ttsError && (
                  <p
                    role="alert"
                    className="m-0 px-2 text-xs leading-relaxed"
                    style={{ color: 'var(--danger)' }}
                  >
                    {ttsError}
                  </p>
                )}

                {ttsWarning && !ttsError && (
                  <p
                    role="status"
                    className="m-0 px-2 text-xs leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {ttsWarning}
                  </p>
                )}

                {message.provider && (
                  <p
                    className="m-0 px-2 text-[11.5px] leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {message.provider.label} · {message.provider.model}
                    {message.provider.fallbackFrom
                      ? ` · ${t.switchedFromLabel(
                          message.provider.fallbackFrom === 'gemini'
                            ? 'Google Gemini'
                            : message.provider.fallbackFrom
                        )}`
                      : ''}
                  </p>
                )}

                {message.usageWarning && (
                  <p
                    role="status"
                    className="m-0 px-2 text-[11.5px] leading-relaxed"
                    style={{ color: 'var(--accent)' }}
                  >
                    {message.usageWarning}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
