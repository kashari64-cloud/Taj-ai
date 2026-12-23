import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Language } from '../../types/chat';
import type { TranslationStrings } from '../../i18n/translations';
import {
  decodeBase64Utf8,
  decodeJwtLocal,
  decodeUrlTool,
  encodeBase64Utf8,
  encodeUrlTool,
  formatJsonTool,
  testRegexTool,
} from '../../utils/itTools';

interface ProgrammingToolsPanelProps {
  language: Language;
  t: TranslationStrings;
  onAskAi: (prompt: string) => void;
}

type ProgToolTab = 'json' | 'base64' | 'url' | 'jwt' | 'regex';

export function ProgrammingToolsPanel({
  language,
  t,
  onAskAi,
}: ProgrammingToolsPanelProps) {
  const [activeTool, setActiveTool] = useState<ProgToolTab>('json');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // JSON
  const [jsonInput, setJsonInput] = useState('{"app":"TAJ AI","offline":true,"modules":6}');
  const [jsonOutput, setJsonOutput] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [jsonBytes, setJsonBytes] = useState<number | null>(null);

  // Base64
  const [b64Input, setB64Input] = useState('');
  const [b64Output, setB64Output] = useState('');
  const [b64Error, setB64Error] = useState('');

  // URL
  const [urlInput, setUrlInput] = useState('');
  const [urlOutput, setUrlOutput] = useState('');
  const [urlError, setUrlError] = useState('');

  // JWT
  const [jwtInput, setJwtInput] = useState('');

  // Regex
  const [regexPattern, setRegexPattern] = useState('\\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}\\b');
  const [regexFlags, setRegexFlags] = useState('gi');
  const [regexSample, setRegexSample] = useState('Contact: hello@example.com or support@taj-ai.dev');

  const jwtResult = useMemo(
    () => (jwtInput.trim() ? decodeJwtLocal(jwtInput) : null),
    [jwtInput]
  );

  const regexResult = useMemo(
    () => testRegexTool(regexPattern, regexFlags, regexSample),
    [regexPattern, regexFlags, regexSample]
  );

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const toggleFlag = (flag: 'g' | 'i' | 'm' | 's') => {
    setRegexFlags((prev) =>
      prev.includes(flag) ? prev.replace(flag, '') : `${prev}${flag}`
    );
  };

  const toolTabs: ReadonlyArray<{ id: ProgToolTab; label: string }> = [
    { id: 'json', label: t.itProgJsonTab },
    { id: 'base64', label: t.itProgBase64Tab },
    { id: 'url', label: t.itProgUrlTab },
    { id: 'jwt', label: t.itProgJwtTab },
    { id: 'regex', label: t.itProgRegexTab },
  ];

  const devAiPrompt =
    language === 'bn'
      ? 'JSON, Base64 এবং JWT-এর পার্থক্য সহজ বাংলায় একটি বাস্তব উদাহরণসহ বুঝিয়ে বলো।'
      : 'Explain the difference between JSON, Base64, and JWT with one concise practical example each.';

  return (
    <section
      className="rounded-2xl border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <Code2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
          <div className="min-w-0">
            <h2
              className="text-[15px] font-semibold leading-snug"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.itTabProgramming}
            </h2>
            <p
              className="mt-0.5 text-[12.5px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.itTabProgrammingDesc}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAskAi(devAiPrompt)}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-[12px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--accent)',
          }}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">{t.itAskAiButton}</span>
        </button>
      </div>

      {/* Tool switcher */}
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {toolTabs.map((tab) => {
          const active = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTool(tab.id)}
              className="min-h-[40px] shrink-0 rounded-xl border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                color: active ? 'var(--accent)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* JSON Tool */}
      {activeTool === 'json' && (
        <div className="space-y-3">
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={5}
            placeholder={t.itProgJsonPlaceholder}
            aria-label={t.itProgInputLabel}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-[13px] leading-relaxed outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
            }}
          />

          <div className="flex flex-wrap gap-2">
            {([
              { label: t.itProgJsonFormat2, indent: 2 as const },
              { label: t.itProgJsonFormat4, indent: 4 as const },
              { label: t.itProgJsonMinify, indent: 'minify' as const },
            ]).map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => {
                  const res = formatJsonTool(jsonInput, action.indent);
                  if (res.ok) {
                    setJsonOutput(res.output);
                    setJsonBytes(res.sizeBytes);
                    setJsonError('');
                  } else {
                    setJsonOutput('');
                    setJsonBytes(null);
                    setJsonError(res.error ?? 'Invalid JSON');
                  }
                }}
                className="min-h-[42px] rounded-xl px-3.5 text-[13px] font-medium transition-colors cursor-pointer touch-manipulation"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {action.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setJsonInput('');
                setJsonOutput('');
                setJsonError('');
                setJsonBytes(null);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 text-[13px] transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.itClear}</span>
            </button>
          </div>

          {jsonError && (
            <p
              className="rounded-xl border px-3 py-2 text-[12.5px]"
              style={{
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {jsonError}
            </p>
          )}

          {jsonOutput && (
            <div
              className="rounded-xl border p-3"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  {t.itProgOutputLabel}
                  {jsonBytes !== null ? ` · ${t.itProgBytesLabel(jsonBytes)}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('json', jsonOutput)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-[12px] cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: copiedId === 'json' ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {copiedId === 'json' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedId === 'json' ? t.copied : t.copy}</span>
                </button>
              </div>
              <pre
                className="max-h-72 overflow-auto text-[12.5px] leading-relaxed whitespace-pre-wrap break-all"
                style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {jsonOutput}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Base64 UTF-8 Tool */}
      {activeTool === 'base64' && (
        <div className="space-y-3">
          <textarea
            value={b64Input}
            onChange={(e) => setB64Input(e.target.value)}
            rows={4}
            placeholder={t.itProgBase64Placeholder}
            aria-label={t.itProgInputLabel}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const res = encodeBase64Utf8(b64Input);
                setB64Output(res.ok ? res.output : '');
                setB64Error(res.ok ? '' : res.error ?? 'Encode error');
              }}
              className="min-h-[42px] rounded-xl px-4 text-[13px] font-medium cursor-pointer touch-manipulation"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              {t.itProgEncode}
            </button>
            <button
              type="button"
              onClick={() => {
                const res = decodeBase64Utf8(b64Input);
                setB64Output(res.ok ? res.output : '');
                setB64Error(res.ok ? '' : res.error ?? 'Decode error');
              }}
              className="min-h-[42px] rounded-xl border px-4 text-[13px] font-medium cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {t.itProgDecode}
            </button>
          </div>
          {b64Error && (
            <p className="text-[12.5px]" style={{ color: 'var(--danger)' }}>
              {b64Error}
            </p>
          )}
          {b64Output && (
            <div
              className="rounded-xl border p-3"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  {t.itProgOutputLabel}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('b64', b64Output)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-[12px] cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: copiedId === 'b64' ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {copiedId === 'b64' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedId === 'b64' ? t.copied : t.copy}</span>
                </button>
              </div>
              <pre
                className="max-h-60 overflow-auto break-all text-[13px] whitespace-pre-wrap"
                style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {b64Output}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* URL Encode / Decode Tool */}
      {activeTool === 'url' && (
        <div className="space-y-3">
          <textarea
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            rows={4}
            placeholder={t.itProgUrlPlaceholder}
            aria-label={t.itProgInputLabel}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const res = encodeUrlTool(urlInput);
                setUrlOutput(res.ok ? res.output : '');
                setUrlError(res.ok ? '' : res.error ?? 'Encode error');
              }}
              className="min-h-[42px] rounded-xl px-4 text-[13px] font-medium cursor-pointer touch-manipulation"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              {t.itProgEncode}
            </button>
            <button
              type="button"
              onClick={() => {
                const res = decodeUrlTool(urlInput);
                setUrlOutput(res.ok ? res.output : '');
                setUrlError(res.ok ? '' : res.error ?? 'Decode error');
              }}
              className="min-h-[42px] rounded-xl border px-4 text-[13px] font-medium cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {t.itProgDecode}
            </button>
          </div>
          {urlError && (
            <p className="text-[12.5px]" style={{ color: 'var(--danger)' }}>
              {urlError}
            </p>
          )}
          {urlOutput && (
            <div
              className="rounded-xl border p-3"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  {t.itProgOutputLabel}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('url', urlOutput)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-[12px] cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: copiedId === 'url' ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {copiedId === 'url' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedId === 'url' ? t.copied : t.copy}</span>
                </button>
              </div>
              <pre
                className="max-h-60 overflow-auto break-all text-[13px] whitespace-pre-wrap"
                style={{
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {urlOutput}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Local JWT Decoder */}
      {activeTool === 'jwt' && (
        <div className="space-y-3">
          <div
            className="flex items-start gap-2 rounded-xl border px-3 py-2 text-[12.5px]"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: '#f59e0b',
              color: '#f59e0b',
            }}
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t.itProgJwtWarning}</span>
          </div>

          <textarea
            value={jwtInput}
            onChange={(e) => setJwtInput(e.target.value)}
            rows={4}
            placeholder={t.itProgJwtPlaceholder}
            aria-label={t.itProgJwtTab}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-[12.5px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
            }}
          />

          {jwtResult && !jwtResult.ok && (
            <p
              className="rounded-xl border px-3 py-2 text-[12.5px]"
              style={{
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
              }}
            >
              {jwtResult.error}
            </p>
          )}

          {jwtResult?.ok && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div
                  className="rounded-xl border px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {t.itProgJwtAlg}
                  </div>
                  <div
                    className="mt-0.5 text-[13px] font-semibold"
                    style={{
                      color: 'var(--accent)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {jwtResult.algorithm ?? '—'}
                  </div>
                </div>
                <div
                  className="rounded-xl border px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {t.itProgJwtIssued}
                  </div>
                  <div
                    className="mt-0.5 break-all text-[12px]"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {jwtResult.issuedAtIso ?? '—'}
                  </div>
                </div>
                <div
                  className="rounded-xl border px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {t.itProgJwtExpires}
                  </div>
                  <div
                    className="mt-0.5 break-all text-[12px]"
                    style={{
                      color:
                        jwtResult.isExpired === true
                          ? 'var(--danger)'
                          : 'var(--text-primary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {jwtResult.expiresAtIso
                      ? `${jwtResult.expiresAtIso} (${jwtResult.isExpired ? t.itProgJwtExpired : t.itProgJwtActive})`
                      : '—'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="mb-1 text-[11.5px] font-medium" style={{ color: 'var(--text-muted)' }}>
                    {t.itProgJwtHeader}
                  </div>
                  <pre
                    className="overflow-auto text-[12px]"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {jwtResult.headerJson}
                  </pre>
                </div>
                <div
                  className="rounded-xl border p-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="mb-1 text-[11.5px] font-medium" style={{ color: 'var(--text-muted)' }}>
                    {t.itProgJwtPayload}
                  </div>
                  <pre
                    className="overflow-auto text-[12px]"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {jwtResult.payloadJson}
                  </pre>
                </div>
              </div>

              <div
                className="rounded-xl border px-3 py-2 text-[12px]"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {t.itProgJwtSignature}: {jwtResult.signaturePreview || '—'}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Regex Tester */}
      {activeTool === 'regex' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto]">
            <input
              type="text"
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
              placeholder={t.itProgRegexPattern}
              aria-label={t.itProgRegexPattern}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="min-h-[44px] w-full rounded-xl border bg-transparent px-3.5 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
              }}
            />

            <div className="flex items-center gap-1" role="group" aria-label={t.itProgRegexFlags}>
              {(['g', 'i', 'm', 's'] as const).map((flag) => {
                const enabled = regexFlags.includes(flag);
                return (
                  <button
                    key={flag}
                    type="button"
                    onClick={() => toggleFlag(flag)}
                    className="h-11 w-10 rounded-xl border text-[13px] font-semibold transition-colors cursor-pointer touch-manipulation"
                    style={{
                      backgroundColor: enabled ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                      borderColor: enabled ? 'var(--accent)' : 'var(--border-subtle)',
                      color: enabled ? 'var(--accent)' : 'var(--text-muted)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {flag}
                  </button>
                );
              })}
            </div>
          </div>

          <textarea
            value={regexSample}
            onChange={(e) => setRegexSample(e.target.value)}
            rows={4}
            placeholder={t.itProgRegexSample}
            aria-label={t.itProgRegexSample}
            className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
            }}
          />

          {!regexResult.ok ? (
            <p
              className="rounded-xl border px-3 py-2 text-[12.5px]"
              style={{
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {regexResult.error}
            </p>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                <span className="font-medium" style={{ color: 'var(--accent)' }}>
                  {t.itProgRegexMatches(regexResult.matches.length)}
                </span>
                {regexResult.truncated && (
                  <span style={{ color: 'var(--text-muted)' }}>
                    {t.itProgRegexTruncated}
                  </span>
                )}
              </div>

              {regexResult.matches.length === 0 ? (
                <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                  {t.itProgRegexNoMatches}
                </p>
              ) : (
                <ul className="max-h-60 space-y-1.5 overflow-y-auto">
                  {regexResult.matches.map((entry, idx) => (
                    <li
                      key={`${entry.index}-${idx}`}
                      className="rounded-xl border px-3 py-2 text-[12.5px]"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="break-all font-medium"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {entry.match || '""'}
                        </span>
                        <span
                          className="shrink-0 text-[11px]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          @{entry.index}
                        </span>
                      </div>
                      {entry.groups.length > 0 && (
                        <div
                          className="mt-1 break-all text-[11.5px]"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          groups: [{entry.groups.map((g) => `"${g}"`).join(', ')}]
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
