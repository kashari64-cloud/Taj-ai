import dns from 'node:dns/promises';
import net from 'node:net';

export type TechNewsCategory =
  | 'latest'
  | 'ai'
  | 'android'
  | 'computer'
  | 'cybersecurity'
  | 'networking'
  | 'science';

export interface TechNewsFeedConfig {
  id: string;
  publisher: string;
  url: string;
  hostname: string;
  defaultCategories: TechNewsCategory[];
  siteUrl: string;
}

export interface TechNewsItem {
  id: string;
  feedId: string;
  publisher: string;
  title: string;
  summary: string;
  url: string;
  imageUrl: string | null;
  publishedAt: string | null;
  categories: TechNewsCategory[];
}

export interface TechNewsFeedError {
  feedId: string;
  publisher: string;
  message: string;
}

export interface TechNewsResponse {
  ok: true;
  articles: TechNewsItem[];
  sources: Array<{ id: string; publisher: string; siteUrl: string; ok: boolean }>;
  feedErrors: TechNewsFeedError[];
  lastUpdated: string;
  cacheTtlSeconds: number;
  fromCache: boolean;
  refreshCooldownSeconds?: number;
}

// Strict allowlist of verified, free public RSS/Atom feeds (personal/non-commercial reader use).
// Note: Google AI Blog uses its direct canonical URL (301 redirect resolved safely).
export const ALLOWED_RSS_FEEDS: ReadonlyArray<TechNewsFeedConfig> = [
  {
    id: 'the-verge',
    publisher: 'The Verge',
    url: 'https://www.theverge.com/rss/index.xml',
    hostname: 'www.theverge.com',
    defaultCategories: ['latest', 'android', 'computer'],
    siteUrl: 'https://www.theverge.com',
  },
  {
    id: 'techcrunch',
    publisher: 'TechCrunch',
    url: 'https://techcrunch.com/feed/',
    hostname: 'techcrunch.com',
    defaultCategories: ['latest', 'ai'],
    siteUrl: 'https://techcrunch.com',
  },
  {
    id: 'ars-technica',
    publisher: 'Ars Technica',
    url: 'https://feeds.arstechnica.com/arstechnica/index',
    hostname: 'feeds.arstechnica.com',
    defaultCategories: ['latest', 'computer', 'science'],
    siteUrl: 'https://arstechnica.com',
  },
  {
    id: 'bbc-tech',
    publisher: 'BBC Technology',
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
    hostname: 'feeds.bbci.co.uk',
    defaultCategories: ['latest'],
    siteUrl: 'https://www.bbc.com/news/technology',
  },
  {
    id: 'openai-news',
    publisher: 'OpenAI News',
    url: 'https://openai.com/news/rss.xml',
    hostname: 'openai.com',
    defaultCategories: ['latest', 'ai'],
    siteUrl: 'https://openai.com/news/',
  },
  {
    id: 'huggingface',
    publisher: 'Hugging Face Blog',
    url: 'https://huggingface.co/blog/feed.xml',
    hostname: 'huggingface.co',
    defaultCategories: ['latest', 'ai'],
    siteUrl: 'https://huggingface.co/blog',
  },
  {
    id: 'google-ai',
    publisher: 'Google AI Blog',
    url: 'https://blog.google/innovation-and-ai/technology/ai/rss/',
    hostname: 'blog.google',
    defaultCategories: ['latest', 'ai'],
    siteUrl: 'https://blog.google/innovation-and-ai/technology/ai/',
  },
];

export const ALLOWED_FEED_HOSTS: ReadonlySet<string> = new Set(
  ALLOWED_RSS_FEEDS.map((f) => f.hostname.toLowerCase())
);

export const VALID_NEWS_CATEGORIES: ReadonlySet<TechNewsCategory> = new Set([
  'latest',
  'ai',
  'android',
  'computer',
  'cybersecurity',
  'networking',
  'science',
]);

export const NEWS_CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes
export const NEWS_REFRESH_COOLDOWN_MS = 60 * 1000; // 60 seconds minimum between forced refreshes
const FETCH_TIMEOUT_MS = 8_000;
const MAX_RESPONSE_BYTES = 1_500_000; // 1.5 MB hard cap (supports OpenAI's ~913 KB feed)
const MAX_ITEMS_PER_FEED = 12;
const MAX_REDIRECTS = 2;
const MAX_SUMMARY_LENGTH = 260;

// =============================================================================
// IP & SSRF Guards
// =============================================================================

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let val = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    val = ((val << 8) | n) >>> 0;
  }
  return val >>> 0;
}

export function isDisallowedIp(rawIp: string): boolean {
  const cleaned = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!cleaned) return true;

  const ipType = net.isIP(cleaned);
  if (ipType === 4) {
    const n = ipv4ToInt(cleaned);
    if (n === null) return true;
    const a = (n >>> 24) & 255;
    const b = (n >>> 16) & 255;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8 private
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
    if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
    if (a === 192 && b === 0 && ((n >>> 8) & 255) === 2) return true; // TEST-NET-1
    if (a >= 224) return true; // multicast & reserved
    return false;
  }

  if (ipType === 6) {
    if (cleaned === '::' || cleaned === '::1') return true;
    // IPv4-mapped IPv6 e.g. ::ffff:127.0.0.1
    const v4Match = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(cleaned);
    if (v4Match) return isDisallowedIp(v4Match[1]);
    // Unique local fc00::/7
    if (/^f[cd][0-9a-f]{2}:/.test(cleaned)) return true;
    // Link-local fe80::/10
    if (/^fe[89ab][0-9a-f]:/.test(cleaned)) return true;
    // Multicast ff00::/8
    if (/^ff[0-9a-f]{2}:/.test(cleaned)) return true;
    return false;
  }

  return true;
}

export function validateAllowlistedFeedUrl(
  rawUrl: string,
  allowedHosts: ReadonlySet<string> = ALLOWED_FEED_HOSTS
): URL {
  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== 'https:') {
    throw new Error('Only HTTPS RSS feeds are allowed.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('RSS URLs with embedded credentials are blocked.');
  }
  if (parsed.port && parsed.port !== '443') {
    throw new Error('Non-standard port blocked for RSS fetch.');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    net.isIP(host.replace(/^\[|\]$/g, '')) !== 0
  ) {
    throw new Error('Direct IP or local hostname blocked.');
  }
  if (!allowedHosts.has(host)) {
    throw new Error(`Feed host not in allowlist: ${host}`);
  }
  return parsed;
}

export function validateSafeHttpsArticleUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      (net.isIP(host) !== 0 && isDisallowedIp(host))
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

async function assertHostResolvesPublicly(hostname: string): Promise<void> {
  const records = await dns.lookup(hostname, { all: true, verbatim: true });
  if (!records || records.length === 0) {
    throw new Error('DNS lookup returned no addresses.');
  }
  for (const rec of records) {
    if (isDisallowedIp(rec.address)) {
      throw new Error(`Blocked private/reserved resolved IP for ${hostname}`);
    }
  }
}

async function readBodyWithByteLimit(response: Response, maxBytes: number): Promise<string> {
  const contentLength = Number(response.headers.get('content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new Error(`RSS response exceeded maximum size (${maxBytes} bytes).`);
  }

  if (!response.body) {
    const text = await response.text();
    if (Buffer.byteLength(text, 'utf8') > maxBytes) {
      throw new Error(`RSS response exceeded maximum size (${maxBytes} bytes).`);
    }
    return text;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          throw new Error(`RSS response exceeded maximum size (${maxBytes} bytes).`);
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks).toString('utf8');
}

async function fetchFeedXmlSafely(
  startUrl: string,
  allowedHosts: ReadonlySet<string> = ALLOWED_FEED_HOSTS
): Promise<string> {
  let currentUrl = validateAllowlistedFeedUrl(startUrl, allowedHosts);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertHostResolvesPublicly(currentUrl.hostname);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'TAJ-AI-NewsReader/1.0 (+personal-noncommercial-rss-reader)',
          Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9',
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      if (hop >= MAX_REDIRECTS) {
        throw new Error('Too many redirects while fetching RSS feed.');
      }
      const location = response.headers.get('location');
      if (!location) {
        throw new Error('Redirect response missing Location header.');
      }
      const resolvedNext = new URL(location, currentUrl);
      currentUrl = validateAllowlistedFeedUrl(resolvedNext.toString(), allowedHosts);
      continue;
    }

    if (!response.ok) {
      throw new Error(`Feed responded with HTTP ${response.status}`);
    }

    return await readBodyWithByteLimit(response, MAX_RESPONSE_BYTES);
  }

  throw new Error('RSS redirect limit exceeded.');
}

// =============================================================================
// XML Safety, HTML Sanitization & RSS/Atom Parsing (Zero XXE)
// =============================================================================

export function assertSafeXmlPayload(xml: string): void {
  if (/<!ENTITY\b/i.test(xml)) {
    throw new Error('Unsafe XML entity declaration rejected.');
  }
  if (/<!DOCTYPE\b/i.test(xml)) {
    throw new Error('Unsafe XML DOCTYPE declaration rejected.');
  }
}

function unwrapCdata(raw: string): string {
  return raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
}

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&gt;/gi, '>')
    .replace(/&lt;/gi, '<')
    .replace(/&amp;/gi, '&');
}

export function sanitizeHtmlToPlainText(rawHtml: string, maxLen = MAX_SUMMARY_LENGTH): string {
  const unwrapped = unwrapCdata(rawHtml);
  // Decode once if HTML was double-encoded inside RSS XML
  const decoded = decodeXmlEntities(unwrapped);
  const withoutDangerousBlocks = decoded
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, ' ')
    .replace(/<object\b[\s\S]*?<\/object>/gi, ' ')
    .replace(/<embed\b[\s\S]*?>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  const strippedTags = withoutDangerousBlocks.replace(/<[^>]+>/g, ' ');
  const normalized = decodeXmlEntities(strippedTags)
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();

  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.65 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function extractTagContent(block: string, tagName: string): string {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = re.exec(block);
  return match ? match[1] : '';
}

function extractAtomLink(block: string): string {
  const links = block.match(/<link\b[^>]*>/gi) ?? [];
  let fallbackHref = '';
  for (const tag of links) {
    const hrefMatch = /\bhref\s*=\s*["']([^"']+)["']/i.exec(tag);
    if (!hrefMatch) continue;
    const href = decodeXmlEntities(hrefMatch[1]);
    if (!fallbackHref) fallbackHref = href;
    if (/\brel\s*=\s*["']alternate["']/i.test(tag) || !/\brel\s*=/i.test(tag)) {
      return href;
    }
  }
  return fallbackHref;
}

function extractSafeImageFromBlock(block: string, rawHtmlContent: string): string | null {
  const attrPatterns = [
    /<media:content\b[^>]*\burl\s*=\s*["']([^"']+)["'][^>]*>/gi,
    /<media:thumbnail\b[^>]*\burl\s*=\s*["']([^"']+)["'][^>]*>/gi,
    /<enclosure\b[^>]*\btype\s*=\s*["']image\/[^"']*["'][^>]*\burl\s*=\s*["']([^"']+)["'][^>]*>/gi,
    /<enclosure\b[^>]*\burl\s*=\s*["']([^"']+)["'][^>]*\btype\s*=\s*["']image\/[^"']*["'][^>]*>/gi,
  ];

  for (const re of attrPatterns) {
    let match: RegExpExecArray | null;
    while ((match = re.exec(block)) !== null) {
      const candidate = decodeXmlEntities(match[1]);
      const valid = validateSafeHttpsArticleUrl(candidate);
      if (valid) return valid;
    }
  }

  // Fallback: inspect first <img src="https://..."> inside HTML summary/content (never rendered as HTML)
  const decodedHtml = decodeXmlEntities(unwrapCdata(rawHtmlContent));
  const imgMatch = /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i.exec(decodedHtml);
  if (imgMatch) {
    return validateSafeHttpsArticleUrl(decodeXmlEntities(imgMatch[1]));
  }

  return null;
}

function classifyArticleCategories(
  feed: TechNewsFeedConfig,
  title: string,
  summary: string
): TechNewsCategory[] {
  const set = new Set<TechNewsCategory>(feed.defaultCategories);
  const text = `${title} ${summary}`.toLowerCase();

  if (/\b(ai|artificial intelligence|llm|gpt|gemini|claude|openai|model|neural|agent|deep learning|hugging face)\b/.test(text)) {
    set.add('ai');
  }
  if (/\b(android|pixel|samsung|galaxy|smartphone|iphone|ios|mobile|play store|qualcomm|snapdragon)\b/.test(text)) {
    set.add('android');
  }
  if (/\b(windows|macos|linux|laptop|pc|cpu|gpu|intel|amd|nvidia|software|browser|chrome|xbox|app|developer|open source)\b/.test(text)) {
    set.add('computer');
  }
  if (/\b(security|cyber|hack|breach|malware|ransomware|phishing|vulnerability|zero-day|encryption|privacy|password|auth)\b/.test(text)) {
    set.add('cybersecurity');
  }
  if (/\b(network|wifi|wi-fi|5g|6g|dns|vpn|internet|broadband|fiber|satellite|starlink|cloud|outage|server|router)\b/.test(text)) {
    set.add('networking');
  }
  if (/\b(science|space|nasa|spacex|quantum|robot|robotics|battery|solar|chip|biotech|physics|fusion|energy|research)\b/.test(text)) {
    set.add('science');
  }

  set.add('latest');
  return Array.from(set);
}

function toIsoDateOrNull(rawDate: string): string | null {
  const cleaned = sanitizeHtmlToPlainText(rawDate, 80);
  if (!cleaned) return null;
  const ts = Date.parse(cleaned);
  if (Number.isNaN(ts)) return null;
  return new Date(ts).toISOString();
}

export function parseFeedXml(
  xml: string,
  feed: TechNewsFeedConfig,
  maxItems = MAX_ITEMS_PER_FEED
): TechNewsItem[] {
  assertSafeXmlPayload(xml);

  const isAtom = /<feed[\s>]/i.test(xml) && /<entry[\s>]/i.test(xml);
  const blockRegex = isAtom
    ? /<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi
    : /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;

  const items: TechNewsItem[] = [];
  let match: RegExpExecArray | null;

  while (items.length < maxItems && (match = blockRegex.exec(xml)) !== null) {
    const block = match[1];
    const rawTitle = extractTagContent(block, 'title');
    const title = sanitizeHtmlToPlainText(rawTitle, 180);
    if (!title) continue;

    const rawLink = isAtom ? extractAtomLink(block) : extractTagContent(block, 'link');
    const cleanLink = isAtom
      ? validateSafeHttpsArticleUrl(rawLink)
      : validateSafeHttpsArticleUrl(decodeXmlEntities(unwrapCdata(rawLink)));
    if (!cleanLink) continue;

    const rawSummary = isAtom
      ? extractTagContent(block, 'summary') || extractTagContent(block, 'content')
      : extractTagContent(block, 'description') || extractTagContent(block, 'content:encoded');
    const summary = rawSummary ? sanitizeHtmlToPlainText(rawSummary, MAX_SUMMARY_LENGTH) : '';

    const rawDate = isAtom
      ? extractTagContent(block, 'published') || extractTagContent(block, 'updated')
      : extractTagContent(block, 'pubDate') || extractTagContent(block, 'dc:date');
    const publishedAt = rawDate ? toIsoDateOrNull(rawDate) : null;

    const imageUrl = extractSafeImageFromBlock(block, rawSummary);
    const categories = classifyArticleCategories(feed, title, summary);

    items.push({
      id: `${feed.id}:${cleanLink}`,
      feedId: feed.id,
      publisher: feed.publisher,
      title,
      summary,
      url: cleanLink,
      imageUrl,
      publishedAt,
      categories,
    });
  }

  return items;
}

// =============================================================================
// Server-Side In-Memory Cache & Aggregator
// =============================================================================

interface FeedCacheEntry {
  articles: TechNewsItem[];
  fetchedAt: number;
}

const perFeedCache = new Map<string, FeedCacheEntry>();
let aggregatedCache: { payload: TechNewsResponse; fetchedAt: number } | null = null;
let lastForcedRefreshAt = 0;
let inFlightFetch: Promise<TechNewsResponse> | null = null;

function sortArticlesNewestFirst(items: TechNewsItem[]): TechNewsItem[] {
  return [...items].sort((a, b) => {
    const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return tb - ta;
  });
}

function deduplicateArticles(items: TechNewsItem[]): TechNewsItem[] {
  const seen = new Set<string>();
  const out: TechNewsItem[] = [];
  for (const item of items) {
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    out.push(item);
  }
  return out;
}

function filterByCategory(
  articles: TechNewsItem[],
  category?: TechNewsCategory
): TechNewsItem[] {
  if (!category || category === 'latest') return articles;
  return articles.filter((item) => item.categories.includes(category));
}

async function refreshAllFeeds(): Promise<TechNewsResponse> {
  const now = Date.now();
  const feedErrors: TechNewsFeedError[] = [];
  const sources: TechNewsResponse['sources'] = [];
  const combined: TechNewsItem[] = [];

  const results = await Promise.allSettled(
    ALLOWED_RSS_FEEDS.map(async (feed) => {
      const xml = await fetchFeedXmlSafely(feed.url, ALLOWED_FEED_HOSTS);
      const articles = parseFeedXml(xml, feed, MAX_ITEMS_PER_FEED);
      return { feed, articles };
    })
  );

  for (let i = 0; i < results.length; i++) {
    const feed = ALLOWED_RSS_FEEDS[i];
    const outcome = results[i];

    if (outcome.status === 'fulfilled') {
      perFeedCache.set(feed.id, { articles: outcome.value.articles, fetchedAt: now });
      combined.push(...outcome.value.articles);
      sources.push({
        id: feed.id,
        publisher: feed.publisher,
        siteUrl: feed.siteUrl,
        ok: true,
      });
    } else {
      const reason =
        outcome.reason instanceof Error ? outcome.reason.message : 'Unable to fetch feed.';
      feedErrors.push({
        feedId: feed.id,
        publisher: feed.publisher,
        message: reason,
      });

      // Fallback to previous cached items for this feed if available
      const stale = perFeedCache.get(feed.id);
      if (stale?.articles.length) {
        combined.push(...stale.articles);
      }

      sources.push({
        id: feed.id,
        publisher: feed.publisher,
        siteUrl: feed.siteUrl,
        ok: false,
      });
    }
  }

  const deduped = sortArticlesNewestFirst(deduplicateArticles(combined));
  const payload: TechNewsResponse = {
    ok: true,
    articles: deduped,
    sources,
    feedErrors,
    lastUpdated: new Date(now).toISOString(),
    cacheTtlSeconds: Math.round(NEWS_CACHE_TTL_MS / 1000),
    fromCache: false,
  };

  if (deduped.length > 0) {
    aggregatedCache = { payload, fetchedAt: now };
  }

  return payload;
}

export async function getTechNewsSnapshot(options?: {
  forceRefresh?: boolean;
  category?: TechNewsCategory;
}): Promise<TechNewsResponse> {
  const now = Date.now();
  const forceRefresh = Boolean(options?.forceRefresh);
  const category = options?.category && VALID_NEWS_CATEGORIES.has(options.category)
    ? options.category
    : 'latest';

  const hasFreshCache =
    aggregatedCache !== null && now - aggregatedCache.fetchedAt < NEWS_CACHE_TTL_MS;

  if (hasFreshCache && !forceRefresh && aggregatedCache) {
    return {
      ...aggregatedCache.payload,
      articles: filterByCategory(aggregatedCache.payload.articles, category),
      fromCache: true,
    };
  }

  const lastActualFetchAt = Math.max(lastForcedRefreshAt, aggregatedCache?.fetchedAt ?? 0);
  if (
    forceRefresh &&
    aggregatedCache !== null &&
    now - lastActualFetchAt < NEWS_REFRESH_COOLDOWN_MS
  ) {
    const remainingSec = Math.ceil(
      (NEWS_REFRESH_COOLDOWN_MS - (now - lastActualFetchAt)) / 1000
    );
    return {
      ...aggregatedCache.payload,
      articles: filterByCategory(aggregatedCache.payload.articles, category),
      fromCache: true,
      refreshCooldownSeconds: remainingSec,
    };
  }

  if (forceRefresh) {
    lastForcedRefreshAt = now;
  }

  if (!inFlightFetch) {
    inFlightFetch = refreshAllFeeds().finally(() => {
      inFlightFetch = null;
    });
  }

  const fresh = await inFlightFetch;
  return {
    ...fresh,
    articles: filterByCategory(fresh.articles, category),
  };
}
