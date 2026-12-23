import {
  ZERO_BILLING_POLICY,
  isModelAllowedUnderZeroBudget,
  recordPaidModelBlocked,
} from './costGuard.ts';

export type CloudProviderId = 'gemini' | 'secondary';

export type ProviderFailureKind =
  | 'unconfigured'
  | 'http_429'
  | 'http_503'
  | 'timeout'
  | 'network'
  | 'auth'
  | 'bad_request'
  | 'empty'
  | 'other';

export interface ProviderFailureInfo {
  providerId: CloudProviderId;
  providerLabel: string;
  kind: ProviderFailureKind;
  status?: number;
  message: string;
  cooldownSeconds?: number;
}

export interface ProviderStatus {
  id: CloudProviderId | 'local';
  label: string;
  role: 'primary' | 'secondary_free' | 'local_fallback';
  configured: boolean;
  available: boolean;
  status: 'ready' | 'unconfigured' | 'cooldown' | 'planned' | 'browser_local';
  model: string | null;
  supportsImages: boolean;
  supportsWebSearch: boolean;
  cooldownUntil: number | null;
  note: string;
}

export interface RouterStatusPayload {
  zeroBillingProtection: true;
  automaticPaidFallback: false;
  billingAutoEnable: false;
  paymentRequired: false;
  primaryProvider: CloudProviderId;
  localAiPhase: 'phase_3_available';
  providers: ProviderStatus[];
}

export interface SecondaryProviderConfig {
  name: string;
  baseUrl: string;
  model: string;
  apiKey: string;
  supportsImages: boolean;
}

interface CooldownEntry {
  until: number;
  reason: string;
  kind: ProviderFailureKind;
}

const DEFAULT_PRIMARY_MODEL = 'gemini-helium';
const MIN_COOLDOWN_MS = 10_000;
const MAX_COOLDOWN_MS = 120_000;

const cooldowns = new Map<CloudProviderId, CooldownEntry>();

/**
 * Validates that an optional secondary provider URL is a public HTTPS endpoint
 * (blocks private, loopback, and link-local addresses).
 */
export function isSafePublicHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    // Reject literal private IPv4 ranges
    const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (ipv4) {
      const a = Number(ipv4[1]);
      const b = Number(ipv4[2]);
      if (
        a === 10 ||
        a === 127 ||
        a === 0 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168)
      ) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 0);
}

/**
 * Secondary free-tier provider is ONLY activated when explicitly verified
 * and configured via server-side environment variables.
 * Never activates automatically or invents free providers/quotas.
 */
export function getSecondaryProviderConfig(): SecondaryProviderConfig | null {
  const verifiedFree =
    (process.env.FREE_SECONDARY_ALLOW_FREE_TIER ?? '').trim().toLowerCase() === 'true';
  const apiKey = (process.env.FREE_SECONDARY_API_KEY ?? '').trim();
  const baseUrl = (process.env.FREE_SECONDARY_BASE_URL ?? '').trim();
  const model = (process.env.FREE_SECONDARY_MODEL ?? '').trim();
  const name = (process.env.FREE_SECONDARY_NAME ?? '').trim() || 'Secondary Free Provider';
  const supportsImages =
    (process.env.FREE_SECONDARY_SUPPORTS_IMAGES ?? '').trim().toLowerCase() === 'true';

  if (!verifiedFree || !apiKey || !baseUrl || !model) {
    return null;
  }
  if (!isSafePublicHttpsUrl(baseUrl)) {
    console.warn(
      '[TAJ AI Router] Ignoring FREE_SECONDARY_BASE_URL because it is not a valid public HTTPS URL.'
    );
    return null;
  }
  const modelCheck = isModelAllowedUnderZeroBudget('secondary', model);
  if (!modelCheck.allowed) {
    recordPaidModelBlocked();
    console.warn(`[TAJ AI Router] ${modelCheck.reason}`);
    return null;
  }
  return { name: name.slice(0, 48), baseUrl, model: model.slice(0, 120), apiKey, supportsImages };
}

export function redactSecrets(raw: string): string {
  let out = raw;
  for (const secret of [process.env.GEMINI_API_KEY, process.env.FREE_SECONDARY_API_KEY]) {
    if (secret && secret.trim().length > 6) {
      out = out.split(secret.trim()).join('[redacted]');
    }
  }
  return out;
}

export function sanitizeProviderError(raw: string): string {
  return redactSecrets(raw)
    .replace(/https?:\/\/\S+/g, '')
    .replace(/For more information on this error, head to:\s*/gi, '')
    .replace(/To monitor your current usage, head to:\s*/gi, '')
    .replace(/^\d{3}\s+/, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+\./g, '.')
    .trim()
    .slice(0, 220);
}

export function classifyProviderError(
  providerId: CloudProviderId,
  providerLabel: string,
  err: unknown
): ProviderFailureInfo {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : '';
  const name = err instanceof Error ? err.name : '';
  const status =
    err && typeof err === 'object' && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN;
  const lower = raw.toLowerCase();
  const detail = sanitizeProviderError(raw);

  if (
    name === 'TimeoutError' ||
    name === 'AbortError' ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('etimedout')
  ) {
    return {
      providerId,
      providerLabel,
      kind: 'timeout',
      message: `${providerLabel} timed out before responding.`,
      cooldownSeconds: 20,
    };
  }

  if (
    lower.includes('enotfound') ||
    lower.includes('econnreset') ||
    lower.includes('econnrefused') ||
    lower.includes('fetch failed') ||
    lower.includes('network')
  ) {
    return {
      providerId,
      providerLabel,
      kind: 'network',
      message: detail
        ? `Network error contacting ${providerLabel}: ${detail}`
        : `Network error contacting ${providerLabel}.`,
      cooldownSeconds: 20,
    };
  }

  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota') || lower.includes('too_many_requests')) {
    return {
      providerId,
      providerLabel,
      kind: 'http_429',
      status: 429,
      message: detail
        ? `${providerLabel} quota or rate limit exceeded (HTTP 429): ${detail}`
        : `${providerLabel} quota or rate limit exceeded (HTTP 429).`,
      cooldownSeconds: 30,
    };
  }

  if (status === 503 || lower.includes('service unavailable') || lower.includes('overloaded')) {
    return {
      providerId,
      providerLabel,
      kind: 'http_503',
      status: 503,
      message: detail
        ? `${providerLabel} is temporarily unavailable (HTTP 503): ${detail}`
        : `${providerLabel} is temporarily unavailable (HTTP 503).`,
      cooldownSeconds: 20,
    };
  }

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied')
  ) {
    return {
      providerId,
      providerLabel,
      kind: 'auth',
      status: Number.isNaN(status) ? 403 : status,
      message: detail
        ? `${providerLabel} API key rejected or restricted (HTTP ${Number.isNaN(status) ? 403 : status}): ${detail}`
        : `${providerLabel} API key rejected or restricted. Check Settings > Secrets.`,
      cooldownSeconds: 60,
    };
  }

  if (status === 400 || lower.includes('invalid_argument')) {
    return {
      providerId,
      providerLabel,
      kind: 'bad_request',
      status: 400,
      message: detail
        ? `${providerLabel} rejected the request (HTTP 400): ${detail}`
        : `${providerLabel} rejected the request (HTTP 400).`,
    };
  }

  return {
    providerId,
    providerLabel,
    kind: 'other',
    ...(Number.isNaN(status) ? {} : { status }),
    message: detail
      ? `${providerLabel} failed${Number.isNaN(status) ? '' : ` (HTTP ${status})`}: ${detail}`
      : `${providerLabel} could not complete this request.`,
    cooldownSeconds: status >= 500 ? 15 : undefined,
  };
}

export function markProviderCooldown(
  providerId: CloudProviderId,
  info: ProviderFailureInfo,
  retryAfterHeader?: string | null
): void {
  if (!info.cooldownSeconds) return;
  let durationMs = info.cooldownSeconds * 1000;
  if (retryAfterHeader) {
    const parsedSec = Number(retryAfterHeader);
    if (!Number.isNaN(parsedSec) && parsedSec > 0) {
      durationMs = parsedSec * 1000;
    }
  }
  durationMs = Math.max(MIN_COOLDOWN_MS, Math.min(MAX_COOLDOWN_MS, durationMs));
  cooldowns.set(providerId, {
    until: Date.now() + durationMs,
    reason: info.message,
    kind: info.kind,
  });
}

export function clearProviderCooldown(providerId: CloudProviderId): void {
  cooldowns.delete(providerId);
}

export function getActiveCooldown(providerId: CloudProviderId): CooldownEntry | null {
  const entry = cooldowns.get(providerId);
  if (!entry) return null;
  if (Date.now() >= entry.until) {
    cooldowns.delete(providerId);
    return null;
  }
  return entry;
}

export function isRetryableForFallback(kind: ProviderFailureKind): boolean {
  return (
    kind === 'http_429' ||
    kind === 'http_503' ||
    kind === 'timeout' ||
    kind === 'network' ||
    kind === 'auth' ||
    kind === 'unconfigured' ||
    kind === 'other'
  );
}

export function getRouterStatus(): RouterStatusPayload {
  const geminiReady = isGeminiConfigured();
  const geminiCooldown = getActiveCooldown('gemini');

  const secondaryCfg = getSecondaryProviderConfig();
  const secondaryCooldown = getActiveCooldown('secondary');

  const secondaryFlagRaw = (process.env.FREE_SECONDARY_ALLOW_FREE_TIER ?? '')
    .trim()
    .toLowerCase();
  const secondaryHasKey = Boolean((process.env.FREE_SECONDARY_API_KEY ?? '').trim());

  const secondaryModelRaw = (process.env.FREE_SECONDARY_MODEL ?? '').trim();
  const secondaryModelCheck = secondaryModelRaw
    ? isModelAllowedUnderZeroBudget('secondary', secondaryModelRaw)
    : { allowed: true };

  let secondaryNote =
    'Not configured. Only activates when a verified free-tier API key, HTTPS endpoint, and model are configured in server secrets.';
  if (secondaryCfg) {
    secondaryNote = secondaryCooldown
      ? `Temporarily paused after an error (${Math.max(1, Math.ceil((secondaryCooldown.until - Date.now()) / 1000))}s remaining).`
      : 'Configured as secondary free-tier cloud provider.';
  } else if (secondaryHasKey && secondaryFlagRaw !== 'true') {
    secondaryNote =
      'Paused by zero-billing guard. Set FREE_SECONDARY_ALLOW_FREE_TIER=true only after confirming a free tier.';
  } else if (secondaryModelRaw && !secondaryModelCheck.allowed) {
    secondaryNote =
      secondaryModelCheck.reason || 'Secondary model blocked by zero-billing policy.';
  }

  return {
    zeroBillingProtection: ZERO_BILLING_POLICY.zeroBillingProtection,
    automaticPaidFallback: ZERO_BILLING_POLICY.automaticPaidFallback,
    billingAutoEnable: ZERO_BILLING_POLICY.billingAutoEnable,
    paymentRequired: ZERO_BILLING_POLICY.paymentRequired,
    primaryProvider: 'gemini',
    localAiPhase: 'phase_3_available',
    providers: [
      {
        id: 'gemini',
        label: 'Google Gemini',
        role: 'primary',
        configured: geminiReady,
        available: geminiReady && !geminiCooldown,
        status: !geminiReady
          ? 'unconfigured'
          : geminiCooldown
            ? 'cooldown'
            : 'ready',
        model: DEFAULT_PRIMARY_MODEL,
        supportsImages: true,
        supportsWebSearch: true,
        cooldownUntil: geminiCooldown ? geminiCooldown.until : null,
        note: !geminiReady
          ? 'GEMINI_API_KEY is not set in server secrets.'
          : geminiCooldown
            ? `Cooling down after ${geminiCooldown.kind} (${Math.max(1, Math.ceil((geminiCooldown.until - Date.now()) / 1000))}s remaining).`
            : 'Primary free-tier cloud provider.',
      },
      {
        id: 'secondary',
        label: secondaryCfg ? secondaryCfg.name : 'Secondary Free Provider',
        role: 'secondary_free',
        configured: Boolean(secondaryCfg),
        available: Boolean(secondaryCfg) && !secondaryCooldown,
        status: !secondaryCfg
          ? 'unconfigured'
          : secondaryCooldown
            ? 'cooldown'
            : 'ready',
        model: secondaryCfg ? secondaryCfg.model : null,
        supportsImages: false,
        supportsWebSearch: false,
        cooldownUntil: secondaryCooldown ? secondaryCooldown.until : null,
        note: secondaryNote,
      },
      {
        id: 'local',
        label: 'Local AI (On-Device)',
        role: 'local_fallback',
        configured: true,
        available: true,
        status: 'browser_local',
        model: 'WebGPU / WebLLM',
        supportsImages: false,
        supportsWebSearch: false,
        cooldownUntil: null,
        note: 'Runs locally in your browser via WebGPU at zero API cost. Download a model manually in Settings > Local AI.',
      },
    ],
  };
}

/**
 * Calls a configured OpenAI-compatible free-tier secondary provider with SSE streaming.
 * Uses a strict timeout, zero retries, and zero hardcoded vendor assumptions.
 */
export async function streamSecondaryProvider(params: {
  config: SecondaryProviderConfig;
  systemInstruction: string;
  messages: Array<{ role: 'user' | 'assistant'; text: string }>;
  maxOutputTokens?: number;
  signal: AbortSignal;
  onDelta: (text: string) => void;
  onUsage?: (usage: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  }) => void;
}): Promise<boolean> {
  const { config, systemInstruction, messages, maxOutputTokens, signal, onDelta, onUsage } = params;
  const endpoint = `${config.baseUrl.replace(/\/+$/, '')}/chat/completions`;

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), 30_000);
  const onParentAbort = () => timeoutController.abort();
  signal.addEventListener('abort', onParentAbort, { once: true });

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
        'User-Agent': 'taj-ai-zero-budget-router',
      },
      body: JSON.stringify({
        model: config.model,
        stream: true,
        ...(typeof maxOutputTokens === 'number' && maxOutputTokens > 0
          ? { max_tokens: maxOutputTokens }
          : {}),
        messages: [
          { role: 'system', content: systemInstruction },
          ...messages.map((m) => ({
            role: m.role,
            content: m.text,
          })),
        ],
      }),
      signal: timeoutController.signal,
    });

    if (!response.ok) {
      let bodyText = '';
      try {
        bodyText = await response.text();
      } catch {
        // Ignore body read error
      }
      const err = new Error(bodyText || `HTTP ${response.status}`) as Error & {
        status?: number;
        retryAfter?: string | null;
      };
      err.status = response.status;
      err.retryAfter = response.headers.get('retry-after');
      throw err;
    }

    if (!response.body) {
      throw new Error('Secondary provider returned an empty response stream.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let emitted = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payload) as {
            choices?: Array<{ delta?: { content?: string } }>;
            usage?: {
              prompt_tokens?: number;
              completion_tokens?: number;
              total_tokens?: number;
            };
          };
          const chunk = parsed.choices?.[0]?.delta?.content;
          if (typeof chunk === 'string' && chunk.length > 0) {
            emitted = true;
            onDelta(chunk);
          }
          if (parsed.usage && onUsage) {
            onUsage({
              inputTokens: parsed.usage.prompt_tokens,
              outputTokens: parsed.usage.completion_tokens,
              totalTokens: parsed.usage.total_tokens,
            });
          }
        } catch {
          // Skip malformed SSE line
        }
      }
    }

    return emitted;
  } finally {
    clearTimeout(timeoutId);
    signal.removeEventListener('abort', onParentAbort);
  }
}

export function getCandidateProviders(hasImages: boolean): CloudProviderId[] {
  const candidates: CloudProviderId[] = [];
  if (isGeminiConfigured()) {
    candidates.push('gemini');
  }
  const secondary = getSecondaryProviderConfig();
  if (secondary && !hasImages) {
    candidates.push('secondary');
  }
  return candidates;
}

export function resetRouterCooldownsForTest(): void {
  cooldowns.clear();
}
