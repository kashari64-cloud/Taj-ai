import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  classifyProviderError,
  clearProviderCooldown,
  getActiveCooldown,
  getCandidateProviders,
  getRouterStatus,
  getSecondaryProviderConfig,
  isRetryableForFallback,
  markProviderCooldown,
  streamSecondaryProvider,
  type CloudProviderId,
  type ProviderFailureInfo,
} from './server/router.ts';
import {
  canRunOptionalTitleRequest,
  compactMessagesForBudget,
  completeRequestFingerprint,
  evaluateChatRequestGuard,
  getUsageStatus,
  isModelAllowedUnderZeroBudget,
  recordPaidModelBlocked,
  recordProviderAttempt,
  recordProviderFailure,
  recordProviderSuccess,
  recordSearchQuotaError,
  type ClientLimitOverrides,
} from './server/costGuard.ts';
import {
  getTechNewsSnapshot,
  VALID_NEWS_CATEGORIES,
  type TechNewsCategory,
} from './server/techNews.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';
const DEFAULT_MODEL = 'gemini-helium';
const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const ALLOWED_THINKING_LEVELS = new Set(['minimal', 'low', 'medium', 'high']);
const MAX_MESSAGES = 30;
const MAX_TEXT_LENGTH = 24000;
const MAX_BASE64_LENGTH = 10 * 1024 * 1024; // ~7.5MB binary

interface IncomingImage {
  data: string;
  mimeType: string;
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
  image?: IncomingImage | null;
}

interface SearchSource {
  url: string;
  title: string;
  domain: string;
  publishedAt?: string;
}

interface ChatRequestBody {
  messages: IncomingMessage[];
  replyLanguage?: 'auto' | 'en' | 'bn';
  responseStyle?: 'balanced' | 'concise' | 'detailed';
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
  customInstructions?: string;
  webSearchEnabled?: boolean;
  isRegenerate?: boolean;
  limits?: ClientLimitOverrides;
}

interface TitleRequestBody {
  userMessage: string;
  assistantMessage?: string;
  uiLanguage?: 'en' | 'bn';
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function parseOptionalDate(item: Record<string, unknown>): string | undefined {
  const raw =
    item.published_at ??
    item.publishedAt ??
    item.publication_date ??
    item.publicationDate ??
    item.date;
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const ts = Date.parse(raw.trim());
  if (Number.isNaN(ts)) return undefined;
  return new Date(ts).toISOString();
}

function toSafeHttpSource(
  url: unknown,
  title: unknown,
  publishedAt?: string
): SearchSource | null {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    const domain = parsed.hostname.replace(/^www\./i, '');
    const cleanTitle =
      typeof title === 'string' && title.trim()
        ? title.replace(/\s+/g, ' ').trim().slice(0, 140)
        : domain;
    return {
      url: parsed.toString(),
      title: cleanTitle,
      domain,
      ...(publishedAt ? { publishedAt } : {}),
    };
  } catch {
    return null;
  }
}

function collectSourcesFromAnnotations(
  annotations: unknown,
  sourceMap: Map<string, SearchSource>
): boolean {
  if (!Array.isArray(annotations)) return false;
  let added = false;
  for (const ann of annotations) {
    if (!ann || typeof ann !== 'object') continue;
    const item = ann as Record<string, unknown>;
    if (item.type !== 'url_citation') continue;
    const publishedAt = parseOptionalDate(item);
    const source = toSafeHttpSource(item.url, item.title, publishedAt);
    if (!source) continue;
    const existing = sourceMap.get(source.url);
    if (!existing) {
      sourceMap.set(source.url, source);
      added = true;
    } else {
      const nextTitle =
        existing.title === existing.domain && source.title !== source.domain
          ? source.title
          : existing.title;
      const nextDate = existing.publishedAt ?? source.publishedAt;
      if (nextTitle !== existing.title || nextDate !== existing.publishedAt) {
        sourceMap.set(source.url, {
          ...existing,
          title: nextTitle,
          ...(nextDate ? { publishedAt: nextDate } : {}),
        });
        added = true;
      }
    }
  }
  return added;
}

function sanitizeUpstreamReason(raw: string): string {
  const apiKey = process.env.GEMINI_API_KEY;
  let cleaned = raw;
  if (apiKey && apiKey.length > 6) {
    cleaned = cleaned.split(apiKey).join('[redacted]');
  }
  cleaned = cleaned
    .replace(/https?:\/\/\S+/g, '')
    .replace(/For more information on this error, head to:\s*/gi, '')
    .replace(/To monitor your current usage, head to:\s*/gi, '')
    .replace(/^\d{3}\s+/, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+\./g, '.')
    .trim();
  return cleaned.slice(0, 220);
}

function buildSearchFailureReason(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : '';
  const status =
    err && typeof err === 'object' && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN;
  const lower = raw.toLowerCase();
  const detail = sanitizeUpstreamReason(raw);

  if (
    lower.includes('enotfound') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('fetch failed') ||
    lower.includes('network')
  ) {
    return detail
      ? `Network error while contacting Google Search: ${detail}`
      : 'Network error while contacting Google Search.';
  }

  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return detail
      ? `Google Search quota exceeded (HTTP 429): ${detail}`
      : 'Google Search quota exceeded (HTTP 429).';
  }

  if (status === 403 || lower.includes('permission_denied')) {
    return detail
      ? `API restriction or permission denied (HTTP 403): ${detail}`
      : 'API restriction or permission denied for Google Search (HTTP 403).';
  }

  if (status === 400 || lower.includes('invalid_argument') || lower.includes('unsupported')) {
    return detail
      ? `Google Search tool request rejected (HTTP 400): ${detail}`
      : 'Google Search tool is not supported for this request configuration (HTTP 400).';
  }

  if (!Number.isNaN(status) && detail) {
    return `HTTP ${status}: ${detail}`;
  }
  return detail || 'Google Search could not be completed for this request.';
}

function isSearchUnavailableError(err: unknown): boolean {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : '';
  const status =
    err && typeof err === 'object' && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN;
  const lower = raw.toLowerCase();
  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    (lower.includes('permission_denied') && lower.includes('key'))
  ) {
    return false;
  }
  return (
    status === 429 ||
    status === 403 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('google_search') ||
    lower.includes('grounding') ||
    lower.includes('web search') ||
    lower.includes('search tool') ||
    lower.includes('permission_denied') ||
    lower.includes('enotfound') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('fetch failed') ||
    (lower.includes('tool') &&
      (lower.includes('unsupported') ||
        lower.includes('not supported') ||
        lower.includes('invalid'))) ||
    (lower.includes('billing') && lower.includes('search'))
  );
}

function buildSystemInstruction(opts: {
  replyLanguage: 'auto' | 'en' | 'bn';
  responseStyle: 'balanced' | 'concise' | 'detailed';
  customInstructions: string;
  webSearchEnabled: boolean;
}): string {
  const todayStr = new Date().toISOString().slice(0, 10);
  const parts: string[] = [
    `You are TAJ AI, a thoughtful, knowledgeable, and reliable personal AI assistant. Today's date is ${todayStr}.`,
    'Format responses cleanly using Markdown when helpful (clear paragraphs, concise lists, and fenced code blocks with language tags for code).',
    'Be honest when you are unsure about something or cannot verify a fact. Never fabricate sources, URLs, or search results.',
  ];

  if (opts.webSearchEnabled) {
    parts.push(
      'You have access to real-time Google Search. Whenever the user asks about current events, latest news, recent technology updates, live facts, release dates, prices, sports results, weather, or anything that may have changed recently, use Google Search before answering. Do not invent citations or links—rely on the search tool for grounded information.'
    );
  }

  if (opts.replyLanguage === 'bn') {
    parts.push(
      'Always respond in natural, clear, well-written Bengali (বাংলা script), unless the user explicitly asks for text or code in English.'
    );
  } else if (opts.replyLanguage === 'en') {
    parts.push(
      'Always respond in clear, natural English, unless the user explicitly asks for translation or Bengali text.'
    );
  } else {
    parts.push(
      'Match the language of the user naturally: respond in Bengali (বাংলা) when the user writes in Bengali or Banglish and asks in Bengali context, and respond in English when the user writes in English.'
    );
  }

  if (opts.responseStyle === 'concise') {
    parts.push('Keep answers concise, direct, and easy to scan on a mobile screen.');
  } else if (opts.responseStyle === 'detailed') {
    parts.push(
      'Provide thorough, well-structured explanations with helpful examples and clear step-by-step reasoning where useful.'
    );
  } else {
    parts.push(
      'Give balanced, well-paced answers—clear and scannable first, with extra detail where it genuinely helps.'
    );
  }

  const trimmedCustom = opts.customInstructions.trim();
  if (trimmedCustom.length > 0) {
    parts.push(
      `Additional user preferences:\n${trimmedCustom.slice(0, 1500)}`
    );
  }

  return parts.join('\n\n');
}

function extractFriendlyError(err: unknown): { status: number; message: string } {
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : 'An unexpected error occurred while contacting TAJ AI.';

  const lower = rawMessage.toLowerCase();
  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied') ||
    (lower.includes('403') && lower.includes('key'))
  ) {
    return {
      status: 403,
      message:
        'The configured Gemini API key could not be authorized. Please check the key in Settings > Secrets.',
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Rate limit or quota reached for the AI service. Please wait a moment and try again.',
    };
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'The selected AI model is currently unavailable. Please try again later.',
    };
  }

  if (lower.includes('400') || lower.includes('invalid_argument')) {
    return {
      status: 400,
      message: 'Your request could not be processed. Try shortening the message or using a smaller image.',
    };
  }

  return {
    status: 500,
    message: 'Unable to generate a response right now. Please try again.',
  };
}

function sanitizeMessages(raw: unknown): { ok: true; messages: IncomingMessage[] } | { ok: false; error: string } {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: 'At least one message is required.' };
  }

  const slice = raw.slice(-MAX_MESSAGES);
  const sanitized: IncomingMessage[] = [];

  for (const item of slice) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Invalid message payload.' };
    }
    const candidate = item as Record<string, unknown>;
    const role = candidate.role === 'assistant' ? 'assistant' : candidate.role === 'user' ? 'user' : null;
    if (!role) {
      return { ok: false, error: 'Message role must be user or assistant.' };
    }

    const text = typeof candidate.text === 'string' ? candidate.text.slice(0, MAX_TEXT_LENGTH) : '';
    let image: IncomingImage | null = null;

    if (candidate.image && typeof candidate.image === 'object') {
      const imgObj = candidate.image as Record<string, unknown>;
      const mimeType = typeof imgObj.mimeType === 'string' ? imgObj.mimeType.toLowerCase() : '';
      const data = typeof imgObj.data === 'string' ? imgObj.data : '';
      if (!ALLOWED_IMAGE_MIME.has(mimeType)) {
        return { ok: false, error: 'Unsupported image format. Use JPEG, PNG, WebP, or GIF.' };
      }
      if (data.length === 0 || data.length > MAX_BASE64_LENGTH) {
        return { ok: false, error: 'Attached image is too large. Please choose a smaller image.' };
      }
      image = { mimeType, data };
    }

    if (!text.trim() && !image) {
      continue;
    }

    sanitized.push({ role, text, image });
  }

  if (sanitized.length === 0) {
    return { ok: false, error: 'Message cannot be empty.' };
  }

  const last = sanitized[sanitized.length - 1];
  if (last.role !== 'user') {
    return { ok: false, error: 'The latest message must be from the user.' };
  }

  return { ok: true, messages: sanitized };
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const status = getRouterStatus();
    const gemini = status.providers.find((p) => p.id === 'gemini');
    res.json({
      ok: true,
      configured: Boolean(gemini?.configured),
      zeroBillingProtection: status.zeroBillingProtection,
      automaticPaidFallback: status.automaticPaidFallback,
      billingAutoEnable: status.billingAutoEnable,
      paymentRequired: status.paymentRequired,
    });
  });

  app.get('/api/providers', (_req: Request, res: Response) => {
    res.json(getRouterStatus());
  });

  app.get('/api/usage', (req: Request, res: Response) => {
    const parseNum = (v: unknown): number | undefined => {
      if (typeof v !== 'string' || !v.trim()) return undefined;
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
    };
    const overrides: ClientLimitOverrides = {
      maxRequestsPerDay: parseNum(req.query.maxRequestsPerDay),
      maxDailyTokens: parseNum(req.query.maxDailyTokens),
      maxOutputTokens: parseNum(req.query.maxOutputTokens),
    };
    res.json(getUsageStatus(overrides));
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Partial<ChatRequestBody>;
    const validation = sanitizeMessages(body.messages);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const replyLanguage: 'auto' | 'en' | 'bn' =
      body.replyLanguage === 'en' || body.replyLanguage === 'bn' ? body.replyLanguage : 'auto';
    const responseStyle: 'balanced' | 'concise' | 'detailed' =
      body.responseStyle === 'concise' || body.responseStyle === 'detailed'
        ? body.responseStyle
        : 'balanced';
    const thinkingLevel =
      typeof body.thinkingLevel === 'string' && ALLOWED_THINKING_LEVELS.has(body.thinkingLevel)
        ? (body.thinkingLevel as 'minimal' | 'low' | 'medium' | 'high')
        : 'low';
    const customInstructions =
      typeof body.customInstructions === 'string' ? body.customInstructions : '';
    const webSearchEnabled = body.webSearchEnabled !== false;

    const systemInstruction = buildSystemInstruction({
      replyLanguage,
      responseStyle,
      customInstructions,
      webSearchEnabled,
    });

    const primaryModelCheck = isModelAllowedUnderZeroBudget('gemini', DEFAULT_MODEL);
    if (!primaryModelCheck.allowed) {
      recordPaidModelBlocked();
      res.status(403).json({
        error: primaryModelCheck.reason || 'Primary model blocked by zero-billing policy.',
        code: 'paid_model_blocked',
      });
      return;
    }

    const clientOverrides: ClientLimitOverrides | undefined =
      body.limits && typeof body.limits === 'object'
        ? {
            maxRequestsPerDay:
              typeof body.limits.maxRequestsPerDay === 'number'
                ? body.limits.maxRequestsPerDay
                : undefined,
            maxDailyTokens:
              typeof body.limits.maxDailyTokens === 'number'
                ? body.limits.maxDailyTokens
                : undefined,
            maxOutputTokens:
              typeof body.limits.maxOutputTokens === 'number'
                ? body.limits.maxOutputTokens
                : undefined,
          }
        : undefined;

    const guard = evaluateChatRequestGuard({
      messages: validation.messages,
      overrides: clientOverrides,
      isRegenerate: body.isRegenerate === true,
    });

    if (!guard.allowed) {
      if (guard.retryAfterSeconds) {
        res.setHeader('Retry-After', String(guard.retryAfterSeconds));
      }
      res.status(guard.status ?? 429).json({
        error: guard.message || 'Request paused by zero-budget cost protection.',
        code: guard.code,
        retryAfterSeconds: guard.retryAfterSeconds,
        quotaBlocked: true,
        usage: getUsageStatus(clientOverrides),
      });
      return;
    }

    const compacted = compactMessagesForBudget(validation.messages, guard.effectiveLimits);
    const messages = compacted.messages;

    // Build stateless multi-turn input steps for Interactions API.
    // Attach image data for the latest user turn (and up to the 2 most recent earlier image turns).
    const imageIndices = new Set<number>();
    let keptImages = 0;
    for (let i = messages.length - 1; i >= 0 && keptImages < 3; i--) {
      if (messages[i].role === 'user' && messages[i].image) {
        imageIndices.add(i);
        keptImages += 1;
      }
    }

    const interactionInput = messages.map((msg, idx) => {
      if (msg.role === 'user') {
        const content: Array<
          | { type: 'text'; text: string }
          | { type: 'image'; mime_type: string; data: string }
        > = [];
        if (msg.image && imageIndices.has(idx)) {
          content.push({
            type: 'image',
            mime_type: msg.image.mimeType,
            data: msg.image.data,
          });
        }
        if (msg.text.trim().length > 0) {
          content.push({ type: 'text', text: msg.text });
        } else if (msg.image) {
          content.push({
            type: 'text',
            text: replyLanguage === 'bn' ? 'এই ছবিটি বিশ্লেষণ করুন।' : 'Please analyze this image.',
          });
        }
        return { type: 'user_input' as const, content };
      }

      return {
        type: 'model_output' as const,
        content: [{ type: 'text' as const, text: msg.text }],
      };
    });

    let clientAborted = false;
    const clientAbortController = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        clientAborted = true;
        clientAbortController.abort();
      }
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded && !clientAborted) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const hasImages = messages.some((m) => Boolean(m.image));
    const candidates = getCandidateProviders(hasImages);
    const failures: ProviderFailureInfo[] = [];

    const sourceMap = new Map<string, SearchSource>();
    const querySet = new Set<string>();
    let usedWebSearch = false;
    let searchUnavailable = false;
    let searchErrorReason: string | undefined;
    let emittedAny = false;
    let outputTextForEstimate = '';
    let reportedUsage:
      | {
          inputTokens?: number;
          outputTokens?: number;
          totalTokens?: number;
          thoughtTokens?: number;
          cachedTokens?: number;
        }
      | undefined;
    const inputTextForEstimate =
      systemInstruction + '\n' + messages.map((m) => m.text).join('\n');
    let activeProviderMeta: {
      id: CloudProviderId;
      label: string;
      model: string;
      fallbackFrom?: CloudProviderId;
      fallbackReason?: string;
    } | null = null;

    const ai = getAiClient();

    const runGeminiStream = async (useSearchTool: boolean) => {
      if (!ai) {
        throw new Error('GEMINI_API_KEY is not configured on the server.');
      }
      const activeInstruction = useSearchTool
        ? systemInstruction
        : buildSystemInstruction({
            replyLanguage,
            responseStyle,
            customInstructions,
            webSearchEnabled: false,
          }) +
          '\n\nImportant: Live web search is currently unavailable for this request. Be transparent if a question depends on real-time news, latest updates, or facts after your training knowledge, and never invent URLs, citations, or publication dates.';

      // Strict single attempt per call (no hidden SDK retry loops)
      const requestOptions = {
        retries: { strategy: 'none' as const },
        timeout_ms: useSearchTool ? 25000 : 35000,
      };

      const stream = await ai.interactions.create(
        {
          model: DEFAULT_MODEL,
          input: interactionInput,
          system_instruction: activeInstruction,
          generation_config: {
            thinking_level: thinkingLevel,
            max_output_tokens: guard.effectiveLimits.maxOutputTokens,
          },
          ...(useSearchTool ? { tools: [{ type: 'google_search' as const }] } : {}),
          stream: true,
          store: false,
        },
        requestOptions
      );

      for await (const event of stream) {
        if (clientAborted) {
          break;
        }

        if (event.event_type === 'step.start' && event.step) {
          if (event.step.type === 'google_search_call') {
            usedWebSearch = true;
            sendEvent({
              type: 'search_status',
              status: 'searching',
              queries: Array.from(querySet).slice(0, 6),
            });
          }
        } else if (event.event_type === 'step.delta' && event.delta) {
          const delta = event.delta;
          if (delta.type === 'text' && delta.text) {
            emittedAny = true;
            outputTextForEstimate += delta.text;
            sendEvent({ type: 'delta', text: delta.text });
          } else if (delta.type === 'google_search_call') {
            usedWebSearch = true;
            const rawQueries = delta.arguments?.queries;
            if (Array.isArray(rawQueries)) {
              for (const q of rawQueries) {
                if (typeof q === 'string' && q.trim()) {
                  querySet.add(q.trim().slice(0, 120));
                }
              }
            }
            sendEvent({
              type: 'search_status',
              status: 'searching',
              queries: Array.from(querySet).slice(0, 6),
            });
          } else if (delta.type === 'google_search_result') {
            usedWebSearch = true;
            if (delta.is_error) {
              searchUnavailable = true;
              searchErrorReason =
                searchErrorReason ||
                'Google Search returned an error while fetching web results.';
              sendEvent({
                type: 'search_status',
                status: 'unavailable',
                reason: searchErrorReason,
              });
            } else {
              sendEvent({
                type: 'search_status',
                status: 'done',
                queries: Array.from(querySet).slice(0, 6),
              });
            }
          } else if (delta.type === 'text_annotation_delta') {
            const added = collectSourcesFromAnnotations(delta.annotations, sourceMap);
            if (added) {
              sendEvent({
                type: 'sources',
                sources: Array.from(sourceMap.values()),
              });
            }
          }
        } else if (event.event_type === 'interaction.completed' && event.interaction) {
          const interactionUsage = event.interaction.usage;
          if (interactionUsage) {
            reportedUsage = {
              inputTokens: interactionUsage.total_input_tokens,
              outputTokens: interactionUsage.total_output_tokens,
              totalTokens: interactionUsage.total_tokens,
              thoughtTokens: interactionUsage.total_thought_tokens,
              cachedTokens: interactionUsage.total_cached_tokens,
            };
          }
          if (event.interaction.steps) {
            let addedFinal = false;
            for (const step of event.interaction.steps) {
              if (step.type === 'google_search_call') {
                usedWebSearch = true;
                const rawQueries = step.arguments?.queries;
                if (Array.isArray(rawQueries)) {
                  for (const q of rawQueries) {
                    if (typeof q === 'string' && q.trim()) {
                      querySet.add(q.trim().slice(0, 120));
                    }
                  }
                }
              } else if (step.type === 'google_search_result') {
                usedWebSearch = true;
                if (step.is_error) {
                  searchUnavailable = true;
                  searchErrorReason =
                    searchErrorReason ||
                    'Google Search returned an error while fetching web results.';
                }
              } else if (step.type === 'model_output') {
                for (const block of step.content ?? []) {
                  if (block.type === 'text' && block.annotations) {
                    if (collectSourcesFromAnnotations(block.annotations, sourceMap)) {
                      addedFinal = true;
                    }
                  }
                }
              }
            }
            if (addedFinal) {
              sendEvent({
                type: 'sources',
                sources: Array.from(sourceMap.values()),
              });
            }
          }
        }
      }
    };

    const tryGemini = async (): Promise<boolean> => {
      const cooldown = getActiveCooldown('gemini');
      const hasOtherCandidate = candidates.includes('secondary');
      if (cooldown && hasOtherCandidate) {
        failures.push({
          providerId: 'gemini',
          providerLabel: 'Google Gemini',
          kind: cooldown.kind,
          message: cooldown.reason,
        });
        return false;
      }

      activeProviderMeta = {
        id: 'gemini',
        label: 'Google Gemini',
        model: DEFAULT_MODEL,
      };
      sendEvent({ type: 'provider', ...activeProviderMeta });
      recordProviderAttempt('gemini');

      try {
        try {
          await runGeminiStream(webSearchEnabled);
        } catch (err) {
          if (
            webSearchEnabled &&
            !emittedAny &&
            !clientAborted &&
            isSearchUnavailableError(err)
          ) {
            searchErrorReason = buildSearchFailureReason(err);
            if (searchErrorReason.includes('429') || searchErrorReason.toLowerCase().includes('quota')) {
              recordSearchQuotaError(searchErrorReason);
            }
            console.warn(
              '[TAJ AI Router] Gemini Search grounding unavailable, trying Gemini without web search:',
              searchErrorReason
            );
            searchUnavailable = true;
            sendEvent({
              type: 'search_status',
              status: 'unavailable',
              reason: searchErrorReason,
            });
            await runGeminiStream(false);
          } else {
            throw err;
          }
        }
        if (emittedAny) {
          clearProviderCooldown('gemini');
          recordProviderSuccess({
            providerId: 'gemini',
            reportedUsage,
            inputTextForEstimate,
            outputTextForEstimate,
          });
          return true;
        }
        failures.push({
          providerId: 'gemini',
          providerLabel: 'Google Gemini',
          kind: 'empty',
          message: 'Google Gemini returned no response text.',
        });
        recordProviderFailure('gemini', 'empty', 'Google Gemini returned no response text.');
        return false;
      } catch (err) {
        if (clientAborted) return false;
        const info = classifyProviderError('gemini', 'Google Gemini', err);
        const retryAfter =
          (err as { error?: { httpMeta?: { response?: { headers?: Headers } } } })?.error
            ?.httpMeta?.response?.headers?.get?.('retry-after') ?? null;
        markProviderCooldown('gemini', info, retryAfter);
        recordProviderFailure('gemini', info.kind, info.message);
        failures.push(info);
        console.warn('[TAJ AI Router] Gemini failed:', info.message);
        return false;
      }
    };

    const trySecondary = async (): Promise<boolean> => {
      const cfg = getSecondaryProviderConfig();
      if (!cfg) return false;
      const cooldown = getActiveCooldown('secondary');
      if (cooldown) {
        failures.push({
          providerId: 'secondary',
          providerLabel: cfg.name,
          kind: cooldown.kind,
          message: cooldown.reason,
        });
        return false;
      }

      const fallbackFrom = failures[0]?.providerId;
      const fallbackReason = failures[0]?.message;
      activeProviderMeta = {
        id: 'secondary',
        label: cfg.name,
        model: cfg.model,
        ...(fallbackFrom ? { fallbackFrom, fallbackReason } : {}),
      };
      sendEvent({ type: 'provider', ...activeProviderMeta });
      recordProviderAttempt('secondary');
      reportedUsage = undefined;
      outputTextForEstimate = '';

      try {
        const fallbackInstruction =
          buildSystemInstruction({
            replyLanguage,
            responseStyle,
            customInstructions,
            webSearchEnabled: false,
          }) +
          '\n\nNote: Live web search is not available on this fallback provider. Never invent URLs, citations, or publication dates.';

        const ok = await streamSecondaryProvider({
          config: cfg,
          systemInstruction: fallbackInstruction,
          messages: messages.map((m) => ({ role: m.role, text: m.text })),
          maxOutputTokens: guard.effectiveLimits.maxOutputTokens,
          signal: clientAbortController.signal,
          onDelta: (text) => {
            emittedAny = true;
            outputTextForEstimate += text;
            sendEvent({ type: 'delta', text });
          },
          onUsage: (u) => {
            reportedUsage = u;
          },
        });
        if (ok) {
          clearProviderCooldown('secondary');
          recordProviderSuccess({
            providerId: 'secondary',
            reportedUsage,
            inputTextForEstimate:
              fallbackInstruction + '\n' + messages.map((m) => m.text).join('\n'),
            outputTextForEstimate,
          });
          searchUnavailable = webSearchEnabled;
          if (webSearchEnabled && !searchErrorReason) {
            searchErrorReason = `Switched to ${cfg.name} (no web search tool on this provider).`;
          }
          return true;
        }
        failures.push({
          providerId: 'secondary',
          providerLabel: cfg.name,
          kind: 'empty',
          message: `${cfg.name} returned no response text.`,
        });
        recordProviderFailure('secondary', 'empty', `${cfg.name} returned no response text.`);
        return false;
      } catch (err) {
        if (clientAborted) return false;
        const info = classifyProviderError('secondary', cfg.name, err);
        const retryAfter = (err as { retryAfter?: string | null })?.retryAfter ?? null;
        markProviderCooldown('secondary', info, retryAfter);
        recordProviderFailure('secondary', info.kind, info.message);
        failures.push(info);
        console.warn('[TAJ AI Router] Secondary provider failed:', info.message);
        return false;
      }
    };

    try {
      if (candidates.length === 0) {
        const reason = hasImages
          ? 'No configured free cloud provider supports image messages right now. Configure GEMINI_API_KEY in Settings > Secrets.'
          : 'No free cloud AI provider is currently configured. Add GEMINI_API_KEY (or a verified free-tier secondary key) in Settings > Secrets.';
        sendEvent({
          type: 'error',
          message: reason,
          noCloudProvider: true,
          localAiPhase: 'phase_3_pending',
          failures: [
            {
              providerId: 'gemini',
              providerLabel: 'Google Gemini',
              kind: 'unconfigured',
              message: reason,
            },
          ],
        });
        return;
      }

      let succeeded = false;
      for (const providerId of candidates) {
        if (clientAborted || emittedAny) break;
        if (providerId === 'gemini') {
          succeeded = await tryGemini();
        } else if (providerId === 'secondary') {
          succeeded = await trySecondary();
        }
        if (succeeded) break;
        const lastFailure = failures[failures.length - 1];
        if (lastFailure && !isRetryableForFallback(lastFailure.kind)) {
          break;
        }
      }

      if (!clientAborted) {
        if (emittedAny && succeeded) {
          completeRequestFingerprint(guard.fingerprint, 'ok');
          if (sourceMap.size > 0) {
            usedWebSearch = true;
            sendEvent({
              type: 'sources',
              sources: Array.from(sourceMap.values()),
            });
          }
          const usageNow = getUsageStatus(clientOverrides);
          sendEvent({
            type: 'done',
            provider: activeProviderMeta,
            searchMeta: {
              usedWebSearch,
              searchUnavailable,
              ...(searchErrorReason ? { reason: searchErrorReason } : {}),
              queries: Array.from(querySet).slice(0, 6),
            },
            usageMeta: {
              budgetState: usageNow.budgetState,
              requestsToday: usageNow.current.requestsToday,
              maxRequestsPerDay: usageNow.limits.maxRequestsPerDay,
              tokensTodayTotal: usageNow.current.tokensTodayTotal,
              maxDailyTokens: usageNow.limits.maxDailyTokens,
              compactedContext: compacted.compacted,
              warnings: usageNow.warnings,
            },
          });
        } else if (!emittedAny) {
          completeRequestFingerprint(guard.fingerprint, 'error');
          const primaryReason =
            failures[failures.length - 1]?.message ||
            'No free cloud AI provider is currently available.';
          sendEvent({
            type: 'error',
            message: primaryReason,
            noCloudProvider: true,
            localAiPhase: 'phase_3_pending',
            failures,
            usageMeta: (() => {
              const usageNow = getUsageStatus(clientOverrides);
              return {
                budgetState: usageNow.budgetState,
                requestsToday: usageNow.current.requestsToday,
                maxRequestsPerDay: usageNow.limits.maxRequestsPerDay,
                tokensTodayTotal: usageNow.current.tokensTodayTotal,
                maxDailyTokens: usageNow.limits.maxDailyTokens,
                compactedContext: compacted.compacted,
                warnings: usageNow.warnings,
              };
            })(),
          });
        } else {
          completeRequestFingerprint(guard.fingerprint, 'error');
          sendEvent({
            type: 'error',
            message:
              failures[failures.length - 1]?.message ||
              'The response ended unexpectedly before completing.',
            failures,
          });
        }
      } else {
        completeRequestFingerprint(guard.fingerprint, 'aborted');
      }
    } catch (err) {
      completeRequestFingerprint(guard.fingerprint, clientAborted ? 'aborted' : 'error');
      console.error('[TAJ AI /api/chat]', err instanceof Error ? err.message : err);
      if (!clientAborted) {
        const friendly = extractFriendlyError(err);
        sendEvent({ type: 'error', message: friendly.message });
      }
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  app.post('/api/title', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    if (getActiveCooldown('gemini') || !canRunOptionalTitleRequest()) {
      res.status(200).json({ title: '', skipped: true });
      return;
    }

    const body = (req.body ?? {}) as Partial<TitleRequestBody>;
    const userMessage = typeof body.userMessage === 'string' ? body.userMessage.trim().slice(0, 500) : '';
    const assistantMessage =
      typeof body.assistantMessage === 'string' ? body.assistantMessage.trim().slice(0, 500) : '';
    const uiLanguage = body.uiLanguage === 'bn' ? 'bn' : 'en';

    if (!userMessage) {
      res.status(400).json({ error: 'userMessage is required.' });
      return;
    }

    try {
      const prompt = [
        'Write a short, descriptive chat title (2 to 5 words max) for the conversation below.',
        'Use the same language as the user message (Bengali if the user wrote in Bengali, English if in English).',
        'Return only the title text with no quotes, no numbering, and no trailing punctuation.',
        `User: ${userMessage}`,
        assistantMessage ? `Assistant: ${assistantMessage}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      recordProviderAttempt('gemini');
      const interaction = await ai.interactions.create(
        {
          model: DEFAULT_MODEL,
          input: prompt,
          generation_config: { thinking_level: 'minimal', max_output_tokens: 32 },
          system_instruction:
            uiLanguage === 'bn'
              ? 'You generate ultra-short chat titles in Bengali or matching the user message language.'
              : 'You generate ultra-short chat titles matching the user message language.',
          store: false,
        },
        { retries: { strategy: 'none' }, timeout_ms: 12_000 }
      );

      const title = (interaction.output_text ?? '')
        .replace(/^["'«»“”‘’]+|["'«»“”‘’.?!]+$/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 60);

      recordProviderSuccess({
        providerId: 'gemini',
        reportedUsage: interaction.usage
          ? {
              inputTokens: interaction.usage.total_input_tokens,
              outputTokens: interaction.usage.total_output_tokens,
              totalTokens: interaction.usage.total_tokens,
              thoughtTokens: interaction.usage.total_thought_tokens,
              cachedTokens: interaction.usage.total_cached_tokens,
            }
          : undefined,
        inputTextForEstimate: prompt,
        outputTextForEstimate: title,
      });

      res.json({ title });
    } catch (err) {
      const info = classifyProviderError('gemini', 'Google Gemini', err);
      recordProviderFailure('gemini', info.kind, info.message);
      markProviderCooldown('gemini', info);
      console.warn('[TAJ AI /api/title]', info.message);
      res.status(200).json({ title: '', skipped: true });
    }
  });

  // IT Section Phase 3: Allowlisted, cached free public RSS tech news reader (zero paid APIs)
  app.get('/api/it/news', async (req: Request, res: Response) => {
    try {
      const rawCat = typeof req.query.category === 'string' ? req.query.category.trim() : 'latest';
      const category: TechNewsCategory = VALID_NEWS_CATEGORIES.has(rawCat as TechNewsCategory)
        ? (rawCat as TechNewsCategory)
        : 'latest';
      const forceRefresh = req.query.refresh === '1';

      const snapshot = await getTechNewsSnapshot({ forceRefresh, category });
      res.setHeader('Cache-Control', 'public, max-age=120');
      res.json(snapshot);
    } catch (err) {
      console.error('[TAJ AI /api/it/news]', err instanceof Error ? err.message : err);
      res.status(502).json({
        ok: false,
        error: 'Unable to fetch technology news feeds right now.',
      });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : { server: httpServer },
      },
      appType: 'spa',
    });

    if (disableHmr) {
      // Vite 8 still injects transport.connect(...) into /@vite/client even with
      // hmr: false and ws: false, targeting unreachable port 24678 in Preview.
      // Disable only the WebSocket auto-connect call while preserving style helpers
      // (createHotContext, updateStyle, removeStyle) required by CSS modules.
      app.get('/@vite/client', async (_req: Request, res: Response, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed?.code) {
            next();
            return;
          }
          const patched = transformed.code
            .replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR WebSocket disabled (DISABLE_HMR=true) */'
            )
            .replace(
              'setupForwardConsoleHandler(transport, forwardConsole);',
              '/* Console forward skipped while HMR WebSocket is disabled */'
            );
          res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.send(patched);
        } catch {
          next();
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.wasm')) {
            res.setHeader('Content-Type', 'application/wasm');
          } else if (filePath.endsWith('.mjs')) {
            res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
          }
          if (filePath.includes(`${path.sep}ort-wasm${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, HOST, () => {
    console.log(`TAJ AI server running at http://${HOST}:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start TAJ AI server:', err);
  process.exit(1);
});
