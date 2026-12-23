import type { InitProgressReport, MLCEngineInterface } from '@mlc-ai/web-llm';
import {
  buildLocalAiMessages,
  getLocalAiMaxOutputTokens,
  getLocalAiPromptMaxChars,
  getLocalModelById,
  getRecommendedContextWindow,
  isDisposedEngineError,
  isOutOfMemoryError,
  isWebGpuDeviceLostError,
  LOCAL_AI_MODELS,
  probeWebGpuSupport,
  type WebGpuProbeResult,
} from './localAi';

export type LocalAiEngineStatus =
  | 'idle'
  | 'checking'
  | 'downloading'
  | 'initializing'
  | 'ready'
  | 'generating'
  | 'error'
  | 'unsupported';

export interface LocalAiProgress {
  value: number; // 0..1
  text: string;
}

export interface LocalAiGenerateParams {
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  replyLanguage: 'auto' | 'en' | 'bn';
  responseStyle: 'concise' | 'balanced' | 'detailed';
  customInstructions: string;
  maxTokens: number;
  signal: AbortSignal;
  onDelta: (text: string) => void;
}

export interface LocalAiSnapshot {
  probe: WebGpuProbeResult | null;
  status: LocalAiEngineStatus;
  progress: LocalAiProgress;
  loadedModelId: string | null;
  cachedModelIds: string[];
  error: string | null;
  isReady: boolean;
  webGpuFailed: boolean;
  cpuFallbackRecommended: boolean;
}

export interface LocalAiRuntimeAdapter {
  createEngine: (
    modelId: string,
    opts: {
      logLevel: 'SILENT' | 'WARN' | 'ERROR';
      initProgressCallback: (report: InitProgressReport) => void;
    },
    chatOpts: { context_window_size: number }
  ) => Promise<MLCEngineInterface>;
  hasModelInCache: (modelId: string) => Promise<boolean>;
  deleteModelAllInfoInCache: (modelId: string) => Promise<void>;
  probeWebGpu: () => Promise<WebGpuProbeResult>;
}

interface ActiveEngineRecord {
  engine: MLCEngineInterface;
  modelId: string;
  contextWindow: number;
  disposed: boolean;
  originalUnload: (() => Promise<void>) | null;
  gpuLostInfo: string | null;
  lastGpuError: string | null;
  gpuErrorListener: ((ev: Event) => void) | null;
  gpuDevice: {
    removeEventListener?: (type: string, listener: (ev: Event) => void) => void;
  } | null;
}

interface ActiveGenerationRecord {
  abortController: AbortController;
  interrupted: boolean;
  done: Promise<void>;
}

function createDefaultRuntimeAdapter(): LocalAiRuntimeAdapter {
  return {
    createEngine: async (modelId, opts, chatOpts) => {
      const webllm = await import('@mlc-ai/web-llm');
      return webllm.CreateMLCEngine(modelId, opts, chatOpts);
    },
    hasModelInCache: async (modelId) => {
      const webllm = await import('@mlc-ai/web-llm');
      return webllm.hasModelInCache(modelId);
    },
    deleteModelAllInfoInCache: async (modelId) => {
      const webllm = await import('@mlc-ai/web-llm');
      await webllm.deleteModelAllInfoInCache(modelId);
    },
    probeWebGpu: probeWebGpuSupport,
  };
}

/**
 * Checks whether an MLCEngine instance still has an active, non-disposed pipeline
 * for the expected modelId. Safely tolerates WebLLM internal field changes.
 */
function hasActivePipeline(engine: MLCEngineInterface, modelId: string): boolean {
  try {
    const maybeInternal = engine as unknown as {
      loadedModelIdToPipeline?: Map<string, unknown>;
    };
    if (maybeInternal.loadedModelIdToPipeline instanceof Map) {
      return maybeInternal.loadedModelIdToPipeline.has(modelId);
    }
  } catch {
    // Ignore introspection errors and rely on manager's disposed flag.
  }
  return true;
}

interface MaybeGpuDeviceLike {
  lost?: Promise<{ reason?: string; message?: string }>;
  addEventListener?: (type: string, listener: (ev: Event) => void) => void;
  removeEventListener?: (type: string, listener: (ev: Event) => void) => void;
}

function getUnderlyingGpuDevice(
  engine: MLCEngineInterface,
  modelId: string
): MaybeGpuDeviceLike | null {
  try {
    const internal = engine as unknown as {
      loadedModelIdToPipeline?: Map<
        string,
        { tvm?: { lib?: { webGPUContext?: { device?: MaybeGpuDeviceLike } } } }
      >;
    };
    const pipeline = internal.loadedModelIdToPipeline?.get(modelId);
    const device = pipeline?.tvm?.lib?.webGPUContext?.device;
    if (device && typeof device === 'object') {
      return device;
    }
  } catch {
    // Safe defensive access only.
  }
  return null;
}

function formatLoadErrorMessage(err: unknown): string {
  const raw =
    err instanceof Error ? err.message : 'Failed to load Local AI model on this device.';
  if (isOutOfMemoryError(err)) {
    return 'Not enough device memory to run this model. Try SmolLM2 360M or close other apps.';
  }
  if (isWebGpuDeviceLostError(err)) {
    return `WebGPU lost the graphics device while loading (${raw.slice(0, 120)}). Close other tabs/apps or try a smaller model.`;
  }
  if (isDisposedEngineError(err)) {
    return 'The graphics device reset while loading Local AI. Tap Load model to try again.';
  }
  return raw.slice(0, 220);
}

function formatDeviceLostDiagnostic(params: {
  err: unknown;
  modelId: string;
  contextWindow: number;
  gpuLostInfo: string | null;
  lastGpuError: string | null;
  probe: WebGpuProbeResult | null;
}): string {
  const model = getLocalModelById(params.modelId);
  const raw =
    params.err instanceof Error ? params.err.message : String(params.err ?? 'WebGPU device lost');
  const details: string[] = [
    `Local AI WebGPU device was lost on ${model.label} (context ${params.contextWindow}): ${raw.slice(0, 140)}`,
  ];
  if (params.gpuLostInfo) {
    details.push(`Device reason: ${params.gpuLostInfo.slice(0, 140)}.`);
  }
  if (params.lastGpuError) {
    details.push(`GPU error: ${params.lastGpuError.slice(0, 140)}.`);
  }
  details.push(
    'Downloaded cache is kept. Automatic WebGPU retries are stopped — switch to Local AI (CPU) for reliable offline replies without WebGPU.'
  );
  return details.join(' ');
}

/**
 * Module-level singleton lifecycle manager for WebLLM.
 *
 * Key guarantees:
 * 1. Maintains at most one active engine instance across React re-renders,
 *    StrictMode double-mounts, and Chat <-> Settings navigation.
 * 2. Never disposes the active engine on component unmount.
 * 3. Serializes load / unload / delete / generate mutations via an async lock.
 * 4. Intercepts unexpected engine disposal (e.g. WebLLM's internal
 *    device.lost -> this.unload()) so stale engines are never shown as "Ready".
 * 5. Safely reinitializes a disposed engine from browser cache at most once
 *    before giving up, preserving downloaded cache and Gemini fallback.
 */
export function createLocalAiEngineManager(
  adapter: LocalAiRuntimeAdapter = createDefaultRuntimeAdapter()
) {
  let probe: WebGpuProbeResult | null = null;
  let status: LocalAiEngineStatus = 'idle';
  let progress: LocalAiProgress = { value: 0, text: '' };
  let loadedModelId: string | null = null;
  let cachedModelIds: string[] = [];
  let error: string | null = null;

  let activeRecord: ActiveEngineRecord | null = null;
  let activeGeneration: ActiveGenerationRecord | null = null;
  let opChain: Promise<void> = Promise.resolve();
  let lastDesiredModelId: string | null = null;
  let probePromise: Promise<WebGpuProbeResult> | null = null;
  let webGpuFailed = false;
  let cpuFallbackRecommended = false;

  const listeners = new Set<() => void>();

  function isRecordLive(record: ActiveEngineRecord | null, expectedModelId?: string): boolean {
    if (!record || record.disposed) return false;
    if (expectedModelId && record.modelId !== expectedModelId) return false;
    return hasActivePipeline(record.engine, record.modelId);
  }

  let snapshot: LocalAiSnapshot = {
    probe,
    status,
    progress,
    loadedModelId,
    cachedModelIds,
    error,
    isReady: false,
    webGpuFailed: false,
    cpuFallbackRecommended: false,
  };

  function emit() {
    const live = isRecordLive(activeRecord);
    snapshot = {
      probe,
      status,
      progress,
      loadedModelId: live ? loadedModelId : null,
      cachedModelIds,
      error,
      isReady: Boolean(live && loadedModelId),
      webGpuFailed,
      cpuFallbackRecommended,
    };
    listeners.forEach((fn) => fn());
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function getSnapshot(): LocalAiSnapshot {
    return snapshot;
  }

  function runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const next = opChain.then(fn, fn);
    opChain = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  function markRecordDisposed(
    record: ActiveEngineRecord,
    reasonMessage?: string,
    recommendCpu = false
  ) {
    if (record.disposed) return;
    record.disposed = true;
    if (activeRecord === record) {
      activeRecord = null;
      loadedModelId = null;
      if (recommendCpu) {
        webGpuFailed = true;
        cpuFallbackRecommended = true;
      }
      if (reasonMessage) {
        error = reasonMessage;
        status = 'error';
      } else if (status === 'ready' || status === 'generating') {
        status = probe && !probe.supported ? 'unsupported' : 'idle';
      }
      emit();
    }
  }

  function attachUnloadWatcher(record: ActiveEngineRecord) {
    const eng = record.engine;
    if (!eng || typeof eng.unload !== 'function') return;
    const origUnload = eng.unload.bind(eng);
    record.originalUnload = origUnload;
    try {
      eng.unload = async () => {
        // Mark disposed synchronously BEFORE awaiting pipeline.sync(), because
        // WebLLM disposes TVM objects before clearing loadedModelIdToPipeline.
        const triggeredExternally = !record.disposed;
        if (triggeredExternally) {
          const reasonSuffix = record.gpuLostInfo ? ` (${record.gpuLostInfo})` : '';
          markRecordDisposed(
            record,
            `Local AI (WebGPU) GPU device was reset${reasonSuffix}. Downloaded cache is kept — switch to Local AI (CPU) for reliable offline inference.`,
            true
          );
        }
        return origUnload();
      };
    } catch {
      // Engine object may be non-extensible; rely on explicit state & error handling.
    }

    // Also attach directly to WebLLM's underlying GPUDevice so Dawn device.lost
    // and uncapturederror diagnostics are captured verbatim.
    const gpuDevice = getUnderlyingGpuDevice(eng, record.modelId);
    if (gpuDevice) {
      record.gpuDevice = gpuDevice;
      if (typeof gpuDevice.addEventListener === 'function') {
        const onUncaptured = (ev: Event) => {
          const gpuErr = (ev as { error?: { message?: string } }).error;
          const msg = gpuErr?.message;
          if (typeof msg === 'string' && msg.trim()) {
            record.lastGpuError = msg.trim().slice(0, 200);
          }
        };
        record.gpuErrorListener = onUncaptured;
        try {
          gpuDevice.addEventListener('uncapturederror', onUncaptured);
        } catch {
          // Ignore listener attach failures
        }
      }
      if (gpuDevice.lost && typeof gpuDevice.lost.then === 'function') {
        void gpuDevice.lost
          .then((info) => {
            if (record.disposed) return;
            const reason = info?.reason || 'unknown';
            const message = info?.message ? `: ${info.message}` : '';
            record.gpuLostInfo = `${reason}${message}`.slice(0, 180);
            markRecordDisposed(
              record,
              formatDeviceLostDiagnostic({
                err: new Error('A valid external Instance reference no longer exists.'),
                modelId: record.modelId,
                contextWindow: record.contextWindow,
                gpuLostInfo: record.gpuLostInfo,
                lastGpuError: record.lastGpuError,
                probe,
              }),
              true
            );
          })
          .catch(() => {});
      }
    }
  }

  async function disposeActiveRecordInternal(record: ActiveEngineRecord | null) {
    if (!record) return;
    const wasAlreadyDisposed = record.disposed;
    record.disposed = true;
    if (record.gpuDevice && record.gpuErrorListener) {
      try {
        record.gpuDevice.removeEventListener?.('uncapturederror', record.gpuErrorListener);
      } catch {
        // Ignore cleanup errors
      }
      record.gpuErrorListener = null;
      record.gpuDevice = null;
    }
    if (activeRecord === record) {
      activeRecord = null;
      loadedModelId = null;
    }
    if (wasAlreadyDisposed) return;
    const fn = record.originalUnload ?? record.engine.unload?.bind(record.engine);
    if (typeof fn === 'function') {
      await fn().catch(() => {});
    }
  }

  async function interruptAndWaitForActiveGeneration() {
    const gen = activeGeneration;
    if (!gen) return;
    gen.interrupted = true;
    try {
      gen.abortController.abort();
    } catch {
      // Ignore abort errors
    }
    const rec = activeRecord;
    if (rec && !rec.disposed && typeof rec.engine.interruptGenerate === 'function') {
      try {
        await rec.engine.interruptGenerate();
      } catch {
        // Ignore interrupt errors on already-disposed engines
      }
    }
    await gen.done.catch(() => {});
  }

  async function refreshProbe(): Promise<WebGpuProbeResult> {
    if (probePromise) return probePromise;
    const task = (async () => {
      try {
        const result = await adapter.probeWebGpu();
        probe = result;
        if (!result.supported && !isRecordLive(activeRecord)) {
          status = 'unsupported';
        }
        emit();
        return result;
      } finally {
        probePromise = null;
      }
    })();
    probePromise = task;
    return task;
  }

  async function refreshCacheStatus(): Promise<string[]> {
    try {
      const found: string[] = [];
      for (const model of LOCAL_AI_MODELS) {
        try {
          if (await adapter.hasModelInCache(model.id)) {
            found.push(model.id);
          }
        } catch {
          // Ignore individual cache probe errors
        }
      }
      cachedModelIds = found;
      emit();
      return found;
    } catch {
      return [];
    }
  }

  async function createAndActivateEngine(
    targetId: string,
    currentProbe: WebGpuProbeResult,
    reinitializing: boolean,
    contextWindowOverride?: number
  ): Promise<ActiveEngineRecord> {
    // Always dispose any existing instance first so GPU memory stays bounded.
    if (activeRecord) {
      await disposeActiveRecordInternal(activeRecord);
      emit();
    }

    const contextWindow =
      contextWindowOverride ?? getRecommendedContextWindow(currentProbe);

    status = 'downloading';
    progress = {
      value: 0.02,
      text: reinitializing
        ? `Reinitializing Local AI from cache (context ${contextWindow})…`
        : 'Loading local inference runtime…',
    };
    error = null;
    emit();

    const engine = await adapter.createEngine(
      targetId,
      {
        logLevel: 'WARN',
        initProgressCallback: (report) => {
          progress = {
            value: Math.max(0, Math.min(1, report.progress || 0)),
            text:
              report.text ||
              (reinitializing ? 'Reinitializing Local AI…' : 'Preparing local model…'),
          };
          emit();
        },
      },
      { context_window_size: contextWindow }
    );

    // WebLLM silently returns without throwing if reload() hit AbortError.
    if (!hasActivePipeline(engine, targetId)) {
      await engine.unload?.().catch(() => {});
      throw new Error('Model initialization did not finish cleanly. Please try loading again.');
    }

    const record: ActiveEngineRecord = {
      engine,
      modelId: targetId,
      contextWindow,
      disposed: false,
      originalUnload: null,
      gpuLostInfo: null,
      lastGpuError: null,
      gpuErrorListener: null,
      gpuDevice: null,
    };
    attachUnloadWatcher(record);

    activeRecord = record;
    loadedModelId = targetId;
    lastDesiredModelId = targetId;
    webGpuFailed = false;
    cpuFallbackRecommended = false;
    status = 'ready';
    progress = { value: 1, text: 'Ready offline (WebGPU)' };
    if (!cachedModelIds.includes(targetId)) {
      cachedModelIds = [...cachedModelIds, targetId];
    }
    emit();
    return record;
  }

  async function loadModelInternal(
    targetId: string,
    reinitializing: boolean,
    contextWindowOverride?: number
  ): Promise<ActiveEngineRecord | null> {
    if (!reinitializing && isRecordLive(activeRecord, targetId)) {
      loadedModelId = targetId;
      status = 'ready';
      error = null;
      emit();
      return activeRecord;
    }

    error = null;
    status = 'checking';
    progress = {
      value: 0,
      text: reinitializing
        ? 'Recovering Local AI (WebGPU) engine…'
        : 'Checking WebGPU support…',
    };
    emit();

    const currentProbe = await refreshProbe();
    if (!currentProbe.supported) {
      webGpuFailed = true;
      cpuFallbackRecommended = true;
      status = 'unsupported';
      error = currentProbe.reason || 'WebGPU is not supported on this device. Use Local AI (CPU) instead.';
      emit();
      return null;
    }

    const modelInfo = getLocalModelById(targetId);
    if (modelInfo.requiresShaderF16 && !currentProbe.hasShaderF16) {
      cpuFallbackRecommended = true;
      status = 'error';
      error = `Your device GPU does not support shader-f16 required by ${modelInfo.label}. Choose an f32 model or switch to Local AI (CPU).`;
      emit();
      return null;
    }

    try {
      return await createAndActivateEngine(
        targetId,
        currentProbe,
        reinitializing,
        contextWindowOverride
      );
    } catch (err) {
      if (activeRecord) {
        await disposeActiveRecordInternal(activeRecord);
      }
      if (isWebGpuDeviceLostError(err) || isOutOfMemoryError(err)) {
        webGpuFailed = true;
        cpuFallbackRecommended = true;
      }
      error = formatLoadErrorMessage(err);
      status = 'error';
      emit();
      return null;
    }
  }

  function loadModel(modelId: string): Promise<boolean> {
    lastDesiredModelId = modelId;
    // Wait for any active generation to stop cleanly before reloading GPU state.
    const interruptFirst = interruptAndWaitForActiveGeneration();
    return interruptFirst.then(() =>
      runExclusive(async () => {
        const rec = await loadModelInternal(modelId, false);
        return Boolean(rec);
      })
    );
  }

  function unloadModel(): Promise<void> {
    const interruptFirst = interruptAndWaitForActiveGeneration();
    return interruptFirst.then(() =>
      runExclusive(async () => {
        if (activeRecord) {
          await disposeActiveRecordInternal(activeRecord);
        }
        loadedModelId = null;
        progress = { value: 0, text: '' };
        error = null;
        status = probe && !probe.supported ? 'unsupported' : 'idle';
        // Intentionally NEVER clears browser cache — only explicit Delete does.
        emit();
      })
    );
  }

  function deleteCachedModel(modelId: string): Promise<void> {
    const interruptFirst =
      activeRecord?.modelId === modelId
        ? interruptAndWaitForActiveGeneration()
        : Promise.resolve();
    return interruptFirst.then(() =>
      runExclusive(async () => {
        try {
          if (activeRecord?.modelId === modelId) {
            await disposeActiveRecordInternal(activeRecord);
            loadedModelId = null;
            progress = { value: 0, text: '' };
            status = probe && !probe.supported ? 'unsupported' : 'idle';
          }
          await adapter.deleteModelAllInfoInCache(modelId);
          cachedModelIds = cachedModelIds.filter((id) => id !== modelId);
          if (lastDesiredModelId === modelId) {
            lastDesiredModelId = null;
          }
          emit();
        } catch {
          error = 'Could not delete cached model files from browser storage.';
          emit();
        }
      })
    );
  }

  async function runSingleGenerationAttempt(
    record: ActiveEngineRecord,
    params: LocalAiGenerateParams,
    combinedSignal: AbortSignal
  ): Promise<{ emitted: boolean }> {
    const promptMessages = buildLocalAiMessages({
      history: params.history,
      replyLanguage: params.replyLanguage,
      responseStyle: params.responseStyle,
      customInstructions: params.customInstructions,
      maxChars: getLocalAiPromptMaxChars(record.contextWindow),
    });

    const maxTokens = getLocalAiMaxOutputTokens(record.contextWindow, params.maxTokens);

    const onAbort = () => {
      if (!record.disposed && typeof record.engine.interruptGenerate === 'function') {
        void Promise.resolve(record.engine.interruptGenerate()).catch(() => {});
      }
    };
    combinedSignal.addEventListener('abort', onAbort, { once: true });

    try {
      if (record.disposed || !hasActivePipeline(record.engine, record.modelId)) {
        throw new Error('The current Object has already been disposed');
      }

      const chunks = await record.engine.chat.completions.create({
        model: record.modelId,
        messages: promptMessages,
        stream: true,
        temperature: 0.7,
        max_tokens: maxTokens,
      });

      let emitted = false;
      for await (const chunk of chunks) {
        if (combinedSignal.aborted) break;
        if (record.disposed) {
          throw new Error('The current Object has already been disposed');
        }
        const delta = chunk.choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) {
          emitted = true;
          params.onDelta(delta);
        }
      }
      if (!combinedSignal.aborted && record.disposed) {
        throw new Error('The current Object has already been disposed');
      }
      return { emitted };
    } finally {
      combinedSignal.removeEventListener('abort', onAbort);
    }
  }

  function generateStream(params: LocalAiGenerateParams): Promise<boolean> {
    if (params.signal.aborted) {
      return Promise.resolve(false);
    }

    // If a previous generation is still winding down, interrupt it first so two
    // callers never collide on the same WebLLM KV cache / TVM objects.
    const waitPrev = interruptAndWaitForActiveGeneration();

    const resultPromise = waitPrev.then(() =>
      runExclusive(async () => {
        if (params.signal.aborted) {
          return false;
        }

        const localAbort = new AbortController();
        const forwardAbort = () => localAbort.abort();
        params.signal.addEventListener('abort', forwardAbort, { once: true });

        let resolveDone!: () => void;
        const genEntry: ActiveGenerationRecord = {
          abortController: localAbort,
          interrupted: false,
          done: new Promise<void>((resolve) => {
            resolveDone = resolve;
          }),
        };
        activeGeneration = genEntry;

        const targetModelId = activeRecord?.modelId ?? lastDesiredModelId ?? loadedModelId;
        if (!targetModelId) {
          params.signal.removeEventListener('abort', forwardAbort);
          resolveDone();
          if (activeGeneration === genEntry) activeGeneration = null;
          throw new Error('Local AI model is not loaded yet.');
        }

        let recoveryAttempted = false;
        let emittedAny = false;
        const wrappedParams: LocalAiGenerateParams = {
          ...params,
          onDelta: (chunk) => {
            emittedAny = true;
            params.onDelta(chunk);
          },
        };

        try {
          for (let attempt = 0; attempt < 2; attempt++) {
            if (localAbort.signal.aborted) {
              return emittedAny;
            }

            let record = activeRecord;
            if (!isRecordLive(record, targetModelId)) {
              if (webGpuFailed) {
                throw new Error(
                  error ||
                    'Local AI (WebGPU) previously lost the graphics device. Automatic retries are disabled — switch to Local AI (CPU).'
                );
              }
              if (recoveryAttempted) {
                throw new Error(
                  'Local AI (WebGPU) engine was disposed and could not recover. Switch to Local AI (CPU) or Gemini (free tier).'
                );
              }
              recoveryAttempted = true;
              const reinit = await loadModelInternal(targetModelId, true);
              if (!reinit) {
                throw new Error(
                  error ||
                    'Local AI (WebGPU) engine could not be reinitialized. Switch to Local AI (CPU).'
                );
              }
              record = reinit;
            }

            status = 'generating';
            error = null;
            emit();

            try {
              const res = await runSingleGenerationAttempt(
                record!,
                wrappedParams,
                localAbort.signal
              );
              return res.emitted || emittedAny;
            } catch (err) {
              if (localAbort.signal.aborted) {
                return emittedAny;
              }
              if (isDisposedEngineError(err) || isOutOfMemoryError(err)) {
                const prevCtx = record?.contextWindow ?? getRecommendedContextWindow(probe);
                const prevGpuLostInfo = record?.gpuLostInfo ?? null;
                const prevLastGpuError = record?.lastGpuError ?? null;
                const isGpuLost = isWebGpuDeviceLostError(err) || isOutOfMemoryError(err);
                await disposeActiveRecordInternal(record);
                // NEVER automatically recreate a GPU engine after WebGPU device loss or OOM.
                // Mark failure immediately so UI offers Local AI (CPU) fallback with cache intact.
                if (isGpuLost) {
                  webGpuFailed = true;
                  cpuFallbackRecommended = true;
                  error = formatDeviceLostDiagnostic({
                    err,
                    modelId: targetModelId,
                    contextWindow: prevCtx,
                    gpuLostInfo: prevGpuLostInfo,
                    lastGpuError: prevLastGpuError,
                    probe,
                  });
                  status = 'error';
                  emit();
                  throw new Error(error);
                }
                if (!emittedAny && !recoveryAttempted) {
                  recoveryAttempted = true;
                  const reinit = await loadModelInternal(targetModelId, true);
                  if (!reinit) {
                    throw new Error(
                      error ||
                        'Local AI (WebGPU) engine was disposed. Switch to Local AI (CPU) for reliable offline replies.'
                    );
                  }
                  continue;
                }
                webGpuFailed = true;
                cpuFallbackRecommended = true;
                error =
                  'Local AI (WebGPU) engine was reset during generation. Downloaded cache is kept — switch to Local AI (CPU) or Gemini (free tier).';
                status = 'error';
                emit();
                throw new Error(error);
              }
              throw err;
            }
          }
          return emittedAny;
        } finally {
          params.signal.removeEventListener('abort', forwardAbort);
          resolveDone();
          if (activeGeneration === genEntry) {
            activeGeneration = null;
          }
          if (isRecordLive(activeRecord)) {
            if (status === 'generating') {
              status = 'ready';
              emit();
            }
          } else if (status === 'generating') {
            status = error ? 'error' : probe && !probe.supported ? 'unsupported' : 'idle';
            loadedModelId = null;
            emit();
          }
        }
      })
    );

    return resultPromise;
  }

  return {
    subscribe,
    getSnapshot,
    refreshProbe,
    refreshCacheStatus,
    loadModel,
    unloadModel,
    deleteCachedModel,
    generateStream,
  };
}

export const localAiEngineManager = createLocalAiEngineManager();
