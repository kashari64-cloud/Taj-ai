export type Language = 'en' | 'bn';
export type ReplyLanguage = 'auto' | 'en' | 'bn';
export type ThemeMode = 'dark' | 'light';
export type FontSize = 'sm' | 'md' | 'lg';
export type ResponseStyle = 'concise' | 'balanced' | 'detailed';
export type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

export interface MessageImage {
  /** Base64 encoded payload without the data URI prefix */
  data: string;
  mimeType: string;
  fileName?: string;
}

export interface SearchSource {
  url: string;
  title: string;
  domain: string;
  publishedAt?: string;
}

export type CloudProviderId = 'gemini' | 'secondary';
export type MessageProviderId = CloudProviderId | 'local';
export type LocalAiMode = 'fallback' | 'prefer_local';
export type LocalAiBackend = 'webgpu' | 'cpu';

export interface MessageProviderInfo {
  id: MessageProviderId;
  label: string;
  model: string;
  fallbackFrom?: MessageProviderId;
  fallbackReason?: string;
}

export interface ProviderFailureSummary {
  providerId: string;
  providerLabel: string;
  kind: string;
  status?: number;
  message: string;
}

export interface RouterProviderStatus {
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

export interface RouterStatusResponse {
  zeroBillingProtection: true;
  automaticPaidFallback: false;
  billingAutoEnable: false;
  paymentRequired: false;
  primaryProvider: CloudProviderId;
  localAiPhase: 'phase_3_pending' | 'phase_3_available';
  providers: RouterProviderStatus[];
}

export interface CostGuardWarning {
  code: string;
  message: string;
}

export interface UsageProviderSnapshot {
  providerId: CloudProviderId;
  requestsAttempted: number;
  requestsSucceeded: number;
  requestsFailed: number;
  quotaErrors429: number;
  serviceErrors503: number;
  timeoutErrors: number;
  networkErrors: number;
  authErrors: number;
  reportedInputTokens: number;
  reportedOutputTokens: number;
  reportedTotalTokens: number;
  estimatedInputTokens: number;
  estimatedOutputTokens: number;
  thoughtTokens: number;
  cachedTokens: number;
  lastQuotaErrorAt: number | null;
  lastQuotaErrorMessage: string | null;
}

export interface UsageStatusResponse {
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
  limits: {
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
  };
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
  providers: UsageProviderSnapshot[];
  warnings: CostGuardWarning[];
  lastSearchQuotaErrorAt: number | null;
  lastSearchQuotaErrorMessage: string | null;
  resetNote: string;
}

export interface ChatUsageMeta {
  budgetState: 'ok' | 'warning' | 'exhausted';
  requestsToday: number;
  maxRequestsPerDay: number;
  tokensTodayTotal: number;
  maxDailyTokens: number;
  compactedContext?: boolean;
  warnings?: CostGuardWarning[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  image?: MessageImage | null;
  createdAt: number;
  error?: string;
  sources?: SearchSource[];
  searchQueries?: string[];
  usedWebSearch?: boolean;
  searchUnavailable?: boolean;
  searchErrorReason?: string;
  isSearching?: boolean;
  provider?: MessageProviderInfo;
  noCloudProvider?: boolean;
  providerFailures?: ProviderFailureSummary[];
  quotaBlocked?: boolean;
  usageWarning?: string;
  cpuFallbackAvailable?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  titleGenerated?: boolean;
}

export type SpeechLang = 'auto' | 'en-US' | 'bn-BD';

export interface AppSettings {
  uiLanguage: Language;
  replyLanguage: ReplyLanguage;
  theme: ThemeMode;
  fontSize: FontSize;
  responseStyle: ResponseStyle;
  thinkingLevel: ThinkingLevel;
  customInstructions: string;
  webSearchEnabled: boolean;
  speechLang: SpeechLang;
  speechRate: number;
  autoReadReplies: boolean;
  dailyRequestLimit: number;
  dailyTokenLimit: number;
  maxOutputTokens: number;
  localAiMode: LocalAiMode;
  localAiBackend: LocalAiBackend;
  localAiModelId: string;
  localAiCpuModelId: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  uiLanguage: 'en',
  replyLanguage: 'auto',
  theme: 'dark',
  fontSize: 'md',
  responseStyle: 'balanced',
  thinkingLevel: 'low',
  customInstructions: '',
  webSearchEnabled: true,
  speechLang: 'auto',
  speechRate: 1,
  autoReadReplies: false,
  dailyRequestLimit: 120,
  dailyTokenLimit: 120000,
  maxOutputTokens: 1024,
  localAiMode: 'fallback',
  localAiBackend: 'cpu',
  localAiModelId: 'SmolLM2-360M-Instruct-q4f16_1-MLC',
  localAiCpuModelId: 'onnx-community/gemma-3-270m-it-ONNX::q8',
};
