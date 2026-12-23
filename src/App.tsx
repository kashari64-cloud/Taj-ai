import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from 'react';
import {
  Cpu,
  ImagePlus,
  Menu,
  PanelLeft,
  Settings,
  SquarePen,
  Terminal,
  WifiOff,
} from 'lucide-react';
import { translations } from './i18n/translations';
import type {
  AppSettings,
  ChatMessage,
  Conversation,
  MessageImage,
} from './types/chat';
import {
  createId,
  exportConversationsJson,
  loadConversations,
  loadSettings,
  saveConversations,
  saveSettings,
} from './utils/storage';
import { isSupportedImageFile, processImageFile } from './utils/image';
import { Sidebar } from './components/Sidebar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChatMessageItem } from './components/ChatMessageItem';
import { Composer } from './components/Composer';
import { SettingsView } from './components/SettingsView';
import { ItSectionView } from './components/ItSectionView';
import { ConfirmModal, ImageLightbox } from './components/ConfirmModal';
import { TajLogo } from './components/TajLogo';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { useLocalAi } from './hooks/useLocalAi';
import {
  decideChatRoute,
  extractRuntimeErrorMessage,
  getLocalCpuModelById,
  getLocalModelById,
  isNetworkOfflineError,
  isWebGpuDeviceLostError,
} from './utils/localAi';

function buildFallbackTitle(text: string, hasImage: boolean, fallbackLabel: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned) {
    return cleaned.length > 42 ? `${cleaned.slice(0, 42)}…` : cleaned;
  }
  return hasImage ? 'Image chat' : fallbackLabel;
}

const FONT_SIZE_PX: Record<AppSettings['fontSize'], string> = {
  sm: '14px',
  md: '15px',
  lg: '17px',
};

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadConversations()
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null
  );
  const [activeView, setActiveView] = useState<'chat' | 'settings' | 'it'>('chat');

  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [sidebarDesktopOpen, setSidebarDesktopOpen] = useState(true);

  const [composerValue, setComposerValue] = useState('');
  const [attachedImage, setAttachedImage] = useState<MessageImage | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingImage, setIsDraggingImage] = useState(false);

  const [streamingState, setStreamingState] = useState<{
    conversationId: string;
    messageId: string;
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Conversation | null>(null);
  const [confirmClearAllOpen, setConfirmClearAllOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<MessageImage | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const userScrolledUpRef = useRef(false);
  const dragDepthRef = useRef(0);

  const t = translations[settings.uiLanguage];

  const tts = useSpeechSynthesis({
    preferredLang: settings.speechLang,
    uiLanguage: settings.uiLanguage,
    rate: settings.speechRate,
    unsupportedMessage: t.ttsUnsupported,
    noBengaliVoiceWarning: t.ttsNoBengaliVoice,
    errorMessage: t.ttsError,
  });
  const { play: ttsPlay, stop: ttsStop, activeMessageId: ttsActiveMessageId } = tts;

  const localAi = useLocalAi(
    settings.localAiBackend,
    settings.localAiModelId,
    settings.localAiCpuModelId
  );
  const {
    activeBackend: localAiActiveBackend,
    loadedModelId: localAiLoadedModelId,
    webGpuFailed: localAiWebGpuFailed,
    cpu: localAiCpu,
    webgpu: localAiWebGpu,
  } = localAi;

  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  useEffect(() => {
    const syncOnline = () => {
      setIsOffline(typeof navigator !== 'undefined' ? navigator.onLine === false : false);
    };
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    window.addEventListener('focus', syncOnline);
    document.addEventListener('visibilitychange', syncOnline);
    syncOnline();
    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
      window.removeEventListener('focus', syncOnline);
      document.removeEventListener('visibilitychange', syncOnline);
    };
  }, []);

  const anyLocalReady = localAiCpu.isReady || localAiWebGpu.isReady;

  const resolveReadyLocalBackend = useCallback((): 'cpu' | 'webgpu' | null => {
    if (settings.localAiBackend === 'cpu' && localAiCpu.isReady) return 'cpu';
    if (settings.localAiBackend === 'webgpu' && localAiWebGpu.isReady) return 'webgpu';
    if (localAiCpu.isReady) return 'cpu';
    if (localAiWebGpu.isReady) return 'webgpu';
    return null;
  }, [localAiCpu.isReady, localAiWebGpu.isReady, settings.localAiBackend]);

  const localRouteStatus = useMemo(
    () =>
      decideChatRoute({
        localAiMode: settings.localAiMode,
        preferredBackend: settings.localAiBackend,
        cpuReady: localAiCpu.isReady,
        webGpuReady: localAiWebGpu.isReady,
        isOffline,
        hasImages: false,
      }),
    [
      isOffline,
      localAiCpu.isReady,
      localAiWebGpu.isReady,
      settings.localAiBackend,
      settings.localAiMode,
    ]
  );

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  // Sync theme, font size, language, and Android theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.setProperty('--chat-font-size', FONT_SIZE_PX[settings.fontSize]);
    root.lang = settings.uiLanguage;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        settings.theme === 'dark' ? '#111214' : '#f7f6f3'
      );
    }

    saveSettings(settings);
  }, [settings]);

  // Persist conversations
  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  // Scroll helper
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'auto') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledUpRef.current = distanceFromBottom > 120;
  }, []);

  // Auto-scroll on active conversation switch
  useEffect(() => {
    userScrolledUpRef.current = false;
    scrollToBottom('auto');
  }, [activeConversationId, activeView, scrollToBottom]);

  // Auto-scroll during streaming unless user scrolled up
  useEffect(() => {
    if (!streamingState || userScrolledUpRef.current) return;
    scrollToBottom('auto');
  }, [conversations, streamingState, scrollToBottom]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarMobileOpen) {
        setSidebarMobileOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setActiveConversationId(null);
        setActiveView('chat');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarMobileOpen]);

  // Cancel active stream helper
  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStreamingState(null);
  }, []);

  // Generate smart short title in background after first successful reply
  const generateSmartTitle = useCallback(
    async (
      conversationId: string,
      userMessage: string,
      assistantMessage: string
    ) => {
      try {
        const res = await fetch('/api/title', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userMessage,
            assistantMessage,
            uiLanguage: settings.uiLanguage,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { title?: string };
        if (data.title && data.title.trim()) {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === conversationId && !c.titleGenerated
                ? { ...c, title: data.title!.trim(), titleGenerated: true }
                : c
            )
          );
        }
      } catch {
        // Leave fallback title intact
      }
    },
    [settings.uiLanguage]
  );

  // Local on-device streaming inference — CPU/WASM or WebGPU (zero API cost)
  const streamLocalAssistantReply = useCallback(
    async (
      conversationId: string,
      historyMessages: ChatMessage[],
      assistantMessageId: string,
      fallbackFrom?: 'gemini' | 'secondary',
      backendOverride?: 'cpu' | 'webgpu'
    ) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setStreamingState({ conversationId, messageId: assistantMessageId });
      userScrolledUpRef.current = false;

      const targetBackend = backendOverride ?? localAiActiveBackend;
      const isCpu = targetBackend === 'cpu';
      const runtimeLabel = isCpu ? 'Local AI (CPU)' : 'Local AI (WebGPU)';
      const modelLabel = isCpu
        ? getLocalCpuModelById(localAiCpu.loadedModelId || settings.localAiCpuModelId).label
        : getLocalModelById(localAiWebGpu.loadedModelId || localAiLoadedModelId || settings.localAiModelId).label;
      const runStream = isCpu ? localAiCpu.generateStream : localAiWebGpu.generateStream;
      let accumulated = '';

      const updateAssistant = (patch: Partial<ChatMessage>) => {
        setConversations((prev) =>
          prev.map((conv) => {
            if (conv.id !== conversationId) return conv;
            return {
              ...conv,
              updatedAt: Date.now(),
              messages: conv.messages.map((m) =>
                m.id === assistantMessageId ? { ...m, ...patch } : m
              ),
            };
          })
        );
      };

      updateAssistant({
        error: undefined,
        noCloudProvider: undefined,
        quotaBlocked: undefined,
        cpuFallbackAvailable: undefined,
        providerFailures: undefined,
        isSearching: false,
        provider: {
          id: 'local',
          label: runtimeLabel,
          model: modelLabel,
          ...(fallbackFrom ? { fallbackFrom } : {}),
        },
      });

      try {
        const ok = await runStream({
          history: historyMessages.map((m) => ({ role: m.role, text: m.text })),
          replyLanguage: settings.replyLanguage,
          responseStyle: settings.responseStyle,
          customInstructions: settings.customInstructions,
          maxTokens: settings.maxOutputTokens,
          signal: controller.signal,
          onDelta: (chunk) => {
            accumulated += chunk;
            updateAssistant({
              text: accumulated,
              error: undefined,
              isSearching: false,
            });
          },
        });

        if (controller.signal.aborted) {
          if (!accumulated.trim()) {
            setConversations((prev) =>
              prev.map((conv) =>
                conv.id === conversationId
                  ? {
                      ...conv,
                      messages: conv.messages.filter((m) => m.id !== assistantMessageId),
                    }
                  : conv
              )
            );
          }
          return;
        }

        if (!ok && !accumulated.trim()) {
          updateAssistant({
            error: `${runtimeLabel} (${modelLabel}) completed with zero tokens generated. Try a shorter Bengali or English prompt or reload the model in Settings.`,
          });
        } else {
          updateAssistant({
            usageWarning: isCpu
              ? t.localAiNoWebSearchCpuNote
              : t.localAiNoWebSearchNote,
          });
          if (settings.autoReadReplies && accumulated.trim()) {
            ttsPlay(assistantMessageId, accumulated);
          }
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const msg = extractRuntimeErrorMessage(
          err,
          `${runtimeLabel} inference failed on this device without an error message.`
        );
        const offerCpuFallback =
          !isCpu && (isWebGpuDeviceLostError(err) || localAiWebGpuFailed);
        updateAssistant({
          text: accumulated,
          error: msg,
          ...(offerCpuFallback ? { cpuFallbackAvailable: true } : {}),
        });
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setStreamingState((curr) =>
          curr && curr.messageId === assistantMessageId ? null : curr
        );
      }
    },
    [
      localAiActiveBackend,
      localAiCpu.generateStream,
      localAiCpu.loadedModelId,
      localAiLoadedModelId,
      localAiWebGpu.generateStream,
      localAiWebGpu.loadedModelId,
      localAiWebGpuFailed,
      settings.autoReadReplies,
      settings.customInstructions,
      settings.localAiCpuModelId,
      settings.localAiModelId,
      settings.maxOutputTokens,
      settings.replyLanguage,
      settings.responseStyle,
      t.localAiNoWebSearchCpuNote,
      t.localAiNoWebSearchNote,
      ttsPlay,
    ]
  );

  // Core SSE streaming request (Gemini primary + optional verified free secondary)
  const streamAssistantReply = useCallback(
    async (
      conversationId: string,
      historyMessages: ChatMessage[],
      assistantMessageId: string,
      shouldAutoTitle: boolean,
      isRegenerate = false
    ) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setStreamingState({ conversationId, messageId: assistantMessageId });
      userScrolledUpRef.current = false;

      let accumulated = '';
      let streamError: string | null = null;
      let streamNoCloudProvider = false;
      let streamFailures: ChatMessage['providerFailures'] | undefined;
      let streamQuotaBlocked = false;
      let handedOffToLocal = false;

      const updateAssistant = (patch: Partial<ChatMessage>) => {
        setConversations((prev) =>
          prev.map((conv) => {
            if (conv.id !== conversationId) return conv;
            return {
              ...conv,
              updatedAt: Date.now(),
              messages: conv.messages.map((m) =>
                m.id === assistantMessageId ? { ...m, ...patch } : m
              ),
            };
          })
        );
      };

      try {
        const payloadMessages = historyMessages.map((m) => ({
          role: m.role,
          text: m.text,
          image: m.image
            ? { mimeType: m.image.mimeType, data: m.image.data }
            : null,
        }));

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: payloadMessages,
            replyLanguage: settings.replyLanguage,
            responseStyle: settings.responseStyle,
            thinkingLevel: settings.thinkingLevel,
            customInstructions: settings.customInstructions,
            webSearchEnabled: settings.webSearchEnabled,
            isRegenerate,
            limits: {
              maxRequestsPerDay: settings.dailyRequestLimit,
              maxDailyTokens: settings.dailyTokenLimit,
              maxOutputTokens: settings.maxOutputTokens,
            },
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          let errMsg = `Request failed (${response.status}).`;
          let quotaBlocked = false;
          try {
            const errJson = (await response.json()) as {
              error?: string;
              quotaBlocked?: boolean;
            };
            if (errJson.error) errMsg = errJson.error;
            quotaBlocked = Boolean(errJson.quotaBlocked);
          } catch {
            // Use default status message
          }
          if (quotaBlocked) {
            updateAssistant({
              text: '',
              error: errMsg,
              quotaBlocked: true,
              isSearching: false,
            });
            return;
          }
          throw new Error(errMsg);
        }

        if (!response.body) {
          throw new Error('Streaming response is unavailable in this browser.');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const rawEvent of events) {
            const lines = rawEvent.split('\n');
            for (const line of lines) {
              if (!line.startsWith('data: ')) continue;
              const jsonStr = line.slice(6).trim();
              if (!jsonStr) continue;
              try {
                const parsed = JSON.parse(jsonStr) as {
                  type?: string;
                  text?: string;
                  message?: string;
                  id?: 'gemini' | 'secondary';
                  label?: string;
                  model?: string;
                  fallbackFrom?: 'gemini' | 'secondary';
                  fallbackReason?: string;
                  noCloudProvider?: boolean;
                  failures?: ChatMessage['providerFailures'];
                  provider?: ChatMessage['provider'];
                  status?: 'searching' | 'done' | 'unavailable';
                  reason?: string;
                  queries?: string[];
                  sources?: ChatMessage['sources'];
                  searchMeta?: {
                    usedWebSearch?: boolean;
                    searchUnavailable?: boolean;
                    reason?: string;
                    queries?: string[];
                  };
                  usageMeta?: {
                    budgetState?: 'ok' | 'warning' | 'exhausted';
                    requestsToday?: number;
                    maxRequestsPerDay?: number;
                    tokensTodayTotal?: number;
                    maxDailyTokens?: number;
                    compactedContext?: boolean;
                    warnings?: Array<{ code: string; message: string }>;
                  };
                };
                if (parsed.type === 'provider' && parsed.id && parsed.label && parsed.model) {
                  updateAssistant({
                    provider: {
                      id: parsed.id,
                      label: parsed.label,
                      model: parsed.model,
                      ...(parsed.fallbackFrom ? { fallbackFrom: parsed.fallbackFrom } : {}),
                      ...(parsed.fallbackReason ? { fallbackReason: parsed.fallbackReason } : {}),
                    },
                  });
                } else if (parsed.type === 'delta' && parsed.text) {
                  accumulated += parsed.text;
                  updateAssistant({
                    text: accumulated,
                    error: undefined,
                    noCloudProvider: undefined,
                    providerFailures: undefined,
                    quotaBlocked: undefined,
                    isSearching: false,
                  });
                } else if (parsed.type === 'search_status') {
                  if (parsed.status === 'searching') {
                    updateAssistant({
                      isSearching: true,
                      usedWebSearch: true,
                      ...(Array.isArray(parsed.queries)
                        ? { searchQueries: parsed.queries }
                        : {}),
                    });
                  } else if (parsed.status === 'done') {
                    updateAssistant({
                      isSearching: false,
                      usedWebSearch: true,
                      ...(Array.isArray(parsed.queries)
                        ? { searchQueries: parsed.queries }
                        : {}),
                    });
                  } else if (parsed.status === 'unavailable') {
                    updateAssistant({
                      isSearching: false,
                      searchUnavailable: true,
                      ...(parsed.reason ? { searchErrorReason: parsed.reason } : {}),
                    });
                  }
                } else if (parsed.type === 'sources' && Array.isArray(parsed.sources)) {
                  updateAssistant({
                    sources: parsed.sources,
                    usedWebSearch: parsed.sources.length > 0 || undefined,
                  });
                } else if (parsed.type === 'done') {
                  const notes: string[] = [];
                  if (parsed.usageMeta?.compactedContext) {
                    notes.push(t.contextCompactedNote);
                  }
                  if (
                    parsed.usageMeta?.budgetState === 'warning' ||
                    parsed.usageMeta?.budgetState === 'exhausted'
                  ) {
                    const topWarning = parsed.usageMeta.warnings?.find(
                      (w) =>
                        w.code === 'daily_requests_near_limit' ||
                        w.code === 'daily_requests_reached' ||
                        w.code === 'daily_tokens_near_limit' ||
                        w.code === 'daily_tokens_reached'
                    );
                    if (topWarning?.message) notes.push(topWarning.message);
                  }
                  updateAssistant({
                    isSearching: false,
                    ...(parsed.provider ? { provider: parsed.provider } : {}),
                    ...(notes.length > 0 ? { usageWarning: notes.join(' ') } : {}),
                    ...(parsed.searchMeta
                      ? {
                          usedWebSearch: Boolean(parsed.searchMeta.usedWebSearch),
                          searchUnavailable: Boolean(parsed.searchMeta.searchUnavailable),
                          searchErrorReason: parsed.searchMeta.reason || undefined,
                          searchQueries:
                            Array.isArray(parsed.searchMeta.queries) &&
                            parsed.searchMeta.queries.length > 0
                              ? parsed.searchMeta.queries
                              : undefined,
                        }
                      : {}),
                  });
                } else if (parsed.type === 'error' && parsed.message) {
                  streamError = parsed.message;
                  streamNoCloudProvider = Boolean(parsed.noCloudProvider);
                  streamFailures = Array.isArray(parsed.failures) ? parsed.failures : undefined;
                  streamQuotaBlocked = parsed.usageMeta?.budgetState === 'exhausted';
                }
              } catch {
                // Skip malformed SSE chunk
              }
            }
          }
        }

        if (streamError) {
          updateAssistant({
            text: accumulated,
            error: streamError,
            noCloudProvider: streamNoCloudProvider || undefined,
            providerFailures: streamFailures,
            quotaBlocked: streamQuotaBlocked || undefined,
            isSearching: false,
          });
        } else {
          updateAssistant({ isSearching: false });
          if (settings.autoReadReplies && accumulated.trim()) {
            ttsPlay(assistantMessageId, accumulated);
          }
          if (shouldAutoTitle && accumulated.trim()) {
            const firstUserText = historyMessages[0]?.text ?? '';
            if (firstUserText.trim()) {
              void generateSmartTitle(conversationId, firstUserText, accumulated);
            }
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          // User stopped generation; keep whatever streamed so far
          if (!accumulated.trim()) {
            setConversations((prev) =>
              prev.map((conv) =>
                conv.id === conversationId
                  ? {
                      ...conv,
                      messages: conv.messages.filter(
                        (m) => m.id !== assistantMessageId
                      ),
                    }
                  : conv
              )
            );
          } else {
            updateAssistant({ isSearching: false });
          }
        } else {
          const onlineNow =
            typeof navigator !== 'undefined' ? navigator.onLine : true;
          const offlineErr = isNetworkOfflineError(err, onlineNow);
          const hasAnyImage = historyMessages.some((m) => Boolean(m.image));
          const readyFallbackBackend = resolveReadyLocalBackend();

          // Auto-fallback to READY Local AI on network/offline failure before any text streamed
          if (
            offlineErr &&
            !accumulated.trim() &&
            !hasAnyImage &&
            readyFallbackBackend
          ) {
            handedOffToLocal = true;
            if (abortControllerRef.current === controller) {
              abortControllerRef.current = null;
            }
            setIsOffline(onlineNow === false || isOffline);
            void streamLocalAssistantReply(
              conversationId,
              historyMessages,
              assistantMessageId,
              'gemini',
              readyFallbackBackend
            );
            return;
          }

          const rawDetail = extractRuntimeErrorMessage(
            err,
            'Unable to reach TAJ AI cloud server (/api/chat).'
          );
          const message = offlineErr
            ? `${t.localAiCloudUnreachableLabel}: ${rawDetail}`
            : rawDetail;
          updateAssistant({
            text: accumulated,
            error: message,
            isSearching: false,
            ...(offlineErr ? { noCloudProvider: true } : {}),
            provider: {
              id: 'gemini',
              label: 'Google Gemini',
              model: 'Cloud (/api/chat)',
            },
          });
        }
      } finally {
        if (!handedOffToLocal) {
          if (abortControllerRef.current === controller) {
            abortControllerRef.current = null;
          }
          setStreamingState((curr) =>
            curr && curr.messageId === assistantMessageId ? null : curr
          );
        }
      }
    },
    [
      generateSmartTitle,
      isOffline,
      resolveReadyLocalBackend,
      settings.autoReadReplies,
      settings.customInstructions,
      settings.dailyRequestLimit,
      settings.dailyTokenLimit,
      settings.maxOutputTokens,
      settings.replyLanguage,
      settings.responseStyle,
      settings.thinkingLevel,
      settings.webSearchEnabled,
      streamLocalAssistantReply,
      t.contextCompactedNote,
      t.localAiCloudUnreachableLabel,
      ttsPlay,
    ]
  );

  // Send a brand new message (text and/or image). Accepts optional live text
  // directly from Composer DOM textarea so Android Bengali IME commits never drop.
  const sendMessage = useCallback(
    (overrideText?: string, options?: { ignoreAttachment?: boolean }) => {
      if (streamingState) return;
      const hasOverride = typeof overrideText === 'string';
      const text = (hasOverride ? overrideText : composerValue).trim();
      const imageToSend = options?.ignoreAttachment ? null : attachedImage;

      if (!text && !imageToSend) return;

      const now = Date.now();
      const userMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        text,
        image: imageToSend,
        createdAt: now,
      };
      const assistantMsg: ChatMessage = {
        id: createId(),
        role: 'assistant',
        text: '',
        createdAt: now + 1,
      };

      setComposerValue('');
      setAttachedImage(null);
      setUploadError(null);
      setActiveView('chat');

      const hasImages = Boolean(imageToSend);
      const offlineNow =
        typeof navigator !== 'undefined' ? navigator.onLine === false : isOffline;
      if (offlineNow !== isOffline) {
        setIsOffline(offlineNow);
      }
      const route = decideChatRoute({
        localAiMode: settings.localAiMode,
        preferredBackend: settings.localAiBackend,
        cpuReady: localAiCpu.isReady,
        webGpuReady: localAiWebGpu.isReady,
        isOffline: offlineNow || isOffline,
        hasImages,
      });

      if (!activeConversation) {
        const newConvId = createId();
        const newConv: Conversation = {
          id: newConvId,
          title: buildFallbackTitle(text, Boolean(imageToSend), t.defaultChatTitle),
          messages: [userMsg, assistantMsg],
          createdAt: now,
          updatedAt: now,
          titleGenerated: false,
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveConversationId(newConvId);
        if (route.useLocal && route.backend) {
          void streamLocalAssistantReply(
            newConvId,
            [userMsg],
            assistantMsg.id,
            undefined,
            route.backend
          );
        } else {
          void streamAssistantReply(newConvId, [userMsg], assistantMsg.id, true);
        }
      } else {
        const history = [...activeConversation.messages.filter((m) => !m.error), userMsg];
        const convId = activeConversation.id;
        setConversations((prev) =>
          prev
            .map((conv) =>
              conv.id === convId
                ? {
                    ...conv,
                    updatedAt: now,
                    messages: [...conv.messages, userMsg, assistantMsg],
                  }
                : conv
            )
            .sort((a, b) => b.updatedAt - a.updatedAt)
        );
        if (route.useLocal && route.backend) {
          void streamLocalAssistantReply(
            convId,
            history,
            assistantMsg.id,
            undefined,
            route.backend
          );
        } else {
          void streamAssistantReply(convId, history, assistantMsg.id, false);
        }
      }
    },
    [
      activeConversation,
      attachedImage,
      composerValue,
      isOffline,
      localAiCpu.isReady,
      localAiWebGpu.isReady,
      settings.localAiBackend,
      settings.localAiMode,
      streamAssistantReply,
      streamLocalAssistantReply,
      streamingState,
      t.defaultChatTitle,
    ]
  );

  // Edit user message and re-stream reply from that point
  const handleEditUserMessage = useCallback(
    (messageId: string, newText: string) => {
      if (!activeConversation || streamingState) return;
      const idx = activeConversation.messages.findIndex(
        (m) => m.id === messageId
      );
      if (idx === -1) return;

      const updatedUser: ChatMessage = {
        ...activeConversation.messages[idx],
        text: newText,
        createdAt: Date.now(),
      };
      const assistantMsg: ChatMessage = {
        id: createId(),
        role: 'assistant',
        text: '',
        createdAt: Date.now() + 1,
      };
      const priorClean = activeConversation.messages
        .slice(0, idx)
        .filter((m) => !m.error);
      const history = [...priorClean, updatedUser];
      const convId = activeConversation.id;

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === convId
            ? {
                ...conv,
                updatedAt: Date.now(),
                messages: [...priorClean, updatedUser, assistantMsg],
              }
            : conv
        )
      );
      const offlineNow =
        typeof navigator !== 'undefined' ? navigator.onLine === false : isOffline;
      const route = decideChatRoute({
        localAiMode: settings.localAiMode,
        preferredBackend: settings.localAiBackend,
        cpuReady: localAiCpu.isReady,
        webGpuReady: localAiWebGpu.isReady,
        isOffline: offlineNow || isOffline,
        hasImages: Boolean(updatedUser.image),
      });
      if (route.useLocal && route.backend) {
        void streamLocalAssistantReply(
          convId,
          history,
          assistantMsg.id,
          undefined,
          route.backend
        );
      } else {
        void streamAssistantReply(convId, history, assistantMsg.id, idx === 0);
      }
    },
    [
      activeConversation,
      isOffline,
      localAiCpu.isReady,
      localAiWebGpu.isReady,
      settings.localAiBackend,
      settings.localAiMode,
      streamAssistantReply,
      streamLocalAssistantReply,
      streamingState,
    ]
  );

  // Regenerate an assistant response
  const handleRegenerate = useCallback(
    (assistantMessageId: string) => {
      if (!activeConversation || streamingState) return;
      const idx = activeConversation.messages.findIndex(
        (m) => m.id === assistantMessageId
      );
      if (idx <= 0) return;

      const prior = activeConversation.messages.slice(0, idx);
      const lastUserIdx = [...prior]
        .reverse()
        .findIndex((m) => m.role === 'user');
      if (lastUserIdx === -1) return;

      const history = prior.filter((m) => !m.error);
      if (history.length === 0 || history[history.length - 1].role !== 'user') {
        return;
      }

      const freshAssistant: ChatMessage = {
        id: createId(),
        role: 'assistant',
        text: '',
        createdAt: Date.now(),
      };
      const convId = activeConversation.id;

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === convId
            ? {
                ...conv,
                updatedAt: Date.now(),
                messages: [...prior, freshAssistant],
              }
            : conv
        )
      );
      const hasImage = Boolean(history[history.length - 1]?.image);
      const offlineNow =
        typeof navigator !== 'undefined' ? navigator.onLine === false : isOffline;
      const route = decideChatRoute({
        localAiMode: settings.localAiMode,
        preferredBackend: settings.localAiBackend,
        cpuReady: localAiCpu.isReady,
        webGpuReady: localAiWebGpu.isReady,
        isOffline: offlineNow || isOffline,
        hasImages: hasImage,
      });
      if (route.useLocal && route.backend) {
        void streamLocalAssistantReply(
          convId,
          history,
          freshAssistant.id,
          undefined,
          route.backend
        );
      } else {
        void streamAssistantReply(
          convId,
          history,
          freshAssistant.id,
          !activeConversation.titleGenerated && history.length === 1,
          true
        );
      }
    },
    [
      activeConversation,
      isOffline,
      localAiCpu.isReady,
      localAiWebGpu.isReady,
      settings.localAiBackend,
      settings.localAiMode,
      streamAssistantReply,
      streamLocalAssistantReply,
      streamingState,
    ]
  );

  const openLocalAiSettings = useCallback(() => {
    setActiveView('settings');
    window.setTimeout(() => {
      document
        .getElementById('taj-local-ai-settings')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  // Switch a failed/quota-blocked reply to Local AI immediately (or open Settings > Local AI)
  const handleUseLocalAi = useCallback(
    (assistantMessageId: string) => {
      if (!activeConversation || streamingState) return;
      const readyBackend = resolveReadyLocalBackend();
      if (!readyBackend) {
        openLocalAiSettings();
        return;
      }

      const idx = activeConversation.messages.findIndex(
        (m) => m.id === assistantMessageId
      );
      if (idx <= 0) return;
      const prior = activeConversation.messages.slice(0, idx);
      const history = prior.filter((m) => !m.error);
      if (history.length === 0 || history[history.length - 1].role !== 'user') {
        return;
      }

      const convId = activeConversation.id;
      void streamLocalAssistantReply(
        convId,
        history,
        assistantMessageId,
        'gemini',
        readyBackend
      );
    },
    [
      activeConversation,
      openLocalAiSettings,
      resolveReadyLocalBackend,
      streamLocalAssistantReply,
      streamingState,
    ]
  );

  // Switch from a failed WebGPU reply to Local AI (CPU) immediately (or open Settings > Local AI)
  const handleSwitchToCpu = useCallback(
    (assistantMessageId: string) => {
      if (!activeConversation || streamingState) return;
      setSettings((prev) => ({
        ...prev,
        localAiBackend: 'cpu',
        localAiMode: 'prefer_local',
      }));
      if (!localAiCpu.isReady) {
        openLocalAiSettings();
        return;
      }

      const idx = activeConversation.messages.findIndex(
        (m) => m.id === assistantMessageId
      );
      if (idx <= 0) return;
      const prior = activeConversation.messages.slice(0, idx);
      const history = prior.filter((m) => !m.error);
      if (history.length === 0 || history[history.length - 1].role !== 'user') {
        return;
      }

      const convId = activeConversation.id;
      void streamLocalAssistantReply(
        convId,
        history,
        assistantMessageId,
        undefined,
        'cpu'
      );
    },
    [
      activeConversation,
      localAiCpu.isReady,
      openLocalAiSettings,
      streamLocalAssistantReply,
      streamingState,
    ]
  );

  const handleSelectImageFile = useCallback(
    async (file: File) => {
      setUploadError(null);
      if (!isSupportedImageFile(file)) {
        setUploadError(t.imageTooInvalid);
        return;
      }
      try {
        const processed = await processImageFile(file);
        setAttachedImage(processed);
      } catch {
        setUploadError(t.imageLoadFailed);
      }
    },
    [t.imageLoadFailed, t.imageTooInvalid]
  );

  const handleNewChat = useCallback(() => {
    stopStreaming();
    ttsStop();
    setActiveConversationId(null);
    setActiveView('chat');
    setComposerValue('');
    setAttachedImage(null);
    setUploadError(null);
  }, [stopStreaming, ttsStop]);

  const handleRenameConversation = useCallback((id: string, title: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, title, titleGenerated: true } : c
      )
    );
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    if (streamingState?.conversationId === deleteTarget.id) {
      stopStreaming();
    }
    if (
      ttsActiveMessageId &&
      deleteTarget.messages.some((m) => m.id === ttsActiveMessageId)
    ) {
      ttsStop();
    }
    setConversations((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    if (activeConversationId === deleteTarget.id) {
      setActiveConversationId(null);
    }
    setDeleteTarget(null);
  }, [activeConversationId, deleteTarget, stopStreaming, streamingState, ttsActiveMessageId, ttsStop]);

  const handleConfirmClearAll = useCallback(() => {
    stopStreaming();
    ttsStop();
    setConversations([]);
    setActiveConversationId(null);
    setConfirmClearAllOpen(false);
  }, [stopStreaming, ttsStop]);

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsDraggingImage(true);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDraggingImage(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDraggingImage(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      setActiveView('chat');
      void handleSelectImageFile(file);
    }
  };

  const lastAssistantId = useMemo(() => {
    if (!activeConversation) return null;
    for (let i = activeConversation.messages.length - 1; i >= 0; i--) {
      if (activeConversation.messages[i].role === 'assistant') {
        return activeConversation.messages[i].id;
      }
    }
    return null;
  }, [activeConversation]);

  const headerTitle =
    activeView === 'settings'
      ? t.settingsTitle
      : activeView === 'it'
        ? t.itSection
        : activeConversation
          ? activeConversation.title
          : t.appName;

  return (
    <div
      className="relative flex h-[100dvh] w-full overflow-hidden"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag-and-drop image overlay */}
      {isDraggingImage && (
        <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm">
          <div
            className="flex flex-col items-center gap-3 rounded-3xl border border-dashed px-8 py-10 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--accent)',
              color: 'var(--text-primary)',
            }}
          >
            <ImagePlus className="h-8 w-8" style={{ color: 'var(--accent)' }} />
            <p className="text-sm font-medium">{t.dropImageHere}</p>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar
        isOpenMobile={sidebarMobileOpen}
        isOpenDesktop={sidebarDesktopOpen}
        conversations={conversations}
        activeConversationId={activeConversationId}
        activeView={activeView}
        language={settings.uiLanguage}
        t={t}
        onCloseMobile={() => setSidebarMobileOpen(false)}
        onNewChat={handleNewChat}
        onSelectConversation={(id) => {
          setActiveConversationId(id);
          setActiveView('chat');
        }}
        onRenameConversation={handleRenameConversation}
        onRequestDeleteConversation={(conv) => setDeleteTarget(conv)}
        onOpenItSection={() => setActiveView('it')}
        onOpenSettings={() => setActiveView('settings')}
        onOpenLocalAi={openLocalAiSettings}
        onChangeLanguage={(uiLanguage) =>
          setSettings((prev) => ({ ...prev, uiLanguage }))
        }
      />

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact sticky top bar (h-14 = 56px, well under mobile 15% cap) */}
        <header
          className="pt-safe shrink-0 border-b"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex h-14 items-center justify-between gap-3 px-2 sm:px-3">
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => setSidebarMobileOpen(true)}
                className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] lg:hidden focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ color: 'var(--text-primary)' }}
                aria-label={t.openMenu}
              >
                <Menu className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setSidebarDesktopOpen((prev) => !prev)}
                className="hidden h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] lg:flex focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ color: 'var(--text-secondary)' }}
                aria-label={t.toggleSidebar}
                title={t.toggleSidebar}
              >
                <PanelLeft className="h-5 w-5" />
              </button>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-1">
              {!activeConversation && activeView === 'chat' && (
                <TajLogo size={18} className="shrink-0 text-[var(--accent)]" />
              )}
              <span
                className="truncate text-[15px] font-semibold tracking-tight whitespace-nowrap"
                style={{ color: 'var(--text-primary)' }}
              >
                {headerTitle}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() =>
                  setActiveView((prev) => (prev === 'it' ? 'chat' : 'it'))
                }
                className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] lg:h-10 lg:w-10 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  color:
                    activeView === 'it'
                      ? 'var(--accent)'
                      : 'var(--text-primary)',
                  backgroundColor:
                    activeView === 'it'
                      ? 'var(--bg-surface-hover)'
                      : 'transparent',
                }}
                aria-label={t.itSection}
                title={t.itSection}
                aria-pressed={activeView === 'it'}
              >
                <Terminal className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveView((prev) => (prev === 'settings' ? 'chat' : 'settings'))
                }
                className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] lg:h-10 lg:w-10 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  color:
                    activeView === 'settings'
                      ? 'var(--accent)'
                      : 'var(--text-primary)',
                  backgroundColor:
                    activeView === 'settings'
                      ? 'var(--bg-surface-hover)'
                      : 'transparent',
                }}
                aria-label={t.settings}
                title={t.settings}
                aria-pressed={activeView === 'settings'}
              >
                <Settings className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={handleNewChat}
                className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] lg:h-10 lg:w-10 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{ color: 'var(--text-primary)' }}
                aria-label={t.newChat}
                title={t.newChat}
              >
                <SquarePen className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Active View */}
        {activeView === 'settings' ? (
          <SettingsView
            settings={settings}
            conversationCount={conversations.length}
            localAi={localAi}
            t={t}
            onUpdateSettings={(patch) =>
              setSettings((prev) => ({ ...prev, ...patch }))
            }
            onExportHistory={() => exportConversationsJson(conversations)}
            onRequestClearAll={() => setConfirmClearAllOpen(true)}
            onBack={() => setActiveView('chat')}
          />
        ) : activeView === 'it' ? (
          <ItSectionView
            language={settings.uiLanguage}
            t={t}
            onBack={() => setActiveView('chat')}
            onAskAi={(prompt) => {
              setActiveView('chat');
              void sendMessage(prompt, { ignoreAttachment: true });
            }}
          />
        ) : (
          <>
            {/* Scrollable chat thread or welcome screen */}
            <main
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="taj-scroll flex min-h-0 flex-1 flex-col overflow-y-auto"
            >
              {!activeConversation || activeConversation.messages.length === 0 ? (
                <WelcomeScreen
                  t={t}
                  onSelectSuggestion={(prompt) =>
                    sendMessage(prompt, { ignoreAttachment: true })
                  }
                />
              ) : (
                <div className="mx-auto flex w-full max-w-[780px] flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
                  {activeConversation.messages.map((msg) => (
                    <ChatMessageItem
                      key={msg.id}
                      message={msg}
                      isStreaming={
                        streamingState?.conversationId === activeConversation.id &&
                        streamingState?.messageId === msg.id
                      }
                      isLastAssistant={msg.id === lastAssistantId}
                      disableActions={Boolean(streamingState)}
                      uiLanguage={settings.uiLanguage}
                      localAiReady={anyLocalReady}
                      ttsStatus={
                        tts.activeMessageId === msg.id ? tts.status : 'idle'
                      }
                      ttsError={
                        tts.activeMessageId === msg.id ? tts.error : null
                      }
                      ttsWarning={
                        tts.activeMessageId === msg.id ? tts.voiceWarning : null
                      }
                      t={t}
                      onEditUserMessage={handleEditUserMessage}
                      onRegenerate={handleRegenerate}
                      onUseLocalAi={handleUseLocalAi}
                      onSwitchToCpu={handleSwitchToCpu}
                      onOpenImage={(img) => setLightboxImage(img)}
                      onPlayVoice={(id, text) => tts.play(id, text)}
                      onPauseVoice={tts.pause}
                      onResumeVoice={tts.resume}
                      onStopVoice={tts.stop}
                    />
                  ))}
                  <div className="h-2 shrink-0" />
                </div>
              )}
            </main>

            {/* Compact Local AI offline / on-device mode indicator */}
            {(localRouteStatus.useLocal || isOffline) && (
              <div
                className="shrink-0 px-3 pt-1.5 sm:px-4"
                style={{ backgroundColor: 'var(--bg-canvas)' }}
              >
                <div className="mx-auto flex w-full max-w-[780px] items-center justify-between gap-2 px-1">
                  <button
                    type="button"
                    onClick={openLocalAiSettings}
                    className="inline-flex min-w-0 items-center gap-1.5 text-left text-[11.5px] font-medium transition-opacity cursor-pointer hover:opacity-80"
                    style={{
                      color: localRouteStatus.useLocal
                        ? 'var(--accent)'
                        : 'var(--text-muted)',
                    }}
                  >
                    {localRouteStatus.useLocal ? (
                      <>
                        {isOffline ? (
                          <WifiOff className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <Cpu className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="truncate">
                          {localRouteStatus.backend === 'cpu'
                            ? t.localAiBackendCpu
                            : t.localAiBackendWebGpu}
                          {' · '}
                          {isOffline
                            ? t.localAiOfflineActiveHint
                            : t.localAiOfflineModeLabel}
                        </span>
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{t.localAiOfflineNoModelHint}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Bottom thumb-zone Composer */}
            <Composer
              value={composerValue}
              attachedImage={attachedImage}
              isStreaming={Boolean(streamingState)}
              uploadError={uploadError}
              uiLanguage={settings.uiLanguage}
              speechLangPreference={settings.speechLang}
              t={t}
              onChangeValue={setComposerValue}
              onSelectImageFile={(file) => void handleSelectImageFile(file)}
              onRemoveImage={() => setAttachedImage(null)}
              onClearUploadError={() => setUploadError(null)}
              onBeforeVoiceStart={tts.stop}
              onSend={(liveText) => sendMessage(liveText)}
              onStop={stopStreaming}
            />
          </>
        )}
      </div>

      {/* Confirm delete single conversation */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={t.confirmDeleteTitle}
        message={t.confirmDeleteMessage}
        confirmLabel={t.delete}
        cancelLabel={t.cancel}
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Confirm clear all conversations */}
      <ConfirmModal
        open={confirmClearAllOpen}
        title={t.confirmClearAllTitle}
        message={t.confirmClearAllMessage}
        confirmLabel={t.clearAllHistory}
        cancelLabel={t.cancel}
        destructive
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearAllOpen(false)}
      />

      {/* Fullscreen image viewer */}
      <ImageLightbox
        image={lightboxImage}
        closeLabel={t.close}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
