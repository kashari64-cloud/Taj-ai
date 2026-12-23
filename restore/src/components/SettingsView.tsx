import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Cpu,
  Download,
  Globe,
  Mic,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import type {
  AppSettings,
  FontSize,
  Language,
  LocalAiBackend,
  LocalAiMode,
  ReplyLanguage,
  ResponseStyle,
  RouterProviderStatus,
  RouterStatusResponse,
  SpeechLang,
  ThemeMode,
  ThinkingLevel,
  UsageStatusResponse,
} from '../types/chat';
import type { TranslationStrings } from '../i18n/translations';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
} from '../utils/speech';
import {
  formatVramLabel,
  getLocalCpuModelById,
  getLocalModelById,
  LOCAL_AI_CPU_MODELS,
  LOCAL_AI_MODELS,
  recommendLocalModel,
  type WasmProbeResult,
  type WebGpuProbeResult,
} from '../utils/localAi';
import type { LocalAiEngineStatus, LocalAiProgress } from '../hooks/useLocalAi';

export interface SettingsLocalAiBackendController<TProbe> {
  probe: TProbe | null;
  status: LocalAiEngineStatus;
  progress: LocalAiProgress;
  loadedModelId: string | null;
  cachedModelIds: string[];
  error: string | null;
  errorPhase?: string | null;
  errorIsMemory?: boolean;
  isReady: boolean;
  refreshProbe: () => Promise<TProbe>;
  refreshCacheStatus: () => Promise<string[]>;
  loadModel: (modelId?: string) => Promise<boolean>;
  unloadModel: () => Promise<void>;
  deleteCachedModel: (modelId: string) => Promise<void>;
}

export interface SettingsLocalAiController {
  activeBackend: LocalAiBackend;
  isReady: boolean;
  status: LocalAiEngineStatus;
  progress: LocalAiProgress;
  loadedModelId: string | null;
  cachedModelIds: string[];
  error: string | null;
  webGpuFailed: boolean;
  cpuFallbackRecommended: boolean;
  webgpu: SettingsLocalAiBackendController<WebGpuProbeResult>;
  cpu: SettingsLocalAiBackendController<WasmProbeResult>;
}

interface SettingsViewProps {
  settings: AppSettings;
  conversationCount: number;
  localAi: SettingsLocalAiController;
  t: TranslationStrings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportHistory: () => void;
  onRequestClearAll: () => void;
  onBack: () => void;
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="grid gap-1 rounded-xl p-1"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className="min-h-[38px] rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{
              backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
              color: active ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function SettingsView({
  settings,
  conversationCount,
  localAi,
  t,
  onUpdateSettings,
  onExportHistory,
  onRequestClearAll,
  onBack,
}: SettingsViewProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const [routerStatus, setRouterStatus] = useState<RouterStatusResponse | null>(null);
  const [routerLoading, setRouterLoading] = useState(false);
  const [routerError, setRouterError] = useState(false);
  const [usageStatus, setUsageStatus] = useState<UsageStatusResponse | null>(null);
  const [usageError, setUsageError] = useState(false);

  const loadProviderStatus = useCallback(async () => {
    setRouterLoading(true);
    setRouterError(false);
    setUsageError(false);
    const params = new URLSearchParams({
      maxRequestsPerDay: String(settings.dailyRequestLimit),
      maxDailyTokens: String(settings.dailyTokenLimit),
      maxOutputTokens: String(settings.maxOutputTokens),
    });
    try {
      const [provRes, usageRes] = await Promise.all([
        fetch('/api/providers', { cache: 'no-store' }),
        fetch(`/api/usage?${params.toString()}`, { cache: 'no-store' }),
      ]);
      if (provRes.ok) {
        setRouterStatus((await provRes.json()) as RouterStatusResponse);
      } else {
        setRouterError(true);
      }
      if (usageRes.ok) {
        setUsageStatus((await usageRes.json()) as UsageStatusResponse);
      } else {
        setUsageError(true);
      }
    } catch {
      setRouterError(true);
      setUsageError(true);
    } finally {
      setRouterLoading(false);
    }
  }, [settings.dailyRequestLimit, settings.dailyTokenLimit, settings.maxOutputTokens]);

  useEffect(() => {
    void loadProviderStatus();
  }, [loadProviderStatus]);

  useEffect(() => {
    void localAi.webgpu.refreshCacheStatus();
    void localAi.cpu.refreshCacheStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getRoleLabel = (role: RouterProviderStatus['role']): string => {
    if (role === 'primary') return t.providerPrimaryRole;
    if (role === 'secondary_free') return t.providerSecondaryRole;
    return t.providerLocalRole;
  };

  const getStatusLabel = (status: RouterProviderStatus['status']): string => {
    if (status === 'ready') return t.statusReady;
    if (status === 'cooldown') return t.statusCooldown;
    if (status === 'browser_local') return t.statusBrowserLocal;
    if (status === 'planned') return t.statusPlanned;
    return t.statusUnconfigured;
  };

  const isCpuBackend = settings.localAiBackend === 'cpu';
  const activeRuntimeLabel = isCpuBackend
    ? t.localAiBackendCpu
    : t.localAiBackendWebGpu;
  const activeController = isCpuBackend ? localAi.cpu : localAi.webgpu;

  const selectedWebGpuModel = getLocalModelById(settings.localAiModelId);
  const recommendedWebGpuModel = localAi.webgpu.probe
    ? recommendLocalModel(localAi.webgpu.probe)
    : null;
  const selectedCpuModel = getLocalCpuModelById(settings.localAiCpuModelId);

  const activeSelectedId = isCpuBackend
    ? selectedCpuModel.id
    : selectedWebGpuModel.id;
  const isSelectedCached = activeController.cachedModelIds.includes(activeSelectedId);
  const isSelectedLoaded = activeController.loadedModelId === activeSelectedId;
  const isLocalBusy =
    activeController.status === 'checking' ||
    activeController.status === 'downloading' ||
    activeController.status === 'initializing' ||
    activeController.status === 'generating';
  const isAnyBackendBusy =
    localAi.webgpu.status === 'checking' ||
    localAi.webgpu.status === 'downloading' ||
    localAi.webgpu.status === 'initializing' ||
    localAi.webgpu.status === 'generating' ||
    localAi.cpu.status === 'checking' ||
    localAi.cpu.status === 'downloading' ||
    localAi.cpu.status === 'initializing' ||
    localAi.cpu.status === 'generating';
  const localStatusText =
    activeController.status === 'checking'
      ? t.localAiChecking
      : activeController.status === 'downloading'
        ? t.localAiDownloadingStatus
        : activeController.status === 'initializing'
          ? t.localAiInitializingStatus
          : activeController.status === 'generating'
            ? t.localAiGeneratingStatus
            : activeController.status === 'ready'
              ? `${activeRuntimeLabel} · ${t.localAiReadyStatus}`
              : activeController.status === 'error'
                ? `${activeRuntimeLabel} · ${t.localAiErrorStatus}`
                : activeController.status === 'unsupported'
                  ? `${activeRuntimeLabel} · ${t.unsupportedLabel}`
                  : `${activeRuntimeLabel} · ${t.localAiIdleStatus}`;

  const handleExport = () => {
    onExportHistory();
    setNotice(t.exportedNotice);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const themeOptions: Array<SegmentedOption<ThemeMode>> = [
    { value: 'dark', label: t.themeDark },
    { value: 'light', label: t.themeLight },
  ];

  const fontSizeOptions: Array<SegmentedOption<FontSize>> = [
    { value: 'sm', label: t.fontSizeSmall },
    { value: 'md', label: t.fontSizeMedium },
    { value: 'lg', label: t.fontSizeLarge },
  ];

  const uiLanguageOptions: Array<SegmentedOption<Language>> = [
    { value: 'en', label: 'English' },
    { value: 'bn', label: 'বাংলা' },
  ];

  const replyLanguageOptions: Array<SegmentedOption<ReplyLanguage>> = [
    { value: 'auto', label: t.replyAuto },
    { value: 'en', label: t.replyEnglish },
    { value: 'bn', label: t.replyBengali },
  ];

  const responseStyleOptions: Array<SegmentedOption<ResponseStyle>> = [
    { value: 'concise', label: t.styleConcise },
    { value: 'balanced', label: t.styleBalanced },
    { value: 'detailed', label: t.styleDetailed },
  ];

  const thinkingOptions: Array<SegmentedOption<ThinkingLevel>> = [
    { value: 'low', label: t.thinkingFast },
    { value: 'medium', label: t.thinkingBalanced },
    { value: 'high', label: t.thinkingDeep },
  ];

  return (
    <div className="taj-scroll flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-[720px] pb-10">
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex min-h-[40px] items-center gap-2 rounded-xl px-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.backToChat}</span>
        </button>

        <div className="mb-8">
          <h1
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.settingsTitle}
          </h1>
          <p
            className="mt-1.5 text-[14.5px] leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            {t.settingsSubtitle}
          </p>
        </div>

        <div className="space-y-6">
          {/* Local AI (On-Device — Phase 3) */}
          <section
            id="taj-local-ai-settings"
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <h2
                  className="text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {t.localAiSection}
                </h2>
              </div>
              <span
                className="text-xs font-medium"
                style={{
                  color:
                    activeController.status === 'ready' ||
                    activeController.status === 'generating'
                      ? 'var(--accent)'
                      : activeController.status === 'unsupported' ||
                          activeController.status === 'error'
                        ? 'var(--danger)'
                        : 'var(--text-muted)',
                }}
              >
                {localStatusText}
              </span>
            </div>

            <p
              className="mt-1 text-[12.5px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {isCpuBackend ? t.localAiCpuSubtitle : t.localAiSubtitle}
            </p>

            {/* Backend switcher: Local AI (CPU) vs Local AI (WebGPU) */}
            <div className="mt-3 space-y-1.5">
              <span
                className="block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.localAiBackendLabel}
              </span>
              <SegmentedControl<LocalAiBackend>
                options={[
                  { value: 'cpu', label: t.localAiBackendCpu },
                  { value: 'webgpu', label: t.localAiBackendWebGpu },
                ]}
                value={settings.localAiBackend}
                onChange={(localAiBackend) => onUpdateSettings({ localAiBackend })}
                ariaLabel={t.localAiBackendLabel}
              />
            </div>

            {/* Actionable WebGPU loss fallback notice */}
            {localAi.cpuFallbackRecommended && !isCpuBackend && (
              <div
                role="status"
                className="mt-3 flex flex-col gap-2 rounded-xl border px-3.5 py-3 text-xs leading-relaxed sm:flex-row sm:items-center sm:justify-between"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <p className="m-0 flex-1">{t.localAiCpuRecommendedNote}</p>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      localAiBackend: 'cpu',
                      localAiMode: 'prefer_local',
                    })
                  }
                  className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-lg px-3 text-xs font-medium whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  {t.localAiSwitchToCpu}
                </button>
              </div>
            )}

            {/* Compatibility & device profile metadata */}
            <div
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="m-0">
                  {t.localAiCpuRuntimeLabel}:{' '}
                  <span
                    className="font-medium"
                    style={{
                      color: localAi.cpu.probe?.supported
                        ? 'var(--accent)'
                        : localAi.cpu.probe
                          ? 'var(--danger)'
                          : 'var(--text-primary)',
                    }}
                  >
                    {localAi.cpu.probe
                      ? localAi.cpu.probe.supported
                        ? `${t.supportedLabel} (${localAi.cpu.probe.numThreads === 1 ? 'single-thread' : `${localAi.cpu.probe.numThreads} threads`})`
                        : t.unsupportedLabel
                      : t.localAiChecking}
                  </span>
                  {localAi.cpu.probe && (
                    <>
                      {' · '}
                      {t.localAiMemoryLabel}:{' '}
                      {localAi.cpu.probe.isAndroid ? 'Android' : 'Desktop'}
                      {localAi.cpu.probe.deviceMemoryGB !== null
                        ? ` · ~${localAi.cpu.probe.deviceMemoryGB} GB RAM`
                        : ''}
                    </>
                  )}
                </p>
                <p className="m-0">
                  {t.localAiWebGpuLabel}:{' '}
                  <span
                    className="font-medium"
                    style={{
                      color: localAi.webGpuFailed
                        ? 'var(--danger)'
                        : localAi.webgpu.probe?.supported
                          ? 'var(--accent)'
                          : localAi.webgpu.probe
                            ? 'var(--danger)'
                            : 'var(--text-primary)',
                    }}
                  >
                    {localAi.webGpuFailed
                      ? t.unsupportedLabel
                      : localAi.webgpu.probe
                        ? localAi.webgpu.probe.supported
                          ? `${t.supportedLabel}${localAi.webgpu.probe.hasShaderF16 ? ' (FP16)' : ' (FP32 only)'}`
                          : t.unsupportedLabel
                        : t.localAiChecking}
                  </span>
                </p>
                {localAi.webgpu.probe &&
                  (localAi.webgpu.probe.maxBufferSizeMB ||
                    localAi.webgpu.probe.maxStorageBufferBindingSizeMB ||
                    localAi.webgpu.probe.adapterLabel) && (
                    <p
                      className="m-0 text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {[
                        localAi.webgpu.probe.maxBufferSizeMB
                          ? `Buffer: ${localAi.webgpu.probe.maxBufferSizeMB} MB`
                          : null,
                        localAi.webgpu.probe.maxStorageBufferBindingSizeMB
                          ? `Storage binding: ${localAi.webgpu.probe.maxStorageBufferBindingSizeMB} MB`
                          : null,
                        localAi.webgpu.probe.adapterLabel || null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                {isCpuBackend &&
                  localAi.cpu.probe &&
                  !localAi.cpu.probe.supported &&
                  localAi.cpu.probe.reason && (
                    <p className="m-0" style={{ color: 'var(--danger)' }}>
                      {localAi.cpu.probe.reason}
                    </p>
                  )}
                {!isCpuBackend &&
                  localAi.webgpu.probe &&
                  !localAi.webgpu.probe.supported &&
                  localAi.webgpu.probe.reason && (
                    <p className="m-0" style={{ color: 'var(--danger)' }}>
                      {localAi.webgpu.probe.reason}
                    </p>
                  )}
                {!isCpuBackend &&
                  localAi.webgpu.probe?.supported &&
                  !localAi.webgpu.probe.hasShaderF16 && (
                    <p className="m-0" style={{ color: 'var(--accent)' }}>
                      {t.localAiNeedsF32Note}
                    </p>
                  )}
              </div>
              <button
                type="button"
                onClick={() => {
                  void localAi.webgpu.refreshProbe();
                  void localAi.webgpu.refreshCacheStatus();
                  void localAi.cpu.refreshProbe();
                  void localAi.cpu.refreshCacheStatus();
                }}
                disabled={isAnyBackendBusy}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t.refreshStatus}</span>
              </button>
            </div>

            {/* Routing mode */}
            <div
              className="mt-4 flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {t.localAiModeLabel}
              </span>
              <div className="w-full sm:w-80">
                <SegmentedControl<LocalAiMode>
                  options={[
                    { value: 'fallback', label: t.localAiModeFallback },
                    { value: 'prefer_local', label: t.localAiModePreferLocal },
                  ]}
                  value={settings.localAiMode}
                  onChange={(localAiMode) => onUpdateSettings({ localAiMode })}
                  ariaLabel={t.localAiModeLabel}
                />
              </div>
            </div>

            {/* Model selector */}
            <div className="mt-4 space-y-2">
              <span
                className="block text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.localAiModelLabel} ({activeRuntimeLabel})
              </span>
              {isCpuBackend ? (
                <div className="space-y-1.5">
                  {LOCAL_AI_CPU_MODELS.map((model) => {
                    const selected = model.id === selectedCpuModel.id;
                    const cached = localAi.cpu.cachedModelIds.includes(model.id);
                    const loaded = localAi.cpu.loadedModelId === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        disabled={isLocalBusy}
                        onClick={() => onUpdateSettings({ localAiCpuModelId: model.id })}
                        className="flex w-full flex-col gap-0.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                        style={{
                          backgroundColor: selected
                            ? 'var(--bg-canvas)'
                            : 'transparent',
                          borderColor: selected
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                        }}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            className="text-[13.5px] font-medium"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {model.label}
                          </span>
                          <span
                            className="text-[11.5px] tabular-nums"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {formatVramLabel(model.sizeMB)} · {model.recommendedRamGB} GB RAM
                            {model.recommendedForBengali ? ` · ${t.localAiRecommended}` : ''}
                            {loaded
                              ? ` · ${t.localAiLoaded}`
                              : cached
                                ? ` · ${t.localAiCached}`
                                : ''}
                          </span>
                        </div>
                        <p
                          className="m-0 text-xs leading-relaxed"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {model.summary[settings.uiLanguage]}{' '}
                          {model.supportsBengaliNote[settings.uiLanguage]}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {LOCAL_AI_MODELS.map((model) => {
                    const selected = model.id === selectedWebGpuModel.id;
                    const cached = localAi.webgpu.cachedModelIds.includes(model.id);
                    const loaded = localAi.webgpu.loadedModelId === model.id;
                    const isRec = recommendedWebGpuModel?.id === model.id;
                    const incompatibleF16 =
                      Boolean(localAi.webgpu.probe?.supported) &&
                      model.requiresShaderF16 &&
                      !localAi.webgpu.probe?.hasShaderF16;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        disabled={isLocalBusy}
                        onClick={() => onUpdateSettings({ localAiModelId: model.id })}
                        className="flex w-full flex-col gap-0.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                        style={{
                          backgroundColor: selected
                            ? 'var(--bg-canvas)'
                            : 'transparent',
                          borderColor: selected
                            ? 'var(--accent)'
                            : 'var(--border-subtle)',
                        }}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            className="text-[13.5px] font-medium"
                            style={{
                              color: incompatibleF16
                                ? 'var(--text-muted)'
                                : 'var(--text-primary)',
                            }}
                          >
                            {model.label}
                          </span>
                          <span
                            className="text-[11.5px] tabular-nums"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {formatVramLabel(model.vramMB)} VRAM · {model.recommendedRamGB} GB RAM
                            {isRec ? ` · ${t.localAiRecommended}` : ''}
                            {loaded
                              ? ` · ${t.localAiLoaded}`
                              : cached
                                ? ` · ${t.localAiCached}`
                                : ''}
                          </span>
                        </div>
                        <p
                          className="m-0 text-xs leading-relaxed"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {model.summary[settings.uiLanguage]}{' '}
                          {model.supportsBengaliNote[settings.uiLanguage]}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Download / Initializing progress bar */}
            {(activeController.status === 'downloading' ||
              activeController.status === 'initializing' ||
              activeController.status === 'checking') && (
              <div className="mt-4 space-y-1.5" role="status" aria-live="polite">
                <div
                  className="h-2 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--bg-canvas)' }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(4, Math.round(activeController.progress.value * 100))}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
                <p
                  className="m-0 text-xs tabular-nums break-words"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {activeController.status === 'initializing'
                    ? t.localAiInitializingStatus
                    : `${Math.round(activeController.progress.value * 100)}%`}{' '}
                  · {activeController.progress.text}
                </p>
              </div>
            )}

            {activeController.error && (
              <div
                role="alert"
                className="mt-3 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed break-words"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--danger)',
                }}
              >
                <p className="m-0 font-medium">{t.localAiErrorStatus}</p>
                <p className="m-0 mt-1" style={{ color: 'var(--text-primary)' }}>
                  {activeController.error}
                </p>
                {isCpuBackend &&
                  activeController.errorIsMemory &&
                  selectedCpuModel.dtype === 'q8' && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <p className="m-0 text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                        {t.localAiMemoryFallbackHint}
                      </p>
                      <button
                        type="button"
                        disabled={isLocalBusy}
                        onClick={() => {
                          const q4Id = LOCAL_AI_CPU_MODELS.find((m) => m.dtype === 'q4')?.id;
                          if (q4Id) {
                            onUpdateSettings({ localAiCpuModelId: q4Id });
                            void localAi.cpu.loadModel(q4Id);
                          }
                        }}
                        className="inline-flex min-h-[34px] items-center rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-45"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--accent)',
                        }}
                      >
                        {t.localAiTryQ4Button}
                      </button>
                    </div>
                  )}
              </div>
            )}

            {/* Explicit user controls — always visible so users can locate every action */}
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                disabled={
                  isLocalBusy ||
                  isSelectedLoaded ||
                  activeController.probe?.supported === false
                }
                onClick={() => void activeController.loadModel(activeSelectedId)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {activeController.status === 'error' ? (
                  <RefreshCw className="h-4 w-4" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>
                  {isSelectedLoaded
                    ? t.localAiLoaded
                    : activeController.status === 'initializing'
                      ? t.localAiInitializingStatus
                      : activeController.status === 'error'
                        ? t.localAiRetryLoad
                        : isSelectedCached
                          ? t.localAiLoadCached
                          : t.localAiDownloadLoad}
                </span>
              </button>

              <button
                type="button"
                disabled={
                  !activeController.loadedModelId ||
                  activeController.status === 'generating'
                }
                onClick={() => void activeController.unloadModel()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <span>{t.localAiUnload}</span>
              </button>

              <button
                type="button"
                disabled={!isSelectedCached || isLocalBusy}
                onClick={() =>
                  void activeController.deleteCachedModel(activeSelectedId)
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--danger-soft)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--danger)',
                }}
              >
                <Trash2 className="h-4 w-4" />
                <span>{t.localAiDeleteCache}</span>
              </button>
            </div>

            <div
              className="mt-3 space-y-1 text-[11.5px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              <p className="m-0">{t.localAiNoAutoDownloadNote}</p>
              <p className="m-0">
                {t.localAiTextOnlyNote} {t.localAiImageStaysCloudNote}
              </p>
              <p className="m-0">
                {isCpuBackend ? t.localAiCpuMemoryTip : t.localAiLowMemoryTip}
              </p>
            </div>
          </section>

          {/* Appearance */}
          <section
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2
              className="mb-4 text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.appearanceSection}
            </h2>

            <div className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span
                  className="inline-flex items-center gap-2 text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {settings.theme === 'dark' ? (
                    <Moon className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                  ) : (
                    <Sun className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                  )}
                  <span>{t.themeLabel}</span>
                </span>
                <div className="w-full sm:w-56">
                  <SegmentedControl
                    options={themeOptions}
                    value={settings.theme}
                    onChange={(theme) => onUpdateSettings({ theme })}
                    ariaLabel={t.themeLabel}
                  />
                </div>
              </div>

              <div
                className="border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span
                    className="text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.fontSizeLabel}
                  </span>
                  <div className="w-full sm:w-72">
                    <SegmentedControl
                      options={fontSizeOptions}
                      value={settings.fontSize}
                      onChange={(fontSize) => onUpdateSettings({ fontSize })}
                      ariaLabel={t.fontSizeLabel}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Language */}
          <section
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2
              className="mb-4 text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.languageSection}
            </h2>

            <div className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span
                  className="text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.uiLanguageLabel}
                </span>
                <div className="w-full sm:w-56">
                  <SegmentedControl
                    options={uiLanguageOptions}
                    value={settings.uiLanguage}
                    onChange={(uiLanguage) => onUpdateSettings({ uiLanguage })}
                    ariaLabel={t.uiLanguageLabel}
                  />
                </div>
              </div>

              <div
                className="border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span
                    className="text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.replyLanguageLabel}
                  </span>
                  <div className="w-full sm:w-80">
                    <SegmentedControl
                      options={replyLanguageOptions}
                      value={settings.replyLanguage}
                      onChange={(replyLanguage) =>
                        onUpdateSettings({ replyLanguage })
                      }
                      ariaLabel={t.replyLanguageLabel}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Assistant Behavior */}
          <section
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2
              className="mb-4 text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.behaviorSection}
            </h2>

            <div className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span
                  className="text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.responseStyleLabel}
                </span>
                <div className="w-full sm:w-80">
                  <SegmentedControl
                    options={responseStyleOptions}
                    value={settings.responseStyle}
                    onChange={(responseStyle) =>
                      onUpdateSettings({ responseStyle })
                    }
                    ariaLabel={t.responseStyleLabel}
                  />
                </div>
              </div>

              <div
                className="border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span
                    className="text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.thinkingDepthLabel}
                  </span>
                  <div className="w-full sm:w-80">
                    <SegmentedControl
                      options={thinkingOptions}
                      value={settings.thinkingLevel}
                      onChange={(thinkingLevel) =>
                        onUpdateSettings({ thinkingLevel })
                      }
                      ariaLabel={t.thinkingDepthLabel}
                    />
                  </div>
                </div>
              </div>

              <div
                className="border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 pr-2">
                    <span
                      className="inline-flex items-center gap-2 text-sm"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <Globe className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                      <span>{t.webSearchLabel}</span>
                    </span>
                    <p
                      className="mt-1 text-[12.5px] leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {t.webSearchHint}
                    </p>
                  </div>
                  <div className="w-full shrink-0 sm:w-44">
                    <SegmentedControl
                      options={[
                        { value: 'on', label: t.webSearchOn },
                        { value: 'off', label: t.webSearchOff },
                      ]}
                      value={settings.webSearchEnabled ? 'on' : 'off'}
                      onChange={(next) =>
                        onUpdateSettings({ webSearchEnabled: next === 'on' })
                      }
                      ariaLabel={t.webSearchLabel}
                    />
                  </div>
                </div>
              </div>

              <div
                className="border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <label
                  htmlFor="taj-custom-instructions"
                  className="block text-sm font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.customInstructionsLabel}
                </label>
                <p
                  className="mt-1 text-[13px] leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.customInstructionsHint}
                </p>
                <textarea
                  id="taj-custom-instructions"
                  value={settings.customInstructions}
                  onChange={(e) =>
                    onUpdateSettings({
                      customInstructions: e.target.value.slice(0, 1500),
                    })
                  }
                  placeholder={t.customInstructionsPlaceholder}
                  rows={3}
                  className="mt-2.5 w-full resize-y rounded-xl border bg-transparent p-3 text-sm leading-relaxed outline-none transition-colors focus:border-[var(--border-strong)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <div
                  className="mt-1.5 flex items-center justify-between text-xs tabular-nums"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <span>{t.savedAutoNotice}</span>
                  <span>{settings.customInstructions.length} / 1500</span>
                </div>
              </div>
            </div>
          </section>

          {/* Voice Assistant */}
          <section
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="mb-4 flex items-center gap-2">
              <Mic className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
              <h2
                className="text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.voiceSection}
              </h2>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span
                  className="text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.speechLangLabel}
                </span>
                <div className="w-full sm:w-80">
                  <SegmentedControl<SpeechLang>
                    options={[
                      { value: 'auto', label: t.speechLangAuto },
                      { value: 'en-US', label: t.speechLangEn },
                      { value: 'bn-BD', label: t.speechLangBn },
                    ]}
                    value={settings.speechLang}
                    onChange={(speechLang) => onUpdateSettings({ speechLang })}
                    ariaLabel={t.speechLangLabel}
                  />
                </div>
              </div>

              <div
                className="border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span
                    className="text-sm"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.speechRateLabel}
                  </span>
                  <div className="w-full sm:w-72">
                    <SegmentedControl
                      options={[
                        { value: '0.85', label: t.speedSlow },
                        { value: '1', label: t.speedNormal },
                        { value: '1.2', label: t.speedFast },
                      ]}
                      value={
                        settings.speechRate <= 0.9
                          ? '0.85'
                          : settings.speechRate >= 1.1
                            ? '1.2'
                            : '1'
                      }
                      onChange={(next) =>
                        onUpdateSettings({ speechRate: Number(next) })
                      }
                      ariaLabel={t.speechRateLabel}
                    />
                  </div>
                </div>
              </div>

              <div
                className="border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 pr-2">
                    <span
                      className="text-sm"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.autoReadLabel}
                    </span>
                    <p
                      className="mt-1 text-[12.5px] leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {t.autoReadHint}
                    </p>
                  </div>
                  <div className="w-full shrink-0 sm:w-44">
                    <SegmentedControl
                      options={[
                        { value: 'on', label: t.autoReadOn },
                        { value: 'off', label: t.autoReadOff },
                      ]}
                      value={settings.autoReadReplies ? 'on' : 'off'}
                      onChange={(next) =>
                        onUpdateSettings({ autoReadReplies: next === 'on' })
                      }
                      ariaLabel={t.autoReadLabel}
                    />
                  </div>
                </div>
              </div>

              <div
                className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-3.5 text-xs"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                <span>
                  {t.recognitionLabel}:{' '}
                  {isSpeechRecognitionSupported()
                    ? t.supportedLabel
                    : t.unsupportedLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.synthesisLabel}:{' '}
                  {isSpeechSynthesisSupported()
                    ? t.supportedLabel
                    : t.unsupportedLabel}
                </span>
              </div>
            </div>
          </section>

          {/* AI Providers & Routing (Phase 1) */}
          <section
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <h2
                    className="text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {t.providersSection}
                  </h2>
                </div>
                <p
                  className="mt-1 text-[12.5px] leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.providersSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadProviderStatus()}
                disabled={routerLoading}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${routerLoading ? 'animate-spin' : ''}`} />
                <span>{t.refreshStatus}</span>
              </button>
            </div>

            {routerError && (
              <p
                role="alert"
                className="mt-3 text-xs leading-relaxed"
                style={{ color: 'var(--danger)' }}
              >
                {t.providersLoadError}
              </p>
            )}

            {routerStatus && (
              <div className="mt-4 space-y-3">
                <p
                  className="rounded-xl border px-3.5 py-2.5 text-[12.5px] leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    {t.zeroBillingActive}.
                  </span>{' '}
                  {t.zeroBillingNote}
                </p>

                <div
                  className="divide-y"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {routerStatus.providers.map((provider) => (
                    <div
                      key={provider.id}
                      className="py-3 first:pt-1 last:pb-0"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <span
                          className="text-sm font-medium"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {provider.label}
                        </span>
                        <span
                          className="text-xs tabular-nums"
                          style={{
                            color:
                              provider.status === 'ready'
                                ? 'var(--accent)'
                                : 'var(--text-muted)',
                          }}
                        >
                          {getRoleLabel(provider.role)} · {getStatusLabel(provider.status)}
                        </span>
                      </div>
                      <p
                        className="mt-0.5 text-xs leading-relaxed"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {provider.model || t.providerNoModel}
                      </p>
                      <p
                        className="mt-1 text-xs leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {provider.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Cost Protection & Usage (Phase 2) */}
          <section
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2
                  className="text-sm font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {t.costSection}
                </h2>
                <p
                  className="mt-1 text-[12.5px] leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.costSubtitle}
                </p>
              </div>
              {usageStatus && (
                <span
                  className="text-xs font-medium tabular-nums"
                  style={{
                    color:
                      usageStatus.budgetState === 'exhausted'
                        ? 'var(--danger)'
                        : usageStatus.budgetState === 'warning'
                          ? 'var(--accent)'
                          : 'var(--text-muted)',
                  }}
                >
                  {usageStatus.budgetState === 'exhausted'
                    ? t.budgetStateExhausted
                    : usageStatus.budgetState === 'warning'
                      ? t.budgetStateWarning
                      : t.budgetStateOk}
                </span>
              )}
            </div>

            <p
              className="mt-3 text-[12.5px] leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.costPolicySummary}
            </p>

            {usageError && (
              <p
                role="alert"
                className="mt-3 text-xs leading-relaxed"
                style={{ color: 'var(--danger)' }}
              >
                {t.usageLoadError}
              </p>
            )}

            {usageStatus && (
              <div className="mt-4 space-y-4">
                {/* Requests & Tokens progress meters */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div
                    className="rounded-xl border p-3"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {t.requestsTodayLabel}
                      </span>
                      <span
                        className="font-medium tabular-nums"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {usageStatus.current.requestsToday} / {usageStatus.limits.maxRequestsPerDay}
                      </span>
                    </div>
                    <div
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--bg-surface-hover)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (usageStatus.current.requestsToday /
                                Math.max(1, usageStatus.limits.maxRequestsPerDay)) *
                                100
                            )
                          )}%`,
                          backgroundColor:
                            usageStatus.current.requestsToday >= usageStatus.limits.maxRequestsPerDay
                              ? 'var(--danger)'
                              : 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="rounded-xl border p-3"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {t.tokensTodayLabel}
                      </span>
                      <span
                        className="font-medium tabular-nums"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {usageStatus.current.tokensTodayTotal.toLocaleString()} /{' '}
                        {usageStatus.limits.maxDailyTokens.toLocaleString()}
                      </span>
                    </div>
                    <div
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--bg-surface-hover)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (usageStatus.current.tokensTodayTotal /
                                Math.max(1, usageStatus.limits.maxDailyTokens)) *
                                100
                            )
                          )}%`,
                          backgroundColor:
                            usageStatus.current.tokensTodayTotal >=
                            usageStatus.limits.maxDailyTokens
                              ? 'var(--danger)'
                              : 'var(--accent)',
                        }}
                      />
                    </div>
                    <p
                      className="mt-1.5 text-[11px] tabular-nums"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {usageStatus.current.reportedTokensToday.toLocaleString()} {t.reportedLabel} ·{' '}
                      {usageStatus.current.estimatedTokensToday.toLocaleString()} {t.estimatedLabel}
                    </p>
                  </div>
                </div>

                {/* Protection & error counters */}
                <p
                  className="text-xs leading-relaxed tabular-nums"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.quotaErrorsLabel}:{' '}
                  {usageStatus.providers.reduce((sum, p) => sum + p.quotaErrors429, 0) +
                    usageStatus.current.searchQuotaErrors429}{' '}
                  · {t.duplicatesBlockedLabel}: {usageStatus.current.duplicatesPrevented} ·{' '}
                  {t.retryLoopsBlockedLabel}: {usageStatus.current.retryLoopsBlocked}
                </p>

                {/* Active quota warnings */}
                {usageStatus.warnings.length > 0 && (
                  <div
                    role="status"
                    className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <p
                      className="m-0 mb-1 font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {t.quotaWarningsTitle}
                    </p>
                    <ul className="space-y-1">
                      {usageStatus.warnings.map((w, idx) => (
                        <li key={`${w.code}-${idx}`}>{w.message}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* User-configurable tighter limits */}
                <div
                  className="space-y-3 border-t pt-4"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {t.dailyRequestLimitLabel}
                    </span>
                    <div className="w-full sm:w-64">
                      <SegmentedControl
                        options={[
                          { value: '30', label: '30' },
                          { value: '60', label: '60' },
                          { value: '120', label: '120' },
                        ]}
                        value={
                          settings.dailyRequestLimit <= 30
                            ? '30'
                            : settings.dailyRequestLimit <= 60
                              ? '60'
                              : '120'
                        }
                        onChange={(next) =>
                          onUpdateSettings({ dailyRequestLimit: Number(next) })
                        }
                        ariaLabel={t.dailyRequestLimitLabel}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {t.dailyTokenLimitLabel}
                    </span>
                    <div className="w-full sm:w-64">
                      <SegmentedControl
                        options={[
                          { value: '30000', label: '30k' },
                          { value: '60000', label: '60k' },
                          { value: '120000', label: '120k' },
                        ]}
                        value={
                          settings.dailyTokenLimit <= 30000
                            ? '30000'
                            : settings.dailyTokenLimit <= 60000
                              ? '60000'
                              : '120000'
                        }
                        onChange={(next) =>
                          onUpdateSettings({ dailyTokenLimit: Number(next) })
                        }
                        ariaLabel={t.dailyTokenLimitLabel}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {t.maxReplyLengthLabel}
                    </span>
                    <div className="w-full sm:w-64">
                      <SegmentedControl
                        options={[
                          { value: '256', label: '256' },
                          { value: '512', label: '512' },
                          { value: '1024', label: '1024' },
                        ]}
                        value={
                          settings.maxOutputTokens <= 256
                            ? '256'
                            : settings.maxOutputTokens <= 512
                              ? '512'
                              : '1024'
                        }
                        onChange={(next) =>
                          onUpdateSettings({ maxOutputTokens: Number(next) })
                        }
                        ariaLabel={t.maxReplyLengthLabel}
                      />
                    </div>
                  </div>

                  <p
                    className="text-[11.5px] leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {t.limitNote} {usageStatus.resetNote}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Data & Privacy */}
          <section
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                className="text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.dataSection}
              </h2>
              <span
                className="text-xs tabular-nums"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.conversationsCount(conversationCount)}
              </span>
            </div>
            <p
              className="mt-2 text-[13.5px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.localStorageNote}
            </p>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleExport}
                disabled={conversationCount === 0}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <Download className="h-4 w-4" />
                <span>{t.exportHistory}</span>
              </button>

              <button
                type="button"
                onClick={onRequestClearAll}
                disabled={conversationCount === 0}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--danger-soft)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--danger)',
                }}
              >
                <Trash2 className="h-4 w-4" />
                <span>{t.clearAllHistory}</span>
              </button>
            </div>

            {notice && (
              <p
                role="status"
                className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium"
                style={{ color: 'var(--accent)' }}
              >
                <Check className="h-4 w-4" />
                <span>{notice}</span>
              </p>
            )}
          </section>

          {/* About */}
          <section
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2
              className="text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.aboutSection}
            </h2>
            <p
              className="mt-2 text-[13.5px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.aboutDescription}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
