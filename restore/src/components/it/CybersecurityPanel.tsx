import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  EyeOff,
  Hash,
  KeyRound,
  Link2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Language } from '../../types/chat';
import type { PasswordAnalysis, UrlFinding } from '../../types/it';
import type { TranslationStrings } from '../../i18n/translations';
import {
  analyzePasswordStrength,
  analyzeUrlSafety,
  shaHashHex,
} from '../../utils/itTools';

interface CybersecurityPanelProps {
  language: Language;
  t: TranslationStrings;
  onAskAi: (prompt: string) => void;
}

export function CybersecurityPanel({
  language,
  t,
  onAskAi,
}: CybersecurityPanelProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [hashInput, setHashInput] = useState('');
  const [hashAlgo, setHashAlgo] = useState<'SHA-256' | 'SHA-512'>('SHA-256');
  const [hashOutput, setHashOutput] = useState('');
  const [hashError, setHashError] = useState('');
  const [hashBusy, setHashBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [urlInput, setUrlInput] = useState('');

  const passwordResult = useMemo(
    () => analyzePasswordStrength(password),
    [password]
  );

  const urlResult = useMemo(() => {
    if (!urlInput.trim()) return null;
    return analyzeUrlSafety(urlInput);
  }, [urlInput]);

  const strengthLabel = (level: PasswordAnalysis['level']): string => {
    if (level === 'very_strong') return t.itStrengthVeryStrong;
    if (level === 'strong') return t.itStrengthStrong;
    if (level === 'fair') return t.itStrengthFair;
    if (level === 'weak') return t.itStrengthWeak;
    return t.itStrengthVeryWeak;
  };

  const strengthColor = (score: PasswordAnalysis['score']): string => {
    if (score >= 4) return 'var(--accent)';
    if (score === 3) return '#22c55e';
    if (score === 2) return '#f59e0b';
    return 'var(--danger)';
  };

  const issueText = (issue: PasswordAnalysis['issues'][number]): string => {
    if (issue === 'short') return t.itIssueShort;
    if (issue === 'missing_variety') return t.itIssueMissingVariety;
    if (issue === 'common_pattern') return t.itIssueCommonPattern;
    if (issue === 'repeated_chars') return t.itIssueRepeatedChars;
    return t.itIssueSequential;
  };

  const findingText = (finding: UrlFinding): string => {
    const detail = finding.detail ? ` (${finding.detail})` : '';
    if (finding.code === 'insecure_http') return t.itUrlFindingInsecureHttp;
    if (finding.code === 'ip_literal_host') return `${t.itUrlFindingIpLiteral}${detail}`;
    if (finding.code === 'punycode_idn') return `${t.itUrlFindingPunycode}${detail}`;
    if (finding.code === 'userinfo_at_trick') return t.itUrlFindingUserinfoAt;
    if (finding.code === 'many_subdomains') return `${t.itUrlFindingManySubdomains}${detail}`;
    if (finding.code === 'suspicious_tld') return `${t.itUrlFindingSuspiciousTld}${detail}`;
    if (finding.code === 'unusual_port') return `${t.itUrlFindingUnusualPort}${detail}`;
    if (finding.code === 'url_shortener') return `${t.itUrlFindingShortener}${detail}`;
    if (finding.code === 'long_query') return `${t.itUrlFindingLongQuery}${detail}`;
    if (finding.code === 'mixed_script_host') return `${t.itUrlFindingMixedScript}${detail}`;
    return `${t.itUrlFindingBrandSubdomain}${detail}`;
  };

  const handleComputeHash = async () => {
    setHashError('');
    if (!hashInput) {
      setHashOutput('');
      return;
    }
    setHashBusy(true);
    try {
      const hex = await shaHashHex(hashInput, hashAlgo);
      setHashOutput(hex);
    } catch (err) {
      setHashOutput('');
      setHashError(err instanceof Error ? err.message : 'Hash computation failed.');
    } finally {
      setHashBusy(false);
    }
  };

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

  const securityPrompt =
    language === 'bn'
      ? 'ফিশিং লিংক চেনার ৫টি সহজ উপায় বাংলায় উদাহরণসহ বলো।'
      : 'Give me 5 practical ways to spot phishing links with short examples.';

  return (
    <div className="space-y-4">
      {/* Password Strength & Entropy */}
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <h2
                className="text-[15px] font-semibold leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.itPasswordTitle}
              </h2>
              <p
                className="mt-0.5 text-[12.5px] leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.itPasswordSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAskAi(securityPrompt)}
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

        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.itPasswordPlaceholder}
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-[44px] w-full rounded-xl border bg-transparent pl-3.5 pr-12 text-[14px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              fontFamily: showPassword ? 'var(--font-mono)' : 'inherit',
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t.itPasswordHide : t.itPasswordShow}
            title={showPassword ? t.itPasswordHide : t.itPasswordShow}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
            style={{ color: 'var(--text-muted)' }}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <p
          className="mt-2 text-[12px]"
          style={{ color: 'var(--text-muted)' }}
        >
          {t.itPasswordPrivacyNote}
        </p>

        {password.length > 0 && (
          <div className="mt-3.5 space-y-3">
            {/* Strength bar */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[13px] font-medium">
                <span style={{ color: strengthColor(passwordResult.score) }}>
                  {strengthLabel(passwordResult.level)}
                </span>
                <span
                  className="text-[12px]"
                  style={{
                    color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {passwordResult.entropyBits} bits
                </span>
              </div>
              <div
                className="grid h-2 grid-cols-5 gap-1 overflow-hidden rounded-full"
                aria-hidden="true"
              >
                {[0, 1, 2, 3, 4].map((idx) => (
                  <span
                    key={idx}
                    className="h-full rounded-full transition-colors"
                    style={{
                      backgroundColor:
                        idx <= passwordResult.score
                          ? strengthColor(passwordResult.score)
                          : 'var(--border-subtle)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: t.itPasswordEntropy, value: `${passwordResult.entropyBits} b` },
                { label: t.itPasswordLength, value: String(passwordResult.length) },
                { label: t.itPasswordPool, value: String(passwordResult.poolSize) },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border px-3 py-2 text-center"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {stat.label}
                  </div>
                  <div
                    className="mt-0.5 text-[13.5px] font-semibold"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Character classes */}
            <div className="grid grid-cols-2 gap-2 text-[12.5px]">
              {[
                { ok: passwordResult.hasLower, label: t.itCheckLower },
                { ok: passwordResult.hasUpper, label: t.itCheckUpper },
                { ok: passwordResult.hasDigit, label: t.itCheckDigit },
                { ok: passwordResult.hasSymbol, label: t.itCheckSymbol },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: item.ok ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  <Check
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: item.ok ? 'var(--accent)' : 'var(--border-strong)' }}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
              ))}
            </div>

            {passwordResult.issues.length > 0 && (
              <ul className="space-y-1.5">
                {passwordResult.issues.map((issue) => (
                  <li
                    key={issue}
                    className="flex items-start gap-2 rounded-xl border px-3 py-2 text-[12.5px]"
                    style={{
                      backgroundColor: 'var(--danger-soft)',
                      borderColor: 'var(--danger)',
                      color: 'var(--danger)',
                    }}
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{issueText(issue)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* SHA-256 / SHA-512 Hash Generator */}
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mb-3 flex items-start gap-2.5">
          <Hash className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
          <div className="min-w-0">
            <h2
              className="text-[15px] font-semibold leading-snug"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.itHashTitle}
            </h2>
            <p
              className="mt-0.5 text-[12.5px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.itHashSubtitle}
            </p>
          </div>
        </div>

        <textarea
          value={hashInput}
          onChange={(e) => setHashInput(e.target.value)}
          rows={2}
          placeholder={t.itHashInputPlaceholder}
          className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <div
            className="grid grid-cols-2 gap-1 rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            {(['SHA-256', 'SHA-512'] as const).map((algo) => (
              <button
                key={algo}
                type="button"
                onClick={() => setHashAlgo(algo)}
                className="min-h-[36px] rounded-lg px-3 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation"
                style={{
                  backgroundColor:
                    hashAlgo === algo ? 'var(--bg-surface-hover)' : 'transparent',
                  color:
                    hashAlgo === algo ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {algo}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void handleComputeHash()}
            disabled={!hashInput || hashBusy}
            className="min-h-[44px] rounded-xl px-4 text-[13.5px] font-medium transition-opacity cursor-pointer touch-manipulation disabled:opacity-45"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            {t.itHashGenerate}
          </button>

          {hashOutput && (
            <button
              type="button"
              onClick={() => void handleCopy('hash', hashOutput)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-[13px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: copiedId === 'hash' ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              {copiedId === 'hash' ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>
          )}
        </div>

        {hashError && (
          <p
            className="mt-2.5 text-[12.5px]"
            style={{ color: 'var(--danger)' }}
          >
            {hashError}
          </p>
        )}

        {hashOutput && (
          <div
            className="mt-3 rounded-xl border px-3.5 py-2.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <code
              className="block break-all text-[12.5px] leading-relaxed"
              style={{
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {hashOutput}
            </code>
          </div>
        )}
      </section>

      {/* URL Safety & Phishing Analyzer */}
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mb-3 flex items-start gap-2.5">
          <Link2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
          <div className="min-w-0">
            <h2
              className="text-[15px] font-semibold leading-snug"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.itUrlTitle}
            </h2>
            <p
              className="mt-0.5 text-[12.5px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.itUrlSubtitle}
            </p>
          </div>
        </div>

        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder={t.itUrlPlaceholder}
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
        <p className="mt-2 text-[12px]" style={{ color: 'var(--text-muted)' }}>
          {t.itUrlNoFetchNote}
        </p>

        {urlResult && (
          <div className="mt-3 space-y-2.5">
            {!urlResult.valid ? (
              <div
                className="rounded-xl border px-3 py-2.5 text-[13px]"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'var(--danger)',
                  color: 'var(--danger)',
                }}
              >
                {urlResult.error}
              </div>
            ) : (
              <>
                <div
                  className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor:
                      urlResult.riskLevel === 'high'
                        ? 'var(--danger)'
                        : urlResult.riskLevel === 'medium'
                          ? '#f59e0b'
                          : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold">
                    {urlResult.riskLevel === 'low' ? (
                      <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                    ) : (
                      <AlertTriangle
                        className="h-4 w-4"
                        style={{
                          color:
                            urlResult.riskLevel === 'high' ? 'var(--danger)' : '#f59e0b',
                        }}
                      />
                    )}
                    <span
                      style={{
                        color:
                          urlResult.riskLevel === 'high'
                            ? 'var(--danger)'
                            : urlResult.riskLevel === 'medium'
                              ? '#f59e0b'
                              : 'var(--accent)',
                      }}
                    >
                      {urlResult.riskLevel === 'high'
                        ? t.itUrlRiskHigh
                        : urlResult.riskLevel === 'medium'
                          ? t.itUrlRiskMedium
                          : t.itUrlRiskLow}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    { label: t.itUrlProtocol, value: urlResult.protocol },
                    { label: t.itUrlHost, value: urlResult.hostname },
                    { label: t.itUrlPath, value: urlResult.pathname || '/' },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="rounded-xl border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {row.label}
                      </div>
                      <div
                        className="mt-0.5 break-all text-[12.5px]"
                        style={{
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>

                {urlResult.findings.length === 0 ? (
                  <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                    {t.itUrlCleanNotice}
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {urlResult.findings.map((finding, idx) => (
                      <li
                        key={`${finding.code}-${idx}`}
                        className="rounded-xl border px-3 py-2 text-[12.5px]"
                        style={{
                          backgroundColor:
                            finding.severity === 'danger'
                              ? 'var(--danger-soft)'
                              : 'var(--bg-canvas)',
                          borderColor:
                            finding.severity === 'danger'
                              ? 'var(--danger)'
                              : finding.severity === 'warning'
                                ? '#f59e0b'
                                : 'var(--border-subtle)',
                          color:
                            finding.severity === 'danger'
                              ? 'var(--danger)'
                              : 'var(--text-primary)',
                        }}
                      >
                        {findingText(finding)}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
