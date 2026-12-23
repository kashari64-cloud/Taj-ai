import {
  buildGemma3CpuMessages,
  extractRuntimeErrorMessage,
  getCpuMaxNewTokens,
  getCpuPromptMaxChars,
  getLocalCpuModelById,
  isOutOfMemoryError,
  LOCAL_AI_CPU_MODELS,
  probeWasmCpuSupport,
  type LocalCpuDtype,
  type LocalAiCpuModelOption,
  type WasmProbeResult,
} from './localAi';
import type {
  LocalAiEngineStatus,
  LocalAiGenerateParams,
  LocalAiProgress,
} from './localAiEngineManager';

export interface LocalAiCpuSnapshot {
  probe: WasmProbeResult | null;
  status: LocalAiEngineStatus;
  progress: LocalAiProgress;
  loadedModelId: string | null;
  cachedModelIds: string[];
  error: string | null;
  errorPhase: string | null;
  errorIsMemory: boolean;
  isReady: boolean;
}

export interface LocalAiCpuRuntimeHandle {
  generate: (params: {
    messages: Array<{ role: 'user' | 'assistant'; content: string }>;
    maxNewTokens: number;
    signal: AbortSignal;
    onDelta: (text: string) => void;
  }) => Promise<boolean>;
  interrupt: () => void;
  dispose: () => Promise<void>;
}

export type LocalAiCpuLoadPhase = 'downloading' | 'initializing';

export interface LocalAiCpuAdapter {
  probeWasm: () => WasmProbeResult;
  loadModel: (params: {
    modelInfo: LocalAiCpuModelOption;
    repoId: string;
    dtype: LocalCpuDtype;
    numThreads: number;
    alreadyCached: boolean;
    onState: (state: {
      phase: LocalAiCpuLoadPhase;
      progress: number;
      text: string;
    }) => void;
  }) => Promise<LocalAiCpuRuntimeHandle>;
  listCachedModelIds: () => Promise<string[]>;
  deleteCachedModel: (repoId: string, cacheFileHint: string) => Promise<void>;
}

const TRANSFORMERS_CACHE_NAME = 'transformers-cache';
const LOCAL_ORT_WASM_BASE = '/ort-wasm/';
const LOCAL_ORT_WASM_MJS = 'ort-wasm-simd-threaded.mjs';
const LOCAL_ORT_WASM_BIN = 'ort-wasm-simd-threaded.wasm';

function yieldForPaint(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 16);
  });
}

function getSameOriginWasmUrls(): { mjs: string; wasm: string } | null {
  if (typeof window === 'undefined' || !window.location?.origin) {
    return null;
  }
  const base = new URL(LOCAL_ORT_WASM_BASE, window.location.origin).href;
  return {
    mjs: `${base}${LOCAL_ORT_WASM_MJS}`,
    wasm: `${base}${LOCAL_ORT_WASM_BIN}`,
  };
}

function isMemoryLikeError(err: unknown): boolean {
  if (isOutOfMemoryError(err)) return true;
  const msg = extractRuntimeErrorMessage(err, '').toLowerCase();
  return (
    msg.includes('array buffer allocation') ||
    msg.includes('rangeerror') ||
    msg.includes('cannot enlarge memory') ||
    msg.includes('aborted(oom)') ||
    msg.includes('wasm memory') ||
    msg.includes('std::bad_alloc') ||
    msg.includes('bad_alloc')
  );
}

async function verifyLocalWasmAssets(urls: { mjs: string; wasm: string }): Promise<void> {
  for (const [label, url] of [
    ['WASM loader (.mjs)', urls.mjs],
    ['WASM binary (.wasm)', urls.wasm],
  ] as const) {
    const res = await fetch(url, { method: 'HEAD', cache: 'default' });
    if (!res.ok) {
      throw new Error(`${label} returned HTTP ${res.status} at ${url}`);
    }
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html')) {
      throw new Error(`${label} resolved to HTML instead of runtime asset (${url})`);
    }
  }
}

async function checkModelFullyCached(
  cache: Cache,
  model: LocalAiCpuModelOption
): Promise<boolean> {
  const keys = await cache.keys();
  const graphMatch = keys.find(
    (req) => req.url.includes(model.repoId) && req.url.includes(model.graphFilePath)
  );
  const dataMatch = keys.find(
    (req) => req.url.includes(model.repoId) && req.url.includes(model.dataFilePath)
  );
  if (!graphMatch || !dataMatch) {
    return false;
  }
  try {
    const dataRes = await cache.match(dataMatch);
    if (!dataRes) return false;
    const contentLengthHeader = dataRes.headers.get('content-length');
    if (contentLengthHeader) {
      const size = parseInt(contentLengthHeader, 10);
      if (Number.isFinite(size) && size > 0 && size < model.minDataBytes) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

function formatDownloadBytes(bytes: number): string {
  return `${Math.max(0, bytes / (1024 * 1024)).toFixed(0)}`;
}

function createDefaultCpuAdapter(): LocalAiCpuAdapter {
  return {
    probeWasm: probeWasmCpuSupport,
    loadModel: async ({ modelInfo, repoId, dtype, numThreads, alreadyCached, onState }) => {
      let currentStage = 'wasm_runtime';

      try {
        onState({
          phase: 'initializing',
          progress: 0.02,
          text: 'Preparing ONNX Runtime (CPU/WASM)…',
        });
        await yieldForPaint();

        const wasmUrls = getSameOriginWasmUrls();
        if (wasmUrls) {
          const isBrowserOffline =
            typeof navigator !== 'undefined' && navigator.onLine === false;
          if (!(alreadyCached && isBrowserOffline)) {
            try {
              await verifyLocalWasmAssets(wasmUrls);
            } catch (headErr) {
              // When the model is already cached, don't block startup purely
              // because the HEAD probe failed offline; let browser cache serve it.
              if (!alreadyCached && !isBrowserOffline) {
                throw headErr;
              }
            }
          }
        }

        const tf = await import('@huggingface/transformers');
        tf.env.allowLocalModels = false;
        tf.env.useBrowserCache = true;
        // Do NOT keep an extra pinned copy of the 14 MB WASM binary in JS RAM
        // on low-memory Android devices; rely on browser HTTP/WASM caching.
        (tf.env as { useWasmCache?: boolean }).useWasmCache = false;

        const wasmEnv = tf.env.backends?.onnx?.wasm as
          | {
              numThreads?: number;
              proxy?: boolean;
              simd?: boolean;
              wasmPaths?: { mjs: string; wasm: string } | string;
              wasmBinary?: ArrayBuffer | Uint8Array | undefined;
            }
          | undefined;

        if (wasmEnv) {
          wasmEnv.proxy = false;
          wasmEnv.simd = true;
          wasmEnv.numThreads = numThreads;
          // Use the non-asyncify CPU WASM runtime (13.6 MB vs 25.6 MB asyncify)
          // served from our own origin so Android Chrome never depends on CDN
          // and cuts runtime memory overhead nearly in half.
          if (wasmUrls) {
            wasmEnv.wasmPaths = wasmUrls;
            wasmEnv.wasmBinary = undefined;
          }
        }

        currentStage = 'tokenizer_load';
        onState({
          phase: alreadyCached ? 'initializing' : 'downloading',
          progress: 0.04,
          text: alreadyCached ? 'Loading cached tokenizer…' : 'Downloading tokenizer…',
        });
        await yieldForPaint();

        const tokenizer = await tf.AutoTokenizer.from_pretrained(repoId, {
          progress_callback: (raw: unknown) => {
            if (!raw || typeof raw !== 'object') return;
            const info = raw as { status?: string; file?: string };
            const fileLabel = info.file ? info.file.split('/').pop() || info.file : 'tokenizer';
            onState({
              phase: alreadyCached ? 'initializing' : 'downloading',
              progress: 0.06,
              text: alreadyCached
                ? `Loading cached ${fileLabel}…`
                : `Downloading ${fileLabel}…`,
            });
          },
        });

        currentStage = 'model_download';
        const fileLoaded = new Map<string, number>();
        const fileTotals = new Map<string, number>();
        let switchedToInit = false;

        onState({
          phase: alreadyCached ? 'initializing' : 'downloading',
          progress: 0.08,
          text: alreadyCached
            ? `Reading cached ${modelInfo.label}…`
            : `Downloading ${modelInfo.label} (~${modelInfo.sizeMB} MB)…`,
        });
        await yieldForPaint();

        const progressCallback = (raw: unknown) => {
          if (!raw || typeof raw !== 'object') return;
          const info = raw as {
            status?: string;
            file?: string;
            progress?: number;
            loaded?: number;
            total?: number;
          };
          const fileName = info.file || '';
          const fileLabel = fileName ? fileName.split('/').pop() || fileName : 'model';
          const isDataFile = fileName.includes('.onnx_data');

          if (typeof info.loaded === 'number' && typeof info.total === 'number' && info.total > 0) {
            fileLoaded.set(fileName, info.loaded);
            fileTotals.set(fileName, info.total);

            let totalBytes = 0;
            let loadedBytes = 0;
            fileTotals.forEach((t, k) => {
              totalBytes += t;
              loadedBytes += Math.min(t, fileLoaded.get(k) ?? 0);
            });
            const ratio = totalBytes > 0 ? Math.max(0, Math.min(1, loadedBytes / totalBytes)) : 0;

            if (isDataFile && info.loaded >= info.total) {
              if (!switchedToInit) {
                switchedToInit = true;
                currentStage = 'session_init';
                onState({
                  phase: 'initializing',
                  progress: 0.92,
                  text: `Download complete. Initializing ${modelInfo.label} on CPU…`,
                });
              }
              return;
            }

            if (!switchedToInit) {
              onState({
                phase: alreadyCached ? 'initializing' : 'downloading',
                progress: 0.08 + ratio * 0.82,
                text: `${alreadyCached ? 'Reading cached' : 'Downloading'} ${fileLabel} (${formatDownloadBytes(info.loaded)}/${formatDownloadBytes(info.total)} MB)`,
              });
            }
          } else if (info.status === 'done' && isDataFile && !switchedToInit) {
            switchedToInit = true;
            currentStage = 'session_init';
            onState({
              phase: 'initializing',
              progress: 0.92,
              text: `Initializing ${modelInfo.label} ONNX session on CPU…`,
            });
          } else if (info.status === 'initiate' && !switchedToInit) {
            onState({
              phase: alreadyCached ? 'initializing' : 'downloading',
              progress: 0.08,
              text: `${alreadyCached ? 'Opening cached' : 'Preparing'} ${fileLabel}…`,
            });
          }
        };

        // Memory-safe ORT WASM options: disable arena pre-allocation & memory pattern
        // planning and keep graph optimization basic so Android Chrome doesn't clone
        // the 520 MB graph/weights during InferenceSession.create().
        const model = await tf.AutoModelForCausalLM.from_pretrained(repoId, {
          dtype,
          device: 'wasm',
          progress_callback: progressCallback,
          session_options: {
            executionProviders: ['wasm'],
            enableCpuMemArena: false,
            enableMemPattern: false,
            graphOptimizationLevel: 'basic',
          },
        });

        currentStage = 'session_verify';
        onState({
          phase: 'initializing',
          progress: 0.98,
          text: 'Verifying CPU inference session…',
        });
        await yieldForPaint();

        if (!model || typeof model.generate !== 'function') {
          throw new Error('Model initialized without a callable generate() method.');
        }

        let activeStopper: { interrupt: () => void } | null = null;

        return {
          generate: async ({ messages, maxNewTokens, signal, onDelta }) => {
            const stoppingCriteria = new tf.InterruptableStoppingCriteria();
            activeStopper = stoppingCriteria;

            const onAbort = () => {
              try {
                stoppingCriteria.interrupt();
              } catch {
                // Ignore interrupt errors
              }
            };
            signal.addEventListener('abort', onAbort, { once: true });

            let genStage = 'generate:prepare';
            try {
              genStage = 'generate:template';
              const inputs = tokenizer.apply_chat_template(messages, {
                add_generation_prompt: true,
                return_dict: true,
              }) as Record<string, unknown>;

              let emitted = false;
              genStage = 'generate:streamer';
              const streamer = new tf.TextStreamer(tokenizer, {
                skip_prompt: true,
                skip_special_tokens: true,
                callback_function: (text: string) => {
                  if (signal.aborted) return;
                  if (typeof text === 'string' && text.length > 0) {
                    emitted = true;
                    onDelta(text);
                  }
                },
              });

              genStage = 'generate:run';
              await model.generate({
                ...inputs,
                max_new_tokens: maxNewTokens,
                do_sample: false,
                streamer,
                stopping_criteria: [stoppingCriteria],
              });
              return emitted;
            } catch (err) {
              if (signal.aborted) return false;
              const detail = extractRuntimeErrorMessage(
                err,
                `Unexpected ${genStage} error (no error message provided).`
              );
              const wrapped = new Error(`[${genStage}] ${detail}`);
              (wrapped as Error & { phase?: string; isMemory?: boolean }).phase = genStage;
              (wrapped as Error & { phase?: string; isMemory?: boolean }).isMemory =
                isMemoryLikeError(err);
              if (typeof console !== 'undefined' && typeof console.error === 'function') {
                console.error(`[TAJ AI Local CPU] ${wrapped.message}`, err);
              }
              throw wrapped;
            } finally {
              signal.removeEventListener('abort', onAbort);
              if (activeStopper === stoppingCriteria) {
                activeStopper = null;
              }
            }
          },
          interrupt: () => {
            try {
              activeStopper?.interrupt();
            } catch {
              // Ignore interrupt errors
            }
          },
          dispose: async () => {
            try {
              await (model as unknown as { dispose?: () => Promise<void> }).dispose?.();
            } catch {
              // Ignore dispose errors
            }
          },
        };
      } catch (err) {
        const message = extractRuntimeErrorMessage(
          err,
          'Unexpected ONNX Runtime CPU initialization error.'
        );
        const wrapped = new Error(`[${currentStage}] ${message}`);
        (wrapped as Error & { phase?: string; isMemory?: boolean }).phase = currentStage;
        (wrapped as Error & { phase?: string; isMemory?: boolean }).isMemory =
          isMemoryLikeError(err);
        throw wrapped;
      }
    },
    listCachedModelIds: async () => {
      if (typeof caches === 'undefined') return [];
      try {
        const cache = await caches.open(TRANSFORMERS_CACHE_NAME);
        const found: string[] = [];
        for (const model of LOCAL_AI_CPU_MODELS) {
          if (await checkModelFullyCached(cache, model)) {
            found.push(model.id);
          }
        }
        return found;
      } catch {
        return [];
      }
    },
    deleteCachedModel: async (repoId, cacheFileHint) => {
      if (typeof caches === 'undefined') return;
      const cache = await caches.open(TRANSFORMERS_CACHE_NAME);
      const keys = await cache.keys();
      // Only remove the selected dtype weight files so the other CPU dtype
      // and all WebLLM caches stay completely intact.
      for (const req of keys) {
        if (req.url.includes(repoId) && req.url.includes(cacheFileHint)) {
          await cache.delete(req);
        }
      }
    },
  };
}

/**
 * Module-level singleton lifecycle manager for Local AI (CPU / WASM).
 *
 * Guarantees:
 * 1. Explicit state transitions: checking -> downloading -> initializing -> ready | error.
 * 2. Deduplicated in-flight loadModel() calls (no duplicate concurrent initialization).
 * 3. Uses local non-asyncify ONNX Runtime WASM (13.6 MB vs 25.6 MB asyncify) and
 *    disables arena/pattern pre-allocation to lower Android Chrome peak RAM.
 * 4. Captures real errors from JS, DOMException, WASM codes, and unhandled rejections.
 * 5. Preserves downloaded cache across errors, unloads, and retries.
 */
export function createLocalAiCpuManager(
  adapter: LocalAiCpuAdapter = createDefaultCpuAdapter()
) {
  let probe: WasmProbeResult | null = null;
  let status: LocalAiEngineStatus = 'idle';
  let progress: LocalAiProgress = { value: 0, text: '' };
  let loadedModelId: string | null = null;
  let cachedModelIds: string[] = [];
  let error: string | null = null;
  let errorPhase: string | null = null;
  let errorIsMemory = false;

  let activeHandle: LocalAiCpuRuntimeHandle | null = null;
  let activeGenerationAbort: AbortController | null = null;
  let activeGenerationDone: Promise<void> | null = null;
  let inFlightLoadPromise: Promise<boolean> | null = null;
  let inFlightLoadModelId: string | null = null;
  let opChain: Promise<void> = Promise.resolve();

  const listeners = new Set<() => void>();

  let snapshot: LocalAiCpuSnapshot = {
    probe,
    status,
    progress,
    loadedModelId,
    cachedModelIds,
    error,
    errorPhase,
    errorIsMemory,
    isReady: false,
  };

  function emit() {
    snapshot = {
      probe,
      status,
      progress,
      loadedModelId: activeHandle ? loadedModelId : null,
      cachedModelIds,
      error,
      errorPhase,
      errorIsMemory,
      isReady: Boolean(activeHandle && loadedModelId),
    };
    listeners.forEach((fn) => fn());
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function getSnapshot(): LocalAiCpuSnapshot {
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

  async function interruptAndWaitForGeneration() {
    const ctrl = activeGenerationAbort;
    const done = activeGenerationDone;
    if (ctrl) {
      try {
        ctrl.abort();
      } catch {
        // Ignore abort errors
      }
    }
    if (activeHandle) {
      try {
        activeHandle.interrupt();
      } catch {
        // Ignore interrupt errors
      }
    }
    if (done) {
      await done.catch(() => {});
    }
  }

  async function refreshProbe(): Promise<WasmProbeResult> {
    const result = adapter.probeWasm();
    probe = result;
    if (!result.supported && !activeHandle && status !== 'error') {
      status = 'unsupported';
    }
    emit();
    return result;
  }

  async function refreshCacheStatus(): Promise<string[]> {
    try {
      const found = await adapter.listCachedModelIds();
      cachedModelIds = found;
      emit();
      return found;
    } catch {
      return [];
    }
  }

  function loadModel(modelId: string): Promise<boolean> {
    const modelInfo = getLocalCpuModelById(modelId);
    // Deduplicate repeated taps while the exact same model is already loading/initializing.
    if (inFlightLoadPromise && inFlightLoadModelId === modelInfo.id) {
      return inFlightLoadPromise;
    }

    inFlightLoadModelId = modelInfo.id;
    const waitGen = interruptAndWaitForGeneration();
    const task = waitGen
      .then(() =>
        runExclusive(async () => {
          if (activeHandle && loadedModelId === modelInfo.id) {
            status = 'ready';
            error = null;
            errorPhase = null;
            errorIsMemory = false;
            emit();
            return true;
          }

          error = null;
          errorPhase = null;
          errorIsMemory = false;
          status = 'checking';
          progress = { value: 0, text: 'Checking CPU/WASM support…' };
          emit();

          const currentProbe = await refreshProbe();
          if (!currentProbe.supported) {
            status = 'unsupported';
            errorPhase = 'wasm_probe';
            error =
              currentProbe.reason || 'WebAssembly CPU inference is not supported here.';
            emit();
            return false;
          }

          // Re-check cache right before loading so retry reuses any finished download.
          const currentCache = await refreshCacheStatus();
          const alreadyCached = currentCache.includes(modelInfo.id);

          status = alreadyCached ? 'initializing' : 'downloading';
          progress = {
            value: 0.02,
            text: alreadyCached
              ? `Initializing cached ${modelInfo.label}…`
              : `Preparing download for ${modelInfo.label}…`,
          };
          emit();

          let capturedRejection: unknown = null;
          const onUnhandled = (ev: PromiseRejectionEvent) => {
            const msg = extractRuntimeErrorMessage(ev.reason, '').toLowerCase();
            if (
              msg.includes('websocket closed without opened') ||
              msg.includes('[vite]') ||
              msg.includes('vite-hmr')
            ) {
              return;
            }
            if (!capturedRejection) {
              capturedRejection = ev.reason;
            }
          };
          const canListenRejection =
            typeof window !== 'undefined' && typeof window.addEventListener === 'function';
          if (canListenRejection) {
            window.addEventListener('unhandledrejection', onUnhandled);
          }

          try {
            if (activeHandle) {
              const old = activeHandle;
              activeHandle = null;
              loadedModelId = null;
              await old.dispose().catch(() => {});
            }

            const handle = await adapter.loadModel({
              modelInfo,
              repoId: modelInfo.repoId,
              dtype: modelInfo.dtype,
              numThreads: currentProbe.numThreads,
              alreadyCached,
              onState: ({ phase, progress: p, text }) => {
                status = phase;
                progress = {
                  value: Math.max(0, Math.min(1, p || 0)),
                  text:
                    text ||
                    (phase === 'initializing'
                      ? 'Initializing model…'
                      : 'Downloading model…'),
                };
                emit();
              },
            });

            activeHandle = handle;
            loadedModelId = modelInfo.id;
            status = 'ready';
            progress = { value: 1, text: 'Ready offline (CPU)' };
            error = null;
            errorPhase = null;
            errorIsMemory = false;
            if (!cachedModelIds.includes(modelInfo.id)) {
              cachedModelIds = [...cachedModelIds, modelInfo.id];
            }
            emit();
            return true;
          } catch (err) {
            const rawPhase = (err as { phase?: string } | null)?.phase ?? null;
            const rawMsg = extractRuntimeErrorMessage(
              err,
              capturedRejection
                ? extractRuntimeErrorMessage(
                    capturedRejection,
                    'Failed to initialize Local AI (CPU) model.'
                  )
                : 'Failed to initialize Local AI (CPU) model.'
            );
            const isMem =
              Boolean((err as { isMemory?: boolean } | null)?.isMemory) ||
              isMemoryLikeError(err) ||
              (capturedRejection ? isMemoryLikeError(capturedRejection) : false);

            errorPhase = rawPhase;
            errorIsMemory = isMem;
            error = isMem
              ? `Insufficient memory while initializing ${modelInfo.label} (${rawMsg.slice(0, 180)}). Downloaded files stay cached — try closing other apps or switching to Gemma 3 270M (q4 · ~308 MB).`
              : rawMsg.slice(0, 320);
            status = 'error';
            activeHandle = null;
            loadedModelId = null;
            // Refresh cache status so completed downloads stay marked Cached even after init failure.
            try {
              cachedModelIds = await adapter.listCachedModelIds();
            } catch {
              // Keep existing cache status
            }
            emit();
            return false;
          } finally {
            if (canListenRejection) {
              window.removeEventListener('unhandledrejection', onUnhandled);
            }
          }
        })
      )
      .finally(() => {
        if (inFlightLoadPromise === task) {
          inFlightLoadPromise = null;
          inFlightLoadModelId = null;
        }
      });

    inFlightLoadPromise = task;
    return task;
  }

  function unloadModel(): Promise<void> {
    const waitGen = interruptAndWaitForGeneration();
    return waitGen.then(() =>
      runExclusive(async () => {
        if (activeHandle) {
          const old = activeHandle;
          activeHandle = null;
          loadedModelId = null;
          await old.dispose().catch(() => {});
        }
        progress = { value: 0, text: '' };
        error = null;
        errorPhase = null;
        errorIsMemory = false;
        status = probe && !probe.supported ? 'unsupported' : 'idle';
        // Never deletes browser cache on unload.
        emit();
      })
    );
  }

  function deleteCachedModel(modelId: string): Promise<void> {
    const modelInfo = getLocalCpuModelById(modelId);
    const waitGen =
      loadedModelId === modelInfo.id ? interruptAndWaitForGeneration() : Promise.resolve();
    return waitGen.then(() =>
      runExclusive(async () => {
        try {
          if (activeHandle && loadedModelId === modelInfo.id) {
            const old = activeHandle;
            activeHandle = null;
            loadedModelId = null;
            progress = { value: 0, text: '' };
            status = probe && !probe.supported ? 'unsupported' : 'idle';
            await old.dispose().catch(() => {});
          }
          await adapter.deleteCachedModel(modelInfo.repoId, modelInfo.cacheFileHint);
          cachedModelIds = cachedModelIds.filter((id) => id !== modelInfo.id);
          emit();
        } catch (err) {
          error = extractRuntimeErrorMessage(
            err,
            'Could not delete cached CPU model files from browser storage.'
          );
          emit();
        }
      })
    );
  }

  function generateStream(params: LocalAiGenerateParams): Promise<boolean> {
    if (params.signal.aborted) {
      return Promise.resolve(false);
    }

    const waitPrev = interruptAndWaitForGeneration();
    return waitPrev.then(() =>
      runExclusive(async () => {
        if (params.signal.aborted) return false;
        const handle = activeHandle;
        if (!handle || !loadedModelId) {
          throw new Error(
            `Local AI (CPU) session is not loaded (status: ${status}). Open Settings → Local AI to load the model.`
          );
        }

        const localAbort = new AbortController();
        const forwardAbort = () => localAbort.abort();
        params.signal.addEventListener('abort', forwardAbort, { once: true });

        let resolveDone!: () => void;
        activeGenerationAbort = localAbort;
        activeGenerationDone = new Promise<void>((r) => {
          resolveDone = r;
        });

        status = 'generating';
        error = null;
        errorPhase = null;
        errorIsMemory = false;
        emit();
        // Let React paint the cleared input, submitted message bubble, thinking
        // state, and Stop button before single-threaded WASM runs on Android.
        await yieldForPaint();
        if (localAbort.signal.aborted) return false;

        try {
          const messages = buildGemma3CpuMessages({
            history: params.history,
            replyLanguage: params.replyLanguage,
            responseStyle: params.responseStyle,
            customInstructions: params.customInstructions,
            maxChars: getCpuPromptMaxChars(probe),
          });
          if (messages.length === 0) {
            return false;
          }

          const maxNewTokens = getCpuMaxNewTokens(probe, params.maxTokens);
          return await handle.generate({
            messages,
            maxNewTokens,
            signal: localAbort.signal,
            onDelta: params.onDelta,
          });
        } catch (err) {
          if (localAbort.signal.aborted) return false;
          const rawPhase = (err as { phase?: string } | null)?.phase ?? 'generate';
          const raw = extractRuntimeErrorMessage(
            err,
            'Local AI (CPU) generation failed without an underlying error message.'
          );
          const isMem =
            Boolean((err as { isMemory?: boolean } | null)?.isMemory) ||
            isMemoryLikeError(err);
          errorIsMemory = isMem;
          errorPhase = rawPhase;
          error = isMem
            ? `Not enough memory during CPU generation (${raw.slice(0, 320)}). Downloaded files stay cached — try Gemma 3 270M (q4) or switch to Gemini (free tier).`
            : raw.slice(0, 600);
          // Keep activeHandle loaded and return status to 'ready' in finally so a
          // single failed prompt does not disconnect the READY CPU session.
          const outErr = new Error(error);
          (outErr as Error & { phase?: string; isMemory?: boolean }).phase = rawPhase;
          (outErr as Error & { phase?: string; isMemory?: boolean }).isMemory = isMem;
          emit();
          throw outErr;
        } finally {
          params.signal.removeEventListener('abort', forwardAbort);
          resolveDone();
          if (activeGenerationAbort === localAbort) {
            activeGenerationAbort = null;
            activeGenerationDone = null;
          }
          if (activeHandle && status === 'generating') {
            status = 'ready';
            emit();
          }
        }
      })
    );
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

export const localAiCpuManager = createLocalAiCpuManager();
