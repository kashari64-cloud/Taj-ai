import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type Conversation,
} from '../types/chat';

const CONVERSATIONS_KEY = 'taj_ai_conversations_v1';
const SETTINGS_KEY = 'taj_ai_settings_v1';

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      uiLanguage: parsed.uiLanguage === 'bn' ? 'bn' : 'en',
      replyLanguage:
        parsed.replyLanguage === 'en' || parsed.replyLanguage === 'bn'
          ? parsed.replyLanguage
          : 'auto',
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      fontSize:
        parsed.fontSize === 'sm' || parsed.fontSize === 'lg'
          ? parsed.fontSize
          : 'md',
      responseStyle:
        parsed.responseStyle === 'concise' || parsed.responseStyle === 'detailed'
          ? parsed.responseStyle
          : 'balanced',
      thinkingLevel:
        parsed.thinkingLevel === 'minimal' ||
        parsed.thinkingLevel === 'medium' ||
        parsed.thinkingLevel === 'high'
          ? parsed.thinkingLevel
          : 'low',
      customInstructions:
        typeof parsed.customInstructions === 'string'
          ? parsed.customInstructions.slice(0, 1500)
          : '',
      webSearchEnabled: parsed.webSearchEnabled !== false,
      speechLang:
        parsed.speechLang === 'en-US' || parsed.speechLang === 'bn-BD'
          ? parsed.speechLang
          : 'auto',
      speechRate:
        typeof parsed.speechRate === 'number' &&
        parsed.speechRate >= 0.7 &&
        parsed.speechRate <= 1.5
          ? parsed.speechRate
          : 1,
      autoReadReplies: parsed.autoReadReplies === true,
      dailyRequestLimit:
        typeof parsed.dailyRequestLimit === 'number' &&
        parsed.dailyRequestLimit >= 5 &&
        parsed.dailyRequestLimit <= 1000
          ? Math.floor(parsed.dailyRequestLimit)
          : DEFAULT_SETTINGS.dailyRequestLimit,
      dailyTokenLimit:
        typeof parsed.dailyTokenLimit === 'number' &&
        parsed.dailyTokenLimit >= 2000 &&
        parsed.dailyTokenLimit <= 1_000_000
          ? Math.floor(parsed.dailyTokenLimit)
          : DEFAULT_SETTINGS.dailyTokenLimit,
      maxOutputTokens:
        typeof parsed.maxOutputTokens === 'number' &&
        parsed.maxOutputTokens >= 128 &&
        parsed.maxOutputTokens <= 4096
          ? Math.floor(parsed.maxOutputTokens)
          : DEFAULT_SETTINGS.maxOutputTokens,
      localAiMode:
        parsed.localAiMode === 'prefer_local' ? 'prefer_local' : 'fallback',
      localAiBackend:
        parsed.localAiBackend === 'webgpu'
          ? 'webgpu'
          : parsed.localAiBackend === 'cpu'
            ? 'cpu'
            : DEFAULT_SETTINGS.localAiBackend,
      localAiModelId:
        typeof parsed.localAiModelId === 'string' && parsed.localAiModelId.trim()
          ? parsed.localAiModelId.trim()
          : DEFAULT_SETTINGS.localAiModelId,
      localAiCpuModelId:
        typeof parsed.localAiCpuModelId === 'string' && parsed.localAiCpuModelId.trim()
          ? parsed.localAiCpuModelId.trim()
          : DEFAULT_SETTINGS.localAiCpuModelId,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors silently in restricted browsing modes
  }
}

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(CONVERSATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (c): c is Conversation =>
          Boolean(c) &&
          typeof c.id === 'string' &&
          typeof c.title === 'string' &&
          Array.isArray(c.messages)
      )
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return [];
  }
}

/**
 * Saves conversations to localStorage with safe quota handling.
 * If browser storage is full due to image attachments, strips older
 * base64 images first so text history is preserved.
 */
export function saveConversations(conversations: Conversation[]): void {
  try {
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
  } catch {
    try {
      const stripped = conversations.map((conv, cIdx) => ({
        ...conv,
        messages: conv.messages.map((msg, mIdx) => {
          // Keep the newest message's image in the newest chat if possible
          if (cIdx === 0 && mIdx >= conv.messages.length - 2) {
            return msg;
          }
          return msg.image ? { ...msg, image: null } : msg;
        }),
      }));
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(stripped));
    } catch {
      try {
        const textOnly = conversations.map((conv) => ({
          ...conv,
          messages: conv.messages.map((msg) => ({ ...msg, image: null })),
        }));
        localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(textOnly));
      } catch {
        // Storage unavailable
      }
    }
  }
}

export function exportConversationsJson(conversations: Conversation[]): void {
  const payload = {
    app: 'TAJ AI',
    exportedAt: new Date().toISOString(),
    conversationCount: conversations.length,
    conversations: conversations.map((conv) => ({
      id: conv.id,
      title: conv.title,
      createdAt: new Date(conv.createdAt).toISOString(),
      updatedAt: new Date(conv.updatedAt).toISOString(),
      messages: conv.messages.map((msg) => ({
        role: msg.role,
        text: msg.text,
        hasImage: Boolean(msg.image),
        sources: msg.sources && msg.sources.length > 0 ? msg.sources : undefined,
        searchQueries:
          msg.searchQueries && msg.searchQueries.length > 0
            ? msg.searchQueries
            : undefined,
        createdAt: new Date(msg.createdAt).toISOString(),
      })),
    })),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.download = `taj-ai-history-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export type DateBucket = 'today' | 'yesterday' | 'previous7Days' | 'older';

export function groupConversationsByDate(
  conversations: Conversation[]
): Array<{ bucket: DateBucket; items: Conversation[] }> {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
  const startOf7Days = startOfToday - 7 * 24 * 60 * 60 * 1000;

  const groups: Record<DateBucket, Conversation[]> = {
    today: [],
    yesterday: [],
    previous7Days: [],
    older: [],
  };

  for (const conv of conversations) {
    const ts = conv.updatedAt || conv.createdAt;
    if (ts >= startOfToday) {
      groups.today.push(conv);
    } else if (ts >= startOfYesterday) {
      groups.yesterday.push(conv);
    } else if (ts >= startOf7Days) {
      groups.previous7Days.push(conv);
    } else {
      groups.older.push(conv);
    }
  }

  const order: DateBucket[] = ['today', 'yesterday', 'previous7Days', 'older'];
  return order
    .filter((bucket) => groups[bucket].length > 0)
    .map((bucket) => ({ bucket, items: groups[bucket] }));
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
