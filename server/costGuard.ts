import crypto from 'node:crypto';
import type { CloudProviderId, ProviderFailureKind } from './router.ts';

/**
 * Immutable zero-billing policy constants.
 * Cannot be overridden by environment variables or client requests.
 */
export const ZERO_BILLING_POLICY = Object.freeze({
  zeroBillingProtection: true as const,
  automaticPaidFallback: false as const,
  billingAutoEnable: false as const,
  paymentRequired: false as const,
  primaryModelAllowlist: Object.freeze(['gemini-helium'] as const),
});

/**
 * Patterns for known paid-only or high-cost model IDs that must never be
 * invoked automatically under the strict zero-budget policy.
 */
const PAID_MODEL_BLOCKLIST_PATTERNS: ReadonlyArray<RegExp> = [
  /^gemini-4-neon/i,
  /^gemini-4-carbon/i,
  /^gemini-3(\.\d+)?-pro/i,
  /^gemini-2\.5-pro/i,
  /^gemini-1\.5-pro/i,
  /^imagen/i,
  /^veo/i,
  /^gpt-4o/i,
  /^gpt-4(\.|-|$)/i,
  /^o1(-|$)/i,
  /^o3(-|$)/i,
  /^claude-(3|4)/i,
];

export interface CostLimitsConfig {
  maxRequestsPerMinute: number;
  maxRequestsPerHour: number;
  maxRequestsPerDay: number;
  maxDailyTokens: number;
  maxOutputTokens: number;
  maxInputChars: number;
  maxHistoryMessages: number;
  minRequestIntervalMs: number;
  dedupeWindowMs: number;
  maxRetryBurstPerMinute: number;
}

export interface ClientLimitOverrides {
  maxRequestsPerDay?: number;
  maxDailyTokens?: number;
  maxOutputTokens?: number;
}

export interface UsageTokenStats {
  reportedInputTokens: number;
  reportedOutputTokens: number;
  reportedTotalTokens: number;
  estimatedInputTokens: number;
  estimatedOutputTokens: number;
  thoughtTokens: number;
  cachedTokens: number;
}

export interface ProviderUsageSnapshot extends UsageTokenStats {
  providerId: CloudProviderId;
  requestsAttempted: number;
  requestsSucceeded: number;
  requestsFailed: number;
  quotaErrors429: number;
  serviceErrors503: number;
  timeoutErrors: number;
  networkErrors: number;
  authErrors: number;
  lastQuotaErrorAt: number | null;
  lastQuotaErrorMessage: string | null;
}

export interface CostGuardWarning {
  code:
    | 'daily_requests_near_limit'
    | 'daily_requests_reached'
    | 'daily_tokens_near_limit'
    | 'daily_tokens_reached'
    | 'provider_quota_429'
    | 'search_quota_429'
    | 'paid_model_blocked';
  message: string;
}

export interface UsageStatusPayload {
  policy: {
    zeroBillingProtection: true;
    automaticPaidFallback: false;
    billingAutoEnable: false;
    paymentRequired: false;
    primaryModelAllowlist: string[];
  };
  trackingScope: 'server_session';
  dayKey: string;
  budgetState: 'ok' | 'warning' | 'exhausted';
  limits: CostLimitsConfig;
  current: {
    requestsLastMinute: number;
    requestsLastHour: number;
    requestsToday: number;
    tokensTodayTotal: number;
    reportedTokensToday: number;
    estimatedTokensToday: number;
    requestsBlockedByLimit: number;
    duplicatesPrevented: number;
    retryLoopsBlocked: number;
    paidModelsBlocked: number;
    searchQuotaErrors429: number;
    titleRequestsSkipped: number;
  };
  providers: ProviderUsageSnapshot[];
  warnings: CostGuardWarning[];
  lastSearchQuotaErrorAt: number | null;
  lastSearchQuotaErrorMessage: string | null;
  resetNote: string;
}

export interface GuardDecision {
  allowed: boolean;
  code?:
    | 'rate_limit_minute'
    | 'rate_limit_hour'
    | 'rate_limit_day'
    | 'token_limit_day'
    | 'duplicate_request'
    | 'request_too_fast'
    | 'retry_loop_blocked'
    | 'paid_model_blocked';
  status?: number;
  retryAfterSeconds?: number;
  message?: string;
  fingerprint?: string;
  effectiveLimits: CostLimitsConfig;
}

function parsePositiveIntEnv(name: string, fallback: number, min: number, max: number): number {
  const raw = process.env[name];
  if (!raw || !raw.trim()) return fallback;
  const parsed = Number(raw.trim());
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.max(min, Math.min(max, Math.floor(parsed)));
}

/**
 * Returns the server-enforced hard cost protection limits.
 * Environment variables can adjust these within safe zero-budget bounds.
 */
export function getServerHardLimits(): CostLimitsConfig {
  return {
    maxRequestsPerMinute: parsePositiveIntEnv('TAJ_MAX_REQUESTS_PER_MINUTE', 6, 1, 30),
    maxRequestsPerHour: parsePositiveIntEnv('TAJ_MAX_REQUESTS_PER_HOUR', 40, 1, 200),
    maxRequestsPerDay: parsePositiveIntEnv('TAJ_MAX_REQUESTS_PER_DAY', 120, 1, 1000),
    maxDailyTokens: parsePositiveIntEnv('TAJ_MAX_DAILY_EST_TOKENS', 120_000, 1000, 1_000_000),
    maxOutputTokens: parsePositiveIntEnv('TAJ_MAX_OUTPUT_TOKENS', 1024, 128, 4096),
    maxInputChars: parsePositiveIntEnv('TAJ_MAX_INPUT_CHARS_PER_REQUEST', 12_000, 1000, 32_000),
    maxHistoryMessages: parsePositiveIntEnv('TAJ_MAX_HISTORY_MESSAGES', 16, 2, 30),
    minRequestIntervalMs: parsePositiveIntEnv('TAJ_MIN_REQUEST_INTERVAL_MS', 1500, 0, 15_000),
    dedupeWindowMs: parsePositiveIntEnv('TAJ_DEDUPE_WINDOW_MS', 12_000, 0, 60_000),
    maxRetryBurstPerMinute: parsePositiveIntEnv('TAJ_MAX_RETRY_BURST_PER_MINUTE', 3, 1, 10),
  };
}

/**
 * Client-configurable limits can ONLY tighten (never raise) server hard caps.
 */
export function resolveEffectiveLimits(overrides?: ClientLimitOverrides): CostLimitsConfig {
  const hard = getServerHardLimits();
  if (!overrides) return hard;

  const clampOptional = (raw: unknown, max: number, min: number): number => {
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return max;
    return Math.max(min, Math.min(max, Math.floor(raw)));
  };

  return {
    ...hard,
    maxRequestsPerDay: clampOptional(overrides.maxRequestsPerDay, hard.maxRequestsPerDay, 5),
    maxDailyTokens: clampOptional(overrides.maxDailyTokens, hard.maxDailyTokens, 2000),
    maxOutputTokens: clampOptional(overrides.maxOutputTokens, hard.maxOutputTokens, 128),
  };
}

export function isModelAllowedUnderZeroBudget(
  providerId: CloudProviderId,
  model: string
): { allowed: boolean; reason?: string } {
  const clean = model.trim();
  if (!clean) {
    return { allowed: false, reason: 'Model name is empty.' };
  }
  for (const pattern of PAID_MODEL_BLOCKLIST_PATTERNS) {
    if (pattern.test(clean)) {
      return {
        allowed: false,
        reason: `Model "${clean}" is blocked by the zero-billing policy (paid/high-cost model pattern).`,
      };
    }
  }
  if (
    providerId === 'gemini' &&
    !(ZERO_BILLING_POLICY.primaryModelAllowlist as ReadonlyArray<string>).includes(clean)
  ) {
    return {
      allowed: false,
      reason: `Primary Gemini model "${clean}" is not in the approved free-tier allowlist (${ZERO_BILLING_POLICY.primaryModelAllowlist.join(', ')}).`,
    };
  }
  return { allowed: true };
}

export function estimateTokensFromText(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  // Conservative bilingual heuristic: Bengali UTF-16 code units often take more tokens than ASCII
  let nonAscii = 0;
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed.charCodeAt(i) > 127) nonAscii += 1;
  }
  const ascii = trimmed.length - nonAscii;
  return Math.max(1, Math.ceil(ascii / 4 + nonAscii / 2));
}

function getUtcDayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

function createEmptyProviderUsage(providerId: CloudProviderId): ProviderUsageSnapshot {
  return {
    providerId,
    requestsAttempted: 0,
    requestsSucceeded: 0,
    requestsFailed: 0,
    quotaErrors429: 0,
    serviceErrors503: 0,
    timeoutErrors: 0,
    networkErrors: 0,
    authErrors: 0,
    reportedInputTokens: 0,
    reportedOutputTokens: 0,
    reportedTotalTokens: 0,
    estimatedInputTokens: 0,
    estimatedOutputTokens: 0,
    thoughtTokens: 0,
    cachedTokens: 0,
    lastQuotaErrorAt: null,
    lastQuotaErrorMessage: null,
  };
}

interface RecentFingerprintEntry {
  at: number;
  outcome: 'in_flight' | 'ok' | 'error';
  failureCountInWindow: number;
}

interface CostGuardState {
  dayKey: string;
  requestTimestamps: number[];
  retryErrorTimestamps: number[];
  lastRequestAt: number;
  requestsBlockedByLimit: number;
  duplicatesPrevented: number;
  retryLoopsBlocked: number;
  paidModelsBlocked: number;
  searchQuotaErrors429: number;
  lastSearchQuotaErrorAt: number | null;
  lastSearchQuotaErrorMessage: string | null;
  titleRequestsSkipped: number;
  providers: Record<CloudProviderId, ProviderUsageSnapshot>;
  fingerprints: Map<string, RecentFingerprintEntry>;
}

const state: CostGuardState = {
  dayKey: getUtcDayKey(),
  requestTimestamps: [],
  retryErrorTimestamps: [],
  lastRequestAt: 0,
  requestsBlockedByLimit: 0,
  duplicatesPrevented: 0,
  retryLoopsBlocked: 0,
  paidModelsBlocked: 0,
  searchQuotaErrors429: 0,
  lastSearchQuotaErrorAt: null,
  lastSearchQuotaErrorMessage: null,
  titleRequestsSkipped: 0,
  providers: {
    gemini: createEmptyProviderUsage('gemini'),
    secondary: createEmptyProviderUsage('secondary'),
  },
  fingerprints: new Map(),
};

function rolloverIfNewDay(now = Date.now()): void {
  const currentKey = getUtcDayKey(now);
  if (state.dayKey !== currentKey) {
    state.dayKey = currentKey;
    state.requestTimestamps = state.requestTimestamps.filter((ts) => now - ts < 3_600_000);
    state.retryErrorTimestamps = state.retryErrorTimestamps.filter((ts) => now - ts < 60_000);
    state.requestsBlockedByLimit = 0;
    state.duplicatesPrevented = 0;
    state.retryLoopsBlocked = 0;
    state.paidModelsBlocked = 0;
    state.searchQuotaErrors429 = 0;
    state.lastSearchQuotaErrorAt = null;
    state.lastSearchQuotaErrorMessage = null;
    state.titleRequestsSkipped = 0;
    state.providers.gemini = createEmptyProviderUsage('gemini');
    state.providers.secondary = createEmptyProviderUsage('secondary');
    state.fingerprints.clear();
  }
}

function pruneOldEntries(now: number, dedupeWindowMs: number): void {
  // Keep only last 24h of timestamps
  state.requestTimestamps = state.requestTimestamps.filter((ts) => now - ts < 86_400_000);
  state.retryErrorTimestamps = state.retryErrorTimestamps.filter((ts) => now - ts < 60_000);
  const ttl = Math.max(dedupeWindowMs, 60_000);
  for (const [fp, entry] of state.fingerprints.entries()) {
    if (entry.outcome !== 'in_flight' && now - entry.at > ttl) {
      state.fingerprints.delete(fp);
    }
  }
}

function getTodayTokenTotals(): {
  reported: number;
  estimated: number;
  combined: number;
} {
  let reported = 0;
  let estimated = 0;
  for (const id of ['gemini', 'secondary'] as const) {
    const p = state.providers[id];
    reported += p.reportedTotalTokens;
    estimated += p.estimatedInputTokens + p.estimatedOutputTokens;
  }
  // Prefer reported tokens where available; add estimated only for calls that lacked reported counts
  return {
    reported,
    estimated,
    combined: reported + estimated,
  };
}

export function buildRequestFingerprint(
  messages: Array<{ role: 'user' | 'assistant'; text: string; image?: { data: string; mimeType: string } | null }>
): string {
  const hash = crypto.createHash('sha256');
  const tail = messages.slice(-4);
  for (const msg of tail) {
    hash.update(msg.role);
    hash.update('\0');
    hash.update(msg.text.trim().replace(/\s+/g, ' ').toLowerCase());
    hash.update('\0');
    if (msg.image) {
      hash.update(`img:${msg.image.mimeType}:${msg.image.data.length}:${msg.image.data.slice(0, 64)}`);
    }
    hash.update('\n');
  }
  return hash.digest('hex').slice(0, 24);
}

/**
 * Checks zero-billing rate limits, token budgets, duplicate requests,
 * and retry-loop bursts BEFORE calling any cloud provider.
 */
export function evaluateChatRequestGuard(params: {
  messages: Array<{ role: 'user' | 'assistant'; text: string; image?: { data: string; mimeType: string } | null }>;
  overrides?: ClientLimitOverrides;
  isRegenerate?: boolean;
  now?: number;
}): GuardDecision {
  const now = params.now ?? Date.now();
  rolloverIfNewDay(now);
  const limits = resolveEffectiveLimits(params.overrides);
  pruneOldEntries(now, limits.dedupeWindowMs);

  const requestsLastMinute = state.requestTimestamps.filter((ts) => now - ts < 60_000).length;
  const requestsLastHour = state.requestTimestamps.filter((ts) => now - ts < 3_600_000).length;
  const requestsToday = state.requestTimestamps.length;
  const tokenTotals = getTodayTokenTotals();

  // 1. Daily hard limits
  if (requestsToday >= limits.maxRequestsPerDay) {
    state.requestsBlockedByLimit += 1;
    return {
      allowed: false,
      code: 'rate_limit_day',
      status: 429,
      retryAfterSeconds: 3600,
      message: `Daily zero-budget request limit reached (${requestsToday}/${limits.maxRequestsPerDay}). No paid billing will be enabled. You can adjust limits in Settings or wait until the next UTC day reset.`,
      effectiveLimits: limits,
    };
  }

  if (tokenTotals.combined >= limits.maxDailyTokens) {
    state.requestsBlockedByLimit += 1;
    return {
      allowed: false,
      code: 'token_limit_day',
      status: 429,
      retryAfterSeconds: 3600,
      message: `Daily zero-budget token limit reached (${tokenTotals.combined.toLocaleString()}/${limits.maxDailyTokens.toLocaleString()} tokens). Zero-billing protection paused further cloud requests.`,
      effectiveLimits: limits,
    };
  }

  // 2. Minute & hour request rate limits
  if (requestsLastMinute >= limits.maxRequestsPerMinute) {
    state.requestsBlockedByLimit += 1;
    return {
      allowed: false,
      code: 'rate_limit_minute',
      status: 429,
      retryAfterSeconds: 20,
      message: `Zero-budget limit: max ${limits.maxRequestsPerMinute} requests per minute reached. Please wait a moment before sending again.`,
      effectiveLimits: limits,
    };
  }

  if (requestsLastHour >= limits.maxRequestsPerHour) {
    state.requestsBlockedByLimit += 1;
    return {
      allowed: false,
      code: 'rate_limit_hour',
      status: 429,
      retryAfterSeconds: 120,
      message: `Zero-budget limit: max ${limits.maxRequestsPerHour} requests per hour reached. Please try again later.`,
      effectiveLimits: limits,
    };
  }

  // 3. Minimum interval burst throttle
  if (
    limits.minRequestIntervalMs > 0 &&
    state.lastRequestAt > 0 &&
    now - state.lastRequestAt < limits.minRequestIntervalMs
  ) {
    state.duplicatesPrevented += 1;
    const waitSec = Math.max(1, Math.ceil((limits.minRequestIntervalMs - (now - state.lastRequestAt)) / 1000));
    return {
      allowed: false,
      code: 'request_too_fast',
      status: 429,
      retryAfterSeconds: waitSec,
      message: `Please wait ${waitSec}s before sending another request (burst protection active).`,
      effectiveLimits: limits,
    };
  }

  // 4. Duplicate & retry-loop protection
  const fingerprint = buildRequestFingerprint(params.messages);
  const existing = state.fingerprints.get(fingerprint);

  if (existing) {
    if (existing.outcome === 'in_flight') {
      state.duplicatesPrevented += 1;
      return {
        allowed: false,
        code: 'duplicate_request',
        status: 429,
        retryAfterSeconds: 5,
        message: 'An identical request is already running. Duplicate call prevented to save your free quota.',
        effectiveLimits: limits,
      };
    }

    if (existing.outcome === 'ok' && !params.isRegenerate && now - existing.at < limits.dedupeWindowMs) {
      state.duplicatesPrevented += 1;
      const waitSec = Math.max(1, Math.ceil((limits.dedupeWindowMs - (now - existing.at)) / 1000));
      return {
        allowed: false,
        code: 'duplicate_request',
        status: 429,
        retryAfterSeconds: waitSec,
        message: `Repeated identical request blocked to preserve free quota. Try again in ${waitSec}s or edit your prompt.`,
        effectiveLimits: limits,
      };
    }

    if (
      existing.outcome === 'error' &&
      existing.failureCountInWindow >= limits.maxRetryBurstPerMinute &&
      now - existing.at < 60_000
    ) {
      state.retryLoopsBlocked += 1;
      return {
        allowed: false,
        code: 'retry_loop_blocked',
        status: 429,
        retryAfterSeconds: 30,
        message:
          'Retry loop protection paused repeated attempts after consecutive errors. Please wait 30s before retrying.',
        effectiveLimits: limits,
      };
    }
  }

  // Global retry-loop brake if many failed requests occurred within 60s
  if (state.retryErrorTimestamps.length >= limits.maxRetryBurstPerMinute * 2) {
    state.retryLoopsBlocked += 1;
    return {
      allowed: false,
      code: 'retry_loop_blocked',
      status: 429,
      retryAfterSeconds: 30,
      message:
        'Multiple cloud failures occurred in the last minute. Retry loop protection paused requests for 30s to protect free quota.',
      effectiveLimits: limits,
    };
  }

  // Reserve slot
  state.lastRequestAt = now;
  state.requestTimestamps.push(now);
  state.fingerprints.set(fingerprint, {
    at: now,
    outcome: 'in_flight',
    failureCountInWindow: existing && now - existing.at < 60_000 ? existing.failureCountInWindow : 0,
  });

  return {
    allowed: true,
    fingerprint,
    effectiveLimits: limits,
  };
}

export function completeRequestFingerprint(
  fingerprint: string | undefined,
  outcome: 'ok' | 'error' | 'aborted'
): void {
  if (!fingerprint) return;
  const now = Date.now();
  const prev = state.fingerprints.get(fingerprint);
  if (outcome === 'aborted') {
    state.fingerprints.delete(fingerprint);
    return;
  }
  if (outcome === 'ok') {
    state.fingerprints.set(fingerprint, {
      at: now,
      outcome: 'ok',
      failureCountInWindow: 0,
    });
  } else {
    state.retryErrorTimestamps.push(now);
    const prevCount = prev && now - prev.at < 60_000 ? prev.failureCountInWindow : 0;
    state.fingerprints.set(fingerprint, {
      at: now,
      outcome: 'error',
      failureCountInWindow: prevCount + 1,
    });
  }
}

/**
 * Compact conversation context sent to cloud providers to save tokens.
 * Never alters the full conversation history stored in the user's browser.
 */
export function compactMessagesForBudget<
  T extends { role: 'user' | 'assistant'; text: string; image?: { data: string; mimeType: string } | null }
>(messages: T[], limits: CostLimitsConfig): { messages: T[]; compacted: boolean } {
  const originalCount = messages.length;
  let candidate = messages.slice(-limits.maxHistoryMessages);
  let compacted = candidate.length < originalCount;

  // Always preserve the latest user message (truncate only if absurdly long)
  const latest = candidate[candidate.length - 1];
  let totalChars = latest.text.length;
  const kept: T[] = [latest];

  for (let i = candidate.length - 2; i >= 0; i--) {
    const msg = candidate[i];
    if (totalChars + msg.text.length > limits.maxInputChars) {
      compacted = true;
      break;
    }
    totalChars += msg.text.length;
    kept.unshift(msg);
  }

  // Ensure the kept slice starts on a user turn when possible
  while (kept.length > 1 && kept[0].role === 'assistant') {
    kept.shift();
    compacted = true;
  }

  return { messages: kept, compacted };
}

export function recordPaidModelBlocked(): void {
  rolloverIfNewDay();
  state.paidModelsBlocked += 1;
}

export function recordSearchQuotaError(message: string): void {
  rolloverIfNewDay();
  state.searchQuotaErrors429 += 1;
  state.lastSearchQuotaErrorAt = Date.now();
  state.lastSearchQuotaErrorMessage = message.slice(0, 220);
}

export function recordTitleSkipped(): void {
  rolloverIfNewDay();
  state.titleRequestsSkipped += 1;
}

export function canRunOptionalTitleRequest(): boolean {
  rolloverIfNewDay();
  const limits = getServerHardLimits();
  const now = Date.now();
  pruneOldEntries(now, limits.dedupeWindowMs);
  const requestsToday = state.requestTimestamps.length;
  const tokenTotals = getTodayTokenTotals();
  // Skip optional background auto-titling when >= 80% of daily budget is used
  if (requestsToday >= Math.floor(limits.maxRequestsPerDay * 0.8)) {
    state.titleRequestsSkipped += 1;
    return false;
  }
  if (tokenTotals.combined >= Math.floor(limits.maxDailyTokens * 0.8)) {
    state.titleRequestsSkipped += 1;
    return false;
  }
  return true;
}

export function recordProviderAttempt(providerId: CloudProviderId): void {
  rolloverIfNewDay();
  state.providers[providerId].requestsAttempted += 1;
}

export function recordProviderSuccess(params: {
  providerId: CloudProviderId;
  reportedUsage?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
    thoughtTokens?: number;
    cachedTokens?: number;
  };
  inputTextForEstimate: string;
  outputTextForEstimate: string;
}): void {
  rolloverIfNewDay();
  const p = state.providers[params.providerId];
  p.requestsSucceeded += 1;

  const u = params.reportedUsage;
  const hasReportedTotal =
    u &&
    ((typeof u.totalTokens === 'number' && u.totalTokens > 0) ||
      (typeof u.inputTokens === 'number' && u.inputTokens > 0) ||
      (typeof u.outputTokens === 'number' && u.outputTokens > 0));

  if (hasReportedTotal && u) {
    const inp = Math.max(0, Math.floor(u.inputTokens ?? 0));
    const out = Math.max(0, Math.floor(u.outputTokens ?? 0));
    const tot = Math.max(inp + out, Math.floor(u.totalTokens ?? inp + out));
    p.reportedInputTokens += inp;
    p.reportedOutputTokens += out;
    p.reportedTotalTokens += tot;
    p.thoughtTokens += Math.max(0, Math.floor(u.thoughtTokens ?? 0));
    p.cachedTokens += Math.max(0, Math.floor(u.cachedTokens ?? 0));
  } else {
    p.estimatedInputTokens += estimateTokensFromText(params.inputTextForEstimate);
    p.estimatedOutputTokens += estimateTokensFromText(params.outputTextForEstimate);
  }
}

export function recordProviderFailure(
  providerId: CloudProviderId,
  kind: ProviderFailureKind,
  message: string
): void {
  rolloverIfNewDay();
  const p = state.providers[providerId];
  p.requestsFailed += 1;
  if (kind === 'http_429') {
    p.quotaErrors429 += 1;
    p.lastQuotaErrorAt = Date.now();
    p.lastQuotaErrorMessage = message.slice(0, 220);
  } else if (kind === 'http_503') {
    p.serviceErrors503 += 1;
  } else if (kind === 'timeout') {
    p.timeoutErrors += 1;
  } else if (kind === 'network') {
    p.networkErrors += 1;
  } else if (kind === 'auth') {
    p.authErrors += 1;
  }
}

export function getUsageStatus(overrides?: ClientLimitOverrides): UsageStatusPayload {
  const now = Date.now();
  rolloverIfNewDay(now);
  const limits = resolveEffectiveLimits(overrides);
  pruneOldEntries(now, limits.dedupeWindowMs);

  const requestsLastMinute = state.requestTimestamps.filter((ts) => now - ts < 60_000).length;
  const requestsLastHour = state.requestTimestamps.filter((ts) => now - ts < 3_600_000).length;
  const requestsToday = state.requestTimestamps.length;
  const tokenTotals = getTodayTokenTotals();

  const warnings: CostGuardWarning[] = [];
  let budgetState: 'ok' | 'warning' | 'exhausted' = 'ok';

  if (requestsToday >= limits.maxRequestsPerDay) {
    budgetState = 'exhausted';
    warnings.push({
      code: 'daily_requests_reached',
      message: `Daily request limit reached (${requestsToday}/${limits.maxRequestsPerDay}). Cloud requests are paused until reset or limit update.`,
    });
  } else if (requestsToday >= Math.ceil(limits.maxRequestsPerDay * 0.8)) {
    budgetState = 'warning';
    warnings.push({
      code: 'daily_requests_near_limit',
      message: `Approaching daily request limit (${requestsToday}/${limits.maxRequestsPerDay}).`,
    });
  }

  if (tokenTotals.combined >= limits.maxDailyTokens) {
    budgetState = 'exhausted';
    warnings.push({
      code: 'daily_tokens_reached',
      message: `Daily token limit reached (${tokenTotals.combined.toLocaleString()}/${limits.maxDailyTokens.toLocaleString()}).`,
    });
  } else if (tokenTotals.combined >= Math.ceil(limits.maxDailyTokens * 0.8)) {
    if (budgetState === 'ok') budgetState = 'warning';
    warnings.push({
      code: 'daily_tokens_near_limit',
      message: `Approaching daily token limit (${tokenTotals.combined.toLocaleString()}/${limits.maxDailyTokens.toLocaleString()}).`,
    });
  }

  if (state.providers.gemini.quotaErrors429 > 0) {
    if (budgetState === 'ok') budgetState = 'warning';
    warnings.push({
      code: 'provider_quota_429',
      message: `Google Gemini returned ${state.providers.gemini.quotaErrors429} quota/rate-limit error(s) (HTTP 429) today.`,
    });
  }

  if (state.providers.secondary.quotaErrors429 > 0) {
    if (budgetState === 'ok') budgetState = 'warning';
    warnings.push({
      code: 'provider_quota_429',
      message: `Secondary provider returned ${state.providers.secondary.quotaErrors429} quota/rate-limit error(s) (HTTP 429) today.`,
    });
  }

  if (state.searchQuotaErrors429 > 0) {
    if (budgetState === 'ok') budgetState = 'warning';
    warnings.push({
      code: 'search_quota_429',
      message: `Google Search grounding hit HTTP 429 quota limit (${state.searchQuotaErrors429}× today).`,
    });
  }

  if (state.paidModelsBlocked > 0) {
    warnings.push({
      code: 'paid_model_blocked',
      message: `${state.paidModelsBlocked} request(s) to blocked/unapproved models were prevented.`,
    });
  }

  return {
    policy: {
      zeroBillingProtection: ZERO_BILLING_POLICY.zeroBillingProtection,
      automaticPaidFallback: ZERO_BILLING_POLICY.automaticPaidFallback,
      billingAutoEnable: ZERO_BILLING_POLICY.billingAutoEnable,
      paymentRequired: ZERO_BILLING_POLICY.paymentRequired,
      primaryModelAllowlist: [...ZERO_BILLING_POLICY.primaryModelAllowlist],
    },
    trackingScope: 'server_session',
    dayKey: state.dayKey,
    budgetState,
    limits,
    current: {
      requestsLastMinute,
      requestsLastHour,
      requestsToday,
      tokensTodayTotal: tokenTotals.combined,
      reportedTokensToday: tokenTotals.reported,
      estimatedTokensToday: tokenTotals.estimated,
      requestsBlockedByLimit: state.requestsBlockedByLimit,
      duplicatesPrevented: state.duplicatesPrevented,
      retryLoopsBlocked: state.retryLoopsBlocked,
      paidModelsBlocked: state.paidModelsBlocked,
      searchQuotaErrors429: state.searchQuotaErrors429,
      titleRequestsSkipped: state.titleRequestsSkipped,
    },
    providers: [
      { ...state.providers.gemini },
      { ...state.providers.secondary },
    ],
    warnings,
    lastSearchQuotaErrorAt: state.lastSearchQuotaErrorAt,
    lastSearchQuotaErrorMessage: state.lastSearchQuotaErrorMessage,
    resetNote: 'Counters track usage for this server session (resets on UTC midnight or server restart).',
  };
}

export function resetCostGuardForTest(): void {
  state.dayKey = getUtcDayKey();
  state.requestTimestamps = [];
  state.retryErrorTimestamps = [];
  state.lastRequestAt = 0;
  state.requestsBlockedByLimit = 0;
  state.duplicatesPrevented = 0;
  state.retryLoopsBlocked = 0;
  state.paidModelsBlocked = 0;
  state.searchQuotaErrors429 = 0;
  state.lastSearchQuotaErrorAt = null;
  state.lastSearchQuotaErrorMessage = null;
  state.titleRequestsSkipped = 0;
  state.providers.gemini = createEmptyProviderUsage('gemini');
  state.providers.secondary = createEmptyProviderUsage('secondary');
  state.fingerprints.clear();
}
