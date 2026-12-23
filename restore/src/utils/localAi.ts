export type LocalAiTier = 'ultra_light' | 'balanced' | 'quality';

export interface LocalAiModelOption {
  id: string;
  label: string;
  tier: LocalAiTier;
  /** Verified from @mlc-ai/web-llm prebuiltAppConfig.model_list */
  vramMB: number;
  requiresShaderF16: boolean;
  recommendedRamGB: number;
  supportsBengaliNote: {
    en: string;
    bn: string;
  };
  summary: {
    en: string;
    bn: string;
  };
}

/**
 * Curated lightweight, zero-cost, open-weight browser models verified directly
 * against @mlc-ai/web-llm prebuiltAppConfig.model_list.
 */
export const LOCAL_AI_MODELS: ReadonlyArray<LocalAiModelOption> = [
  {
    id: 'SmolLM2-360M-Instruct-q4f16_1-MLC',
    label: 'SmolLM2 360M (q4f16)',
    tier: 'ultra_light',
    vramMB: 376,
    requiresShaderF16: true,
    recommendedRamGB: 4,
    supportsBengaliNote: {
      en: 'Best for English; basic Bengali support.',
      bn: 'ইংরেজির জন্য সেরা; বাংলা সহায়তা সীমিত।',
    },
    summary: {
      en: 'Fastest & smallest option for Android phones with low memory.',
      bn: 'কম মেমোরির Android ফোনের জন্য সবচেয়ে ছোট ও দ্রুত মডেল।',
    },
  },
  {
    id: 'SmolLM2-360M-Instruct-q4f32_1-MLC',
    label: 'SmolLM2 360M (q4f32)',
    tier: 'ultra_light',
    vramMB: 580,
    requiresShaderF16: false,
    recommendedRamGB: 4,
    supportsBengaliNote: {
      en: 'Fallback for GPUs without shader-f16. Basic Bengali support.',
      bn: 'shader-f16 বিহীন GPU-এর জন্য উপযুক্ত। বাংলা সহায়তা সীমিত।',
    },
    summary: {
      en: 'Broader hardware compatibility when FP16 shaders are unavailable.',
      bn: 'FP16 শেডার না থাকলে বেশি ডিভাইসে কাজ করে।',
    },
  },
  {
    id: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
    label: 'Qwen2.5 0.5B (q4f16)',
    tier: 'balanced',
    vramMB: 945,
    requiresShaderF16: true,
    recommendedRamGB: 6,
    supportsBengaliNote: {
      en: 'Better multilingual replies including Bengali.',
      bn: 'বাংলাসহ বহুভাষিক উত্তরের জন্য তুলনামূলক ভালো।',
    },
    summary: {
      en: 'Balanced quality and speed for modern Android phones and laptops.',
      bn: 'আধুনিক Android ফোন ও ল্যাপটপের জন্য ভারসাম্যপূর্ণ মান ও গতি।',
    },
  },
  {
    id: 'Qwen2.5-0.5B-Instruct-q4f32_1-MLC',
    label: 'Qwen2.5 0.5B (q4f32)',
    tier: 'balanced',
    vramMB: 1060,
    requiresShaderF16: false,
    recommendedRamGB: 6,
    supportsBengaliNote: {
      en: 'Multilingual fallback for GPUs without shader-f16.',
      bn: 'shader-f16 বিহীন GPU-এর জন্য বহুভাষিক বিকল্প।',
    },
    summary: {
      en: 'Compact multilingual model with FP32 WebGPU compatibility.',
      bn: 'FP32 WebGPU সমর্থনসহ কমপ্যাক্ট বহুভাষিক মডেল।',
    },
  },
  {
    id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    label: 'Qwen2.5 1.5B (q4f16)',
    tier: 'quality',
    vramMB: 1630,
    requiresShaderF16: true,
    recommendedRamGB: 8,
    supportsBengaliNote: {
      en: 'Strongest local English & Bengali quality.',
      bn: 'লোকাল মোডে সবচেয়ে ভালো বাংলা ও ইংরেজি মান।',
    },
    summary: {
      en: 'Best offline quality; recommended for 8 GB+ RAM devices or desktop.',
      bn: 'সেরা অফলাইন মান; ৮ জিবি+ RAM বা ডেস্কটপের জন্য উপযুক্ত।',
    },
  },
];

export const DEFAULT_LOCAL_AI_MODEL_ID = 'SmolLM2-360M-Instruct-q4f16_1-MLC';

export function getLocalModelById(id: string): LocalAiModelOption {
  return (
    LOCAL_AI_MODELS.find((m) => m.id === id) ??
    LOCAL_AI_MODELS[0]
  );
}

export interface WebGpuProbeResult {
  supported: boolean;
  hasShaderF16: boolean;
  isAndroid: boolean;
  isLowMemoryDevice: boolean;
  deviceMemoryGB: number | null;
  maxBufferSizeMB?: number | null;
  maxStorageBufferBindingSizeMB?: number | null;
  adapterLabel?: string | null;
  reason?: string;
}

interface NavigatorGpuAdapterLike {
  features?: { has?: (feature: string) => boolean };
  limits?: {
    maxBufferSize?: number;
    maxStorageBufferBindingSize?: number;
    maxComputeWorkgroupStorageSize?: number;
    maxStorageBuffersPerShaderStage?: number;
  };
  info?: {
    vendor?: string;
    architecture?: string;
    description?: string;
  };
}

interface NavigatorGpuLike {
  userAgent?: string;
  deviceMemory?: number;
  gpu?: {
    requestAdapter: (options?: {
      powerPreference?: 'low-power' | 'high-performance';
    }) => Promise<NavigatorGpuAdapterLike | null>;
  };
}

export function detectDeviceProfile(): {
  isAndroid: boolean;
  deviceMemoryGB: number | null;
  isLowMemoryDevice: boolean;
} {
  if (typeof navigator === 'undefined') {
    return { isAndroid: false, deviceMemoryGB: null, isLowMemoryDevice: false };
  }
  const nav = navigator as unknown as NavigatorGpuLike;
  const ua = (nav.userAgent || '').toLowerCase();
  const isAndroid = ua.includes('android');
  const rawMem = typeof nav.deviceMemory === 'number' && nav.deviceMemory > 0
    ? nav.deviceMemory
    : null;
  const isLowMemoryDevice =
    (rawMem !== null && rawMem <= 4) || (isAndroid && (rawMem === null || rawMem <= 6));
  return { isAndroid, deviceMemoryGB: rawMem, isLowMemoryDevice };
}

/**
 * Probes browser WebGPU capability and shader-f16 support without downloading
 * any model files or importing WebLLM.
 */
export async function probeWebGpuSupport(): Promise<WebGpuProbeResult> {
  const { isAndroid, deviceMemoryGB, isLowMemoryDevice } = detectDeviceProfile();
  if (typeof navigator === 'undefined') {
    return {
      supported: false,
      hasShaderF16: false,
      isAndroid,
      isLowMemoryDevice,
      deviceMemoryGB,
      reason: 'WebGPU is only available in a browser environment.',
    };
  }
  const nav = navigator as unknown as NavigatorGpuLike;
  if (!nav.gpu || typeof nav.gpu.requestAdapter !== 'function') {
    return {
      supported: false,
      hasShaderF16: false,
      isAndroid,
      isLowMemoryDevice,
      deviceMemoryGB,
      reason: isAndroid
        ? 'WebGPU is not enabled in this Android browser. Try updated Chrome on Android (or a device with WebGPU GPU support).'
        : 'WebGPU is not supported by this browser. Try Chrome or Edge on a WebGPU-capable device.',
    };
  }

  try {
    const adapter = await nav.gpu.requestAdapter({ powerPreference: 'low-power' });
    if (!adapter) {
      return {
        supported: false,
        hasShaderF16: false,
        isAndroid,
        isLowMemoryDevice,
        deviceMemoryGB,
        reason: 'No compatible WebGPU graphics adapter was found on this device.',
      };
    }
    const hasShaderF16 = Boolean(adapter.features?.has?.('shader-f16'));
    const limits = adapter.limits;
    const maxBufferSizeMB =
      typeof limits?.maxBufferSize === 'number'
        ? Math.floor(limits.maxBufferSize / (1 << 20))
        : null;
    const maxStorageBufferBindingSizeMB =
      typeof limits?.maxStorageBufferBindingSize === 'number'
        ? Math.floor(limits.maxStorageBufferBindingSize / (1 << 20))
        : null;
    const rawInfo = adapter.info;
    const adapterLabel = rawInfo
      ? [rawInfo.vendor, rawInfo.architecture, rawInfo.description]
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .join(' · ') || null
      : null;

    // Validate the exact minimum limits required by @mlc-ai/web-llm detectGPUDevice()
    if (typeof limits?.maxBufferSize === 'number' && limits.maxBufferSize < 1 << 28) {
      return {
        supported: false,
        hasShaderF16,
        isAndroid,
        isLowMemoryDevice,
        deviceMemoryGB,
        maxBufferSizeMB,
        maxStorageBufferBindingSizeMB,
        adapterLabel,
        reason: `WebGPU maxBufferSize is ${maxBufferSizeMB} MB, below the 256 MB minimum required by WebLLM.`,
      };
    }
    if (
      typeof limits?.maxStorageBufferBindingSize === 'number' &&
      limits.maxStorageBufferBindingSize < 1 << 27
    ) {
      return {
        supported: false,
        hasShaderF16,
        isAndroid,
        isLowMemoryDevice,
        deviceMemoryGB,
        maxBufferSizeMB,
        maxStorageBufferBindingSizeMB,
        adapterLabel,
        reason: `WebGPU maxStorageBufferBindingSize is ${maxStorageBufferBindingSizeMB} MB, below the 128 MB minimum required by WebLLM.`,
      };
    }
    if (
      typeof limits?.maxComputeWorkgroupStorageSize === 'number' &&
      limits.maxComputeWorkgroupStorageSize < 32 << 10
    ) {
      return {
        supported: false,
        hasShaderF16,
        isAndroid,
        isLowMemoryDevice,
        deviceMemoryGB,
        maxBufferSizeMB,
        maxStorageBufferBindingSizeMB,
        adapterLabel,
        reason: `WebGPU maxComputeWorkgroupStorageSize (${limits.maxComputeWorkgroupStorageSize} B) is below the 32 KB minimum required by WebLLM.`,
      };
    }
    if (
      typeof limits?.maxStorageBuffersPerShaderStage === 'number' &&
      limits.maxStorageBuffersPerShaderStage < 10
    ) {
      return {
        supported: false,
        hasShaderF16,
        isAndroid,
        isLowMemoryDevice,
        deviceMemoryGB,
        maxBufferSizeMB,
        maxStorageBufferBindingSizeMB,
        adapterLabel,
        reason: `WebGPU maxStorageBuffersPerShaderStage (${limits.maxStorageBuffersPerShaderStage}) is below the 10-buffer minimum required by WebLLM.`,
      };
    }

    return {
      supported: true,
      hasShaderF16,
      isAndroid,
      isLowMemoryDevice,
      deviceMemoryGB,
      maxBufferSizeMB,
      maxStorageBufferBindingSizeMB,
      adapterLabel,
    };
  } catch (err) {
    const detail = err instanceof Error && err.message ? ` (${err.message.slice(0, 120)})` : '';
    return {
      supported: false,
      hasShaderF16: false,
      isAndroid,
      isLowMemoryDevice,
      deviceMemoryGB,
      reason: `Could not initialize WebGPU on this device${detail}.`,
    };
  }
}

export function recommendLocalModel(probe: WebGpuProbeResult): LocalAiModelOption {
  const compatible = LOCAL_AI_MODELS.filter(
    (m) => !m.requiresShaderF16 || probe.hasShaderF16
  );
  const pool = compatible.length > 0 ? compatible : LOCAL_AI_MODELS;

  if (probe.isLowMemoryDevice || probe.isAndroid) {
    return pool.find((m) => m.tier === 'ultra_light') ?? pool[0];
  }
  if (probe.deviceMemoryGB !== null && probe.deviceMemoryGB >= 8 && !probe.isAndroid) {
    return pool.find((m) => m.tier === 'quality') ?? pool.find((m) => m.tier === 'balanced') ?? pool[0];
  }
  return pool.find((m) => m.tier === 'balanced') ?? pool[0];
}

/**
 * Selects a memory-safe context window for on-device KV cache.
 * Android / low-memory FP32 devices use 1024 (matching SmolLM2 cs1k builds) to
 * avoid WebGPU OOM / device-lost disposal. FP16 Android uses 2048; desktop 4096.
 */
export function getRecommendedContextWindow(probe: WebGpuProbeResult | null): number {
  if (!probe) {
    return 1024;
  }
  if (!probe.hasShaderF16 && (probe.isAndroid || probe.isLowMemoryDevice)) {
    return 1024;
  }
  if (probe.isAndroid || probe.isLowMemoryDevice) {
    return 2048;
  }
  return 4096;
}

export function getLocalAiMaxOutputTokens(
  contextWindow: number,
  requestedMaxTokens: number
): number {
  const ceiling =
    contextWindow <= 512
      ? 256
      : contextWindow <= 1024
        ? 384
        : contextWindow <= 2048
          ? 768
          : 1024;
  const safeRequested =
    Number.isFinite(requestedMaxTokens) && requestedMaxTokens > 0
      ? requestedMaxTokens
      : ceiling;
  return Math.max(96, Math.min(Math.round(safeRequested), ceiling));
}

export function getLocalAiPromptMaxChars(contextWindow: number): number {
  // Bengali UTF-8 text tokenizes denser than English in small byte-level BPE
  // tokenizers (e.g. SmolLM2), so keep conservative budgets on 512/1024/2048 windows.
  if (contextWindow <= 512) return 900;
  if (contextWindow <= 1024) return 1400;
  if (contextWindow <= 2048) return 2600;
  return 3500;
}

export function isWebGpuDeviceLostError(err: unknown): boolean {
  const msg = (
    err instanceof Error ? `${err.name} ${err.message}` : String(err ?? '')
  ).toLowerCase();
  return (
    msg.includes('external instance reference') ||
    msg.includes('instance reference no longer exists') ||
    msg.includes('a valid external instance') ||
    msg.includes('device was lost') ||
    msg.includes('devicelosterror') ||
    msg.includes('gpu device is lost') ||
    msg.includes('device is lost') ||
    msg.includes('device has been lost') ||
    msg.includes('device is destroyed')
  );
}

export function isDisposedEngineError(err: unknown): boolean {
  if (isWebGpuDeviceLostError(err)) return true;
  const msg = (
    err instanceof Error ? `${err.name} ${err.message}` : String(err ?? '')
  ).toLowerCase();
  return (
    msg.includes('already been disposed') ||
    msg.includes('object has already been disposed') ||
    msg.includes('module has already been disposed') ||
    msg.includes('packed function has already been disposed') ||
    msg.includes('modelnotloadederror') ||
    msg.includes('no model is loaded') ||
    msg.includes('is not loaded yet') ||
    msg.includes('cannot call process when it is stoppped') ||
    msg.includes('cannot run decode when stopped')
  );
}

export function isOutOfMemoryError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
  return (
    msg.includes('out of memory') ||
    msg.includes('insufficient memory') ||
    msg.includes('oom') ||
    msg.includes('allocation failed')
  );
}

export interface LocalPromptMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Builds a compact prompt window tailored for small on-device models so
 * Android inference stays responsive and within GPU memory limits.
 */
export function buildLocalAiMessages(params: {
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  replyLanguage: 'auto' | 'en' | 'bn';
  responseStyle: 'concise' | 'balanced' | 'detailed';
  customInstructions: string;
  maxMessages?: number;
  maxChars?: number;
}): LocalPromptMessage[] {
  const maxChars = params.maxChars ?? 3500;
  const maxMessages = params.maxMessages ?? (maxChars <= 1600 ? 4 : 6);

  const sysParts = [
    'You are TAJ AI running offline in Local AI mode on the user device.',
    'You have no live web search access. Be honest when you do not know something and never invent URLs or facts.',
  ];
  if (params.replyLanguage === 'bn') {
    sysParts.push('Respond in clear Bengali (বাংলা) whenever possible.');
  } else if (params.replyLanguage === 'en') {
    sysParts.push('Respond in clear, concise English.');
  } else {
    sysParts.push('Reply in the same language as the user (English or Bengali).');
  }
  if (params.responseStyle === 'concise') {
    sysParts.push('Keep your answer short and direct.');
  } else if (params.responseStyle === 'detailed') {
    sysParts.push('Explain clearly with simple examples.');
  }
  const custom = params.customInstructions.trim();
  if (custom) {
    sysParts.push(`User preferences: ${custom.slice(0, 400)}`);
  }

  const nonEmpty = params.history.filter((m) => m.text.trim().length > 0);
  const tail = nonEmpty.slice(-maxMessages);
  const kept: LocalPromptMessage[] = [];
  let chars = 0;

  for (let i = tail.length - 1; i >= 0; i--) {
    const item = tail[i];
    const cleanText = item.text.trim().slice(0, 1800);
    if (kept.length > 0 && chars + cleanText.length > maxChars) {
      break;
    }
    chars += cleanText.length;
    kept.unshift({ role: item.role, content: cleanText });
  }

  return [{ role: 'system', content: sysParts.join(' ') }, ...kept];
}

export function formatVramLabel(vramMB: number): string {
  if (vramMB >= 1024) {
    return `~${(vramMB / 1024).toFixed(1)} GB`;
  }
  return `~${Math.round(vramMB)} MB`;
}

// =============================================================================
// CPU / WASM Local AI Catalog (@huggingface/transformers ONNX Runtime Web)
// Verified sizes directly from Hugging Face Hub blobs API:
// - onnx-community/gemma-3-270m-it-ONNX onnx/model_quantized.onnx_data: 545.0 MB
// - onnx-community/gemma-3-270m-it-ONNX onnx/model_q4.onnx_data: 322.9 MB
// =============================================================================

export type LocalCpuDtype = 'q8' | 'q4';

export interface LocalAiCpuModelOption {
  /** Unique composite ID used in UI & settings: "<repo>::<dtype>" */
  id: string;
  repoId: string;
  dtype: LocalCpuDtype;
  /** Unique file suffix used to scope Cache API inspection & deletion per dtype */
  cacheFileHint: string;
  /** Verified ONNX graph & external weight paths inside HF repo */
  graphFilePath: string;
  dataFilePath: string;
  /** Minimum expected byte length of external weight file to count as fully cached */
  minDataBytes: number;
  label: string;
  sizeMB: number;
  recommendedRamGB: number;
  recommendedForBengali: boolean;
  supportsBengaliNote: {
    en: string;
    bn: string;
  };
  summary: {
    en: string;
    bn: string;
  };
}

export const LOCAL_AI_CPU_MODELS: ReadonlyArray<LocalAiCpuModelOption> = [
  {
    id: 'onnx-community/gemma-3-270m-it-ONNX::q8',
    repoId: 'onnx-community/gemma-3-270m-it-ONNX',
    dtype: 'q8',
    cacheFileHint: 'model_quantized',
    graphFilePath: 'onnx/model_quantized.onnx',
    dataFilePath: 'onnx/model_quantized.onnx_data',
    minDataBytes: 450 * 1024 * 1024,
    label: 'Gemma 3 270M (q8 · CPU)',
    sizeMB: 520,
    recommendedRamGB: 4,
    recommendedForBengali: true,
    supportsBengaliNote: {
      en: 'Recommended for accurate Bengali replies on CPU (no WebGPU needed).',
      bn: 'CPU-তে সঠিক বাংলা উত্তরের জন্য প্রস্তাবিত (WebGPU ছাড়াই চলে)।',
    },
    summary: {
      en: 'Primary ONNX CPU model with native multilingual tokenizer.',
      bn: 'বহুভাষিক টোকেনাইজারসহ প্রধান ONNX CPU মডেল।',
    },
  },
  {
    id: 'onnx-community/gemma-3-270m-it-ONNX::q4',
    repoId: 'onnx-community/gemma-3-270m-it-ONNX',
    dtype: 'q4',
    cacheFileHint: 'model_q4',
    graphFilePath: 'onnx/model_q4.onnx',
    dataFilePath: 'onnx/model_q4.onnx_data',
    minDataBytes: 250 * 1024 * 1024,
    label: 'Gemma 3 270M (q4 · CPU)',
    sizeMB: 308,
    recommendedRamGB: 3,
    recommendedForBengali: false,
    supportsBengaliNote: {
      en: 'Lower RAM & faster startup, though Bengali replies may mix English.',
      bn: 'কম RAM ও দ্রুত লোড হয়, তবে বাংলা উত্তরে ইংরেজি মিশতে পারে।',
    },
    summary: {
      en: 'Optional ultra-light alternative when q8 exceeds Android RAM.',
      bn: 'Android RAM-এ q8 না ধরলে ঐচ্ছিক আল্ট্রা-লাইট বিকল্প।',
    },
  },
];

export const DEFAULT_LOCAL_CPU_MODEL_ID = 'onnx-community/gemma-3-270m-it-ONNX::q8';

export function getLocalCpuModelById(id: string): LocalAiCpuModelOption {
  return (
    LOCAL_AI_CPU_MODELS.find((m) => m.id === id) ?? LOCAL_AI_CPU_MODELS[0]
  );
}

export interface LocalRouteDecision {
  useLocal: boolean;
  backend: 'cpu' | 'webgpu' | null;
  reason:
    | 'prefer_local'
    | 'offline_auto'
    | 'cloud'
    | 'image_requires_cloud'
    | 'no_ready_local';
}

/**
 * Resolves the single best chat route while keeping zero-billing guarantees:
 * - Image attachments always stay on cloud so attachments are never dropped.
 * - Text messages route directly to a READY local model (zero network calls)
 *   when either Prefer Local AI is selected OR the device is offline.
 * - If the preferred backend is not loaded but the other local backend IS ready,
 *   still route to the ready local backend when offline or preferring local.
 */
export function decideChatRoute(params: {
  localAiMode: 'fallback' | 'prefer_local';
  preferredBackend: 'cpu' | 'webgpu';
  cpuReady: boolean;
  webGpuReady: boolean;
  isOffline: boolean;
  hasImages: boolean;
}): LocalRouteDecision {
  if (params.hasImages) {
    return {
      useLocal: false,
      backend: null,
      reason: 'image_requires_cloud',
    };
  }

  let readyBackend: 'cpu' | 'webgpu' | null = null;
  if (params.preferredBackend === 'cpu' && params.cpuReady) {
    readyBackend = 'cpu';
  } else if (params.preferredBackend === 'webgpu' && params.webGpuReady) {
    readyBackend = 'webgpu';
  } else if (params.cpuReady) {
    readyBackend = 'cpu';
  } else if (params.webGpuReady) {
    readyBackend = 'webgpu';
  }

  if (!readyBackend) {
    return {
      useLocal: false,
      backend: null,
      reason: 'no_ready_local',
    };
  }

  if (params.isOffline) {
    return {
      useLocal: true,
      backend: readyBackend,
      reason: 'offline_auto',
    };
  }

  if (params.localAiMode === 'prefer_local') {
    return {
      useLocal: true,
      backend: readyBackend,
      reason: 'prefer_local',
    };
  }

  return {
    useLocal: false,
    backend: null,
    reason: 'cloud',
  };
}

/**
 * Detects browser fetch / offline failures so TAJ AI can fall back directly to
 * a READY local model without waiting or retrying the unreachable cloud endpoint.
 */
export function isNetworkOfflineError(err: unknown, navigatorOnline?: boolean): boolean {
  if (navigatorOnline === false) {
    return true;
  }
  const raw = (
    err instanceof Error ? `${err.name} ${err.message}` : String(err ?? '')
  ).toLowerCase();
  return (
    raw.includes('failed to fetch') ||
    raw.includes('networkerror') ||
    raw.includes('network request failed') ||
    raw.includes('load failed') ||
    raw.includes('fetch failed') ||
    raw.includes('err_internet_disconnected') ||
    raw.includes('err_name_not_resolved') ||
    raw.includes('err_network_changed') ||
    raw.includes('err_connection') ||
    raw.includes('offline')
  );
}

/**
 * Extracts a readable diagnostic message from any thrown value, including
 * Emscripten/ONNX Runtime WASM string throws, numeric abort codes, nested causes,
 * and DOMExceptions.
 */
export function extractRuntimeErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    const namePrefix =
      err.name && err.name !== 'Error' ? `${err.name}: ` : '';
    const msg = (err.message || '').trim();
    const cause = (err as Error & { cause?: unknown }).cause;
    const causeText =
      cause !== undefined && cause !== null
        ? extractRuntimeErrorMessage(cause, '').trim()
        : '';
    if (msg && causeText && !msg.includes(causeText)) {
      return `${namePrefix}${msg} (cause: ${causeText})`;
    }
    if (msg) return `${namePrefix}${msg}`;
    if (causeText) return `${namePrefix}${causeText}`;
    if (err.name) return err.name;
  }
  if (typeof err === 'string' && err.trim()) {
    return err.trim();
  }
  if (typeof err === 'number' && Number.isFinite(err)) {
    return `ONNX Runtime WASM error code ${err} (often caused by insufficient memory or invalid WASM binary).`;
  }
  if (err && typeof err === 'object') {
    const rec = err as { message?: unknown; error?: unknown };
    if (typeof rec.message === 'string' && rec.message.trim()) {
      return rec.message.trim();
    }
    if (typeof rec.error === 'string' && rec.error.trim()) {
      return rec.error.trim();
    }
    try {
      const json = JSON.stringify(err);
      if (json && json !== '{}') return json.slice(0, 420);
    } catch {
      // Ignore stringify errors
    }
  }
  return fallback;
}

export interface WasmProbeResult {
  supported: boolean;
  crossOriginIsolated: boolean;
  numThreads: number;
  isAndroid: boolean;
  isLowMemoryDevice: boolean;
  deviceMemoryGB: number | null;
  reason?: string;
}

export function probeWasmCpuSupport(): WasmProbeResult {
  const { isAndroid, deviceMemoryGB, isLowMemoryDevice } = detectDeviceProfile();
  const hasWasm =
    typeof WebAssembly === 'object' &&
    typeof WebAssembly.compile === 'function' &&
    typeof WebAssembly.instantiate === 'function';
  if (!hasWasm) {
    return {
      supported: false,
      crossOriginIsolated: false,
      numThreads: 1,
      isAndroid,
      isLowMemoryDevice,
      deviceMemoryGB,
      reason: 'WebAssembly is not supported in this browser.',
    };
  }
  const isolated =
    typeof globalThis !== 'undefined' &&
    Boolean((globalThis as { crossOriginIsolated?: boolean }).crossOriginIsolated);
  return {
    supported: true,
    crossOriginIsolated: isolated,
    // Single-threaded WASM works everywhere (including iframes & Android Chrome
    // without COOP/COEP SharedArrayBuffer headers).
    numThreads: isolated && !isLowMemoryDevice ? 2 : 1,
    isAndroid,
    isLowMemoryDevice,
    deviceMemoryGB,
  };
}

export function getCpuPromptMaxChars(
  probe: WasmProbeResult | null
): number {
  if (!probe || probe.isAndroid || probe.isLowMemoryDevice) {
    return 900;
  }
  return 1600;
}

export function getCpuMaxNewTokens(
  probe: WasmProbeResult | null,
  requestedMaxTokens: number
): number {
  const ceiling = !probe || probe.isAndroid || probe.isLowMemoryDevice ? 160 : 256;
  const safeRequested =
    Number.isFinite(requestedMaxTokens) && requestedMaxTokens > 0
      ? requestedMaxTokens
      : ceiling;
  return Math.max(48, Math.min(Math.round(safeRequested), ceiling));
}

/**
 * Builds compact Gemma 3 IT chat messages without a standalone `system` role
 * (verified during testing to produce cleaner, more accurate Bengali responses
 * with onnx-community/gemma-3-270m-it-ONNX).
 */
export function buildGemma3CpuMessages(params: {
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  replyLanguage: 'auto' | 'en' | 'bn';
  responseStyle: 'concise' | 'balanced' | 'detailed';
  customInstructions: string;
  maxChars: number;
}): Array<{ role: 'user' | 'assistant'; content: string }> {
  const maxMessages = params.maxChars <= 1000 ? 4 : 6;
  const nonEmpty = params.history.filter((m) => m.text.trim().length > 0);
  const tail = nonEmpty.slice(-maxMessages);
  const kept: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  let chars = 0;

  for (let i = tail.length - 1; i >= 0; i--) {
    const item = tail[i];
    const cleanText = item.text.trim().slice(0, Math.min(700, params.maxChars));
    if (kept.length > 0 && chars + cleanText.length > params.maxChars) {
      break;
    }
    chars += cleanText.length;
    kept.unshift({ role: item.role, content: cleanText });
  }

  // Ensure conversation starts with a user turn for Gemma 3 chat template compatibility
  while (kept.length > 0 && kept[0].role !== 'user') {
    kept.shift();
  }
  if (kept.length === 0) {
    return [];
  }

  // Merge concise guidance directly into the first user message instead of using
  // a separate system turn, preserving Gemma 3 IT's instruction following.
  const directives: string[] = [];
  if (params.replyLanguage === 'bn') {
    directives.push('বাংলায় সংক্ষেপে ও স্পষ্টভাবে উত্তর দিন।');
  } else if (params.replyLanguage === 'en') {
    directives.push('Reply clearly and concisely in English.');
  }
  if (params.responseStyle === 'concise') {
    directives.push('Keep the answer brief.');
  } else if (params.responseStyle === 'detailed') {
    directives.push('Give a clear explanation.');
  }
  const custom = params.customInstructions.trim();
  if (custom) {
    directives.push(custom.slice(0, 180));
  }

  if (directives.length > 0) {
    kept[0] = {
      role: 'user',
      content: `${directives.join(' ')}\n\n${kept[0].content}`,
    };
  }
  return kept;
}

