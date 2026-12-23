import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  Monitor,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { Language } from '../../types/chat';
import type {
  SafeCommandPlatform,
  TroubleshootingVerifyStatus,
} from '../../types/it';
import type { TranslationStrings } from '../../i18n/translations';
import {
  SAFE_COMMANDS,
  TROUBLESHOOTING_GUIDES,
} from '../../data/itTroubleshootingData';

interface TroubleshootingPanelProps {
  language: Language;
  t: TranslationStrings;
  onAskAi: (prompt: string) => void;
}

type TsSubTab = 'android' | 'computer' | 'commands';

export function TroubleshootingPanel({
  language,
  t,
  onAskAi,
}: TroubleshootingPanelProps) {
  const [subTab, setSubTab] = useState<TsSubTab>('android');
  const [query, setQuery] = useState('');
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean[]>>({});
  const [verifyMap, setVerifyMap] = useState<Record<string, TroubleshootingVerifyStatus>>({});
  const [cmdFilter, setCmdFilter] = useState<SafeCommandPlatform | 'all'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedGuide = useMemo(
    () => TROUBLESHOOTING_GUIDES.find((g) => g.id === selectedGuideId) ?? null,
    [selectedGuideId]
  );

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TROUBLESHOOTING_GUIDES.filter((guide) => {
      if (guide.platform !== subTab) return false;
      if (!q) return true;
      return (
        guide.title.en.toLowerCase().includes(q) ||
        guide.title.bn.toLowerCase().includes(q) ||
        guide.summary.en.toLowerCase().includes(q) ||
        guide.summary.bn.toLowerCase().includes(q)
      );
    });
  }, [subTab, query]);

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAFE_COMMANDS.filter((cmd) => {
      if (cmdFilter !== 'all' && cmd.platform !== cmdFilter) return false;
      if (!q) return true;
      return (
        cmd.command.toLowerCase().includes(q) ||
        cmd.title.en.toLowerCase().includes(q) ||
        cmd.title.bn.toLowerCase().includes(q) ||
        cmd.description.en.toLowerCase().includes(q) ||
        cmd.description.bn.toLowerCase().includes(q)
      );
    });
  }, [cmdFilter, query]);

  const toggleStep = (guideId: string, stepIndex: number, totalSteps: number) => {
    setCheckedSteps((prev) => {
      const current = prev[guideId]
        ? [...prev[guideId]]
        : Array.from({ length: totalSteps }, () => false);
      current[stepIndex] = !current[stepIndex];
      return { ...prev, [guideId]: current };
    });
  };

  const resetGuideChecks = (guideId: string) => {
    setCheckedSteps((prev) => {
      const next = { ...prev };
      delete next[guideId];
      return next;
    });
    setVerifyMap((prev) => {
      const next = { ...prev };
      delete next[guideId];
      return next;
    });
  };

  const handleCopyCommand = async (id: string, command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      setCopiedId(null);
    }
  };

  if (selectedGuide) {
    const checks =
      checkedSteps[selectedGuide.id] ??
      Array.from({ length: selectedGuide.steps.length }, () => false);
    const doneCount = checks.filter(Boolean).length;
    const verifyStatus = verifyMap[selectedGuide.id] ?? 'unverified';
    const progressPercent = Math.round(
      (doneCount / Math.max(1, selectedGuide.steps.length)) * 100
    );

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelectedGuideId(null)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-[13.5px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>{t.itTsBackToList}</span>
        </button>

        <section
          className="rounded-2xl border p-4 sm:p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-start gap-2.5">
            {selectedGuide.platform === 'android' ? (
              <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            ) : (
              <Monitor className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            )}
            <div className="min-w-0 flex-1">
              <h2
                className="text-[17px] font-semibold leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                {selectedGuide.title[language]}
              </h2>
              <p
                className="mt-1 text-[13px] leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {selectedGuide.summary[language]}
              </p>
            </div>
          </div>

          {/* Likely Causes */}
          <div
            className="mt-4 rounded-xl border p-3.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              className="mb-2 text-[12.5px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.itTsCausesLabel}
            </div>
            <ul className="space-y-1.5 text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {selectedGuide.causes.map((cause, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                  <span>{cause[language]}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive Checklist */}
          <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                {t.itTsStepsLabel}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[12px]" style={{ color: 'var(--accent)' }}>
                  {t.itTsStepsProgress(doneCount, selectedGuide.steps.length)}
                </span>
                {(doneCount > 0 || verifyStatus !== 'unverified') && (
                  <button
                    type="button"
                    onClick={() => resetGuideChecks(selectedGuide.id)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2 text-[11.5px] cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{t.itTsResetChecks}</span>
                  </button>
                )}
              </div>
            </div>

            <div
              className="mb-3 h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--border-subtle)' }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-200"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>

            <div className="space-y-2">
              {selectedGuide.steps.map((step, idx) => {
                const isDone = Boolean(checks[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    role="checkbox"
                    aria-checked={isDone}
                    onClick={() => toggleStep(selectedGuide.id, idx, selectedGuide.steps.length)}
                    className="flex min-h-[48px] w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[13.5px] leading-snug transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                    style={{
                      backgroundColor: isDone ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                      borderColor: isDone ? 'var(--accent)' : 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border"
                      style={{
                        backgroundColor: isDone ? 'var(--accent)' : 'transparent',
                        borderColor: isDone ? 'var(--accent)' : 'var(--border-strong)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      {isDone && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className={isDone ? 'opacity-85' : ''}>{step[language]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Safety Warning */}
          <div
            className="mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12.5px] leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: '#f59e0b',
              color: '#f59e0b',
            }}
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <span className="font-semibold">{t.itTsSafetyLabel}: </span>
              <span>{selectedGuide.safetyWarning[language]}</span>
            </div>
          </div>

          {/* Verification */}
          <div
            className="mt-4 rounded-xl border p-3.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t.itTsVerifyLabel}
            </div>
            <p className="mt-0.5 text-[12.5px]" style={{ color: 'var(--text-muted)' }}>
              {selectedGuide.verifyQuestion[language]}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setVerifyMap((prev) => ({ ...prev, [selectedGuide.id]: 'fixed' }))
                }
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-[13px] font-medium cursor-pointer touch-manipulation"
                style={{
                  backgroundColor:
                    verifyStatus === 'fixed' ? 'var(--accent-soft)' : 'transparent',
                  borderColor:
                    verifyStatus === 'fixed' ? 'var(--accent)' : 'var(--border-subtle)',
                  color:
                    verifyStatus === 'fixed' ? 'var(--accent)' : 'var(--text-primary)',
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.itTsFixedYes}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setVerifyMap((prev) => ({ ...prev, [selectedGuide.id]: 'needs_help' }))
                }
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-[13px] font-medium cursor-pointer touch-manipulation"
                style={{
                  backgroundColor:
                    verifyStatus === 'needs_help' ? 'var(--danger-soft)' : 'transparent',
                  borderColor:
                    verifyStatus === 'needs_help' ? 'var(--danger)' : 'var(--border-subtle)',
                  color:
                    verifyStatus === 'needs_help' ? 'var(--danger)' : 'var(--text-primary)',
                }}
              >
                <HelpCircle className="h-4 w-4" />
                <span>{t.itTsFixedNo}</span>
              </button>
            </div>

            {verifyStatus === 'fixed' && (
              <p className="mt-2.5 text-[12.5px] font-medium" style={{ color: 'var(--accent)' }}>
                {t.itTsFixedMessage}
              </p>
            )}
            {verifyStatus === 'needs_help' && (
              <p className="mt-2.5 text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>
                {t.itTsNeedsHelpMessage}
              </p>
            )}
          </div>

          {/* Ask TAJ AI */}
          <button
            type="button"
            onClick={() => onAskAi(selectedGuide.aiPrompt[language])}
            className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 text-[13.5px] font-medium transition-opacity cursor-pointer touch-manipulation hover:opacity-90"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{t.itAskAiButton}</span>
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h2
          className="text-[16px] font-semibold leading-snug"
          style={{ color: 'var(--text-primary)' }}
        >
          {t.itTsTitle}
        </h2>
        <p
          className="mt-0.5 text-[12.5px] leading-relaxed"
          style={{ color: 'var(--text-muted)' }}
        >
          {t.itTsSubtitle}
        </p>

        {/* Sub-tabs */}
        <div
          className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl p-1"
          style={{ backgroundColor: 'var(--bg-canvas)' }}
          role="tablist"
        >
          {([
            { id: 'android' as const, label: t.itTsAndroidTab, Icon: Smartphone },
            { id: 'computer' as const, label: t.itTsComputerTab, Icon: Monitor },
            { id: 'commands' as const, label: t.itTsCommandsTab, Icon: Terminal },
          ]).map(({ id, label, Icon }) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(id)}
                className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-2 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation"
                style={{
                  backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-muted)',
                }}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.itTsSearchPlaceholder}
            aria-label={t.itTsSearchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border bg-transparent pl-9 pr-3 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {subTab !== 'commands' ? (
          <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {filteredGuides.length === 0 ? (
              <p
                className="col-span-full py-6 text-center text-[13px]"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.itNoMatches}
              </p>
            ) : (
              filteredGuides.map((guide) => {
                const doneCount = (checkedSteps[guide.id] ?? []).filter(Boolean).length;
                const status = verifyMap[guide.id];
                return (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => setSelectedGuideId(guide.id)}
                    className="flex min-h-[76px] flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor:
                        status === 'fixed' ? 'var(--accent)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <span
                        className="text-[13.5px] font-semibold leading-snug"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {guide.title[language]}
                      </span>
                      {status === 'fixed' && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                      )}
                    </div>
                    <p
                      className="mt-1 line-clamp-2 text-[12px] leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {guide.summary[language]}
                    </p>
                    {doneCount > 0 && (
                      <span
                        className="mt-2 text-[11.5px] font-medium"
                        style={{ color: 'var(--accent)' }}
                      >
                        {t.itTsStepsProgress(doneCount, guide.steps.length)}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        ) : (
          <div className="mt-3.5 space-y-3">
            {/* Explicit Manual-Run Safety Notice */}
            <div
              className="flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[12.5px] leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: '#f59e0b',
                color: '#f59e0b',
              }}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <div className="font-semibold">{t.itTsCommandWarningTitle}</div>
                <p className="mt-0.5 opacity-95">{t.itTsCommandWarningBody}</p>
              </div>
            </div>

            {/* Platform filter */}
            <div className="flex flex-wrap gap-1.5">
              {([
                { id: 'all' as const, label: 'All' },
                { id: 'adb' as const, label: 'ADB' },
                { id: 'cmd' as const, label: 'CMD' },
                { id: 'powershell' as const, label: 'PowerShell' },
              ]).map((item) => {
                const active = cmdFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCmdFilter(item.id)}
                    className="min-h-[38px] rounded-xl border px-3 text-[12.5px] font-medium cursor-pointer touch-manipulation"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                      borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent)' : 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {filteredCommands.length === 0 ? (
              <p className="py-5 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
                {t.itNoMatches}
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredCommands.map((cmd) => (
                  <div
                    key={cmd.id}
                    className="rounded-xl border p-3.5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="text-[13.5px] font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {cmd.title[language]}
                      </span>
                      <span
                        className="rounded-md border px-2 py-0.5 text-[10.5px] font-medium uppercase"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--accent)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {cmd.platform}
                      </span>
                    </div>
                    <p
                      className="mt-1 text-[12.5px] leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {cmd.description[language]}
                    </p>

                    <div
                      className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <code
                        className="min-w-0 flex-1 overflow-x-auto text-[12.5px] whitespace-nowrap"
                        style={{
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {cmd.command}
                      </code>
                      <button
                        type="button"
                        onClick={() => void handleCopyCommand(cmd.id, cmd.command)}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11.5px] cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: copiedId === cmd.id ? 'var(--accent)' : 'var(--text-secondary)',
                        }}
                      >
                        {copiedId === cmd.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>{t.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>{t.copy}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p
                      className="mt-2 text-[11.5px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      ⚠ {cmd.caution[language]} · {t.itTsNoAutoRunNote}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
