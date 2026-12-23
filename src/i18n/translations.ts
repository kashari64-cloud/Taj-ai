import type { Language } from '../types/chat';

export interface TranslationStrings {
  appName: string;
  newChat: string;
  searchChats: string;
  noChatsYet: string;
  noSearchResults: string;
  today: string;
  yesterday: string;
  previous7Days: string;
  older: string;
  settings: string;
  backToChat: string;
  rename: string;
  delete: string;
  save: string;
  cancel: string;
  confirmDeleteTitle: string;
  confirmDeleteMessage: string;
  confirmClearAllTitle: string;
  confirmClearAllMessage: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  suggestions: Array<{
    title: string;
    prompt: string;
  }>;
  composerPlaceholder: string;
  attachImage: string;
  voiceComingSoonLabel: string;
  voiceComingSoonTitle: string;
  voiceComingSoonBody: string;
  sendMessage: string;
  stopGenerating: string;
  thinking: string;
  copy: string;
  copied: string;
  edit: string;
  regenerate: string;
  saveAndResend: string;
  close: string;
  openMenu: string;
  toggleSidebar: string;
  dropImageHere: string;
  imageTooInvalid: string;
  imageLoadFailed: string;
  dismiss: string;
  removeImage: string;
  aiDisclaimer: string;
  retry: string;
  defaultChatTitle: string;
  // Settings page
  settingsTitle: string;
  settingsSubtitle: string;
  appearanceSection: string;
  themeLabel: string;
  themeDark: string;
  themeLight: string;
  fontSizeLabel: string;
  fontSizeSmall: string;
  fontSizeMedium: string;
  fontSizeLarge: string;
  languageSection: string;
  uiLanguageLabel: string;
  replyLanguageLabel: string;
  replyAuto: string;
  replyEnglish: string;
  replyBengali: string;
  behaviorSection: string;
  responseStyleLabel: string;
  styleConcise: string;
  styleBalanced: string;
  styleDetailed: string;
  thinkingDepthLabel: string;
  thinkingFast: string;
  thinkingBalanced: string;
  thinkingDeep: string;
  customInstructionsLabel: string;
  customInstructionsPlaceholder: string;
  customInstructionsHint: string;
  dataSection: string;
  localStorageNote: string;
  conversationsCount: (count: number) => string;
  exportHistory: string;
  clearAllHistory: string;
  exportedNotice: string;
  clearedNotice: string;
  aboutSection: string;
  aboutDescription: string;
  savedAutoNotice: string;
  // Web search grounding
  searchingWeb: string;
  searchedWeb: string;
  sourcesLabel: string;
  showAllSources: (count: number) => string;
  showFewerSources: string;
  noSourcesFound: string;
  searchUnavailableNotice: string;
  searchQueriesLabel: string;
  webSearchLabel: string;
  webSearchHint: string;
  webSearchOn: string;
  webSearchOff: string;
  // Voice assistant
  startVoiceInput: string;
  stopVoiceInput: string;
  listeningLabel: string;
  listeningPlaceholder: string;
  micUnsupported: string;
  micPermissionDenied: string;
  micNoDevice: string;
  micNoSpeech: string;
  micNetworkError: string;
  micStartFailed: string;
  listenButton: string;
  pauseButton: string;
  resumeButton: string;
  stopButton: string;
  speakingLabel: string;
  pausedLabel: string;
  ttsUnsupported: string;
  ttsNoBengaliVoice: string;
  ttsError: string;
  voiceSection: string;
  speechLangLabel: string;
  speechLangAuto: string;
  speechLangEn: string;
  speechLangBn: string;
  speechRateLabel: string;
  speedSlow: string;
  speedNormal: string;
  speedFast: string;
  autoReadLabel: string;
  autoReadHint: string;
  autoReadOn: string;
  autoReadOff: string;
  recognitionLabel: string;
  synthesisLabel: string;
  supportedLabel: string;
  unsupportedLabel: string;
  // Phase 1: Free AI Router
  switchedFromLabel: (name: string) => string;
  noCloudProviderTitle: string;
  localAiOfferButton: string;
  localAiOfferNotice: string;
  providersSection: string;
  providersSubtitle: string;
  zeroBillingActive: string;
  zeroBillingNote: string;
  providerPrimaryRole: string;
  providerSecondaryRole: string;
  providerLocalRole: string;
  statusReady: string;
  statusUnconfigured: string;
  statusCooldown: string;
  statusPlanned: string;
  refreshStatus: string;
  providersLoadError: string;
  providerNoModel: string;
  // Phase 2: Cost protection
  costSection: string;
  costSubtitle: string;
  costPolicySummary: string;
  requestsTodayLabel: string;
  tokensTodayLabel: string;
  reportedLabel: string;
  estimatedLabel: string;
  quotaErrorsLabel: string;
  duplicatesBlockedLabel: string;
  retryLoopsBlockedLabel: string;
  dailyRequestLimitLabel: string;
  dailyTokenLimitLabel: string;
  maxReplyLengthLabel: string;
  limitNote: string;
  usageLoadError: string;
  quotaWarningsTitle: string;
  quotaBlockedTitle: string;
  contextCompactedNote: string;
  budgetStateOk: string;
  budgetStateWarning: string;
  budgetStateExhausted: string;
  // Phase 3: Local AI
  statusBrowserLocal: string;
  switchToLocalAi: string;
  openLocalAiSettings: string;
  localAiSection: string;
  localAiSubtitle: string;
  localAiModeLabel: string;
  localAiModeFallback: string;
  localAiModePreferLocal: string;
  localAiWebGpuLabel: string;
  localAiMemoryLabel: string;
  localAiModelLabel: string;
  localAiRecommended: string;
  localAiCached: string;
  localAiLoaded: string;
  localAiDownloadLoad: string;
  localAiLoadCached: string;
  localAiUnload: string;
  localAiDeleteCache: string;
  localAiChecking: string;
  localAiReadyStatus: string;
  localAiDownloadingStatus: string;
  localAiGeneratingStatus: string;
  localAiIdleStatus: string;
  localAiNoAutoDownloadNote: string;
  localAiTextOnlyNote: string;
  localAiLowMemoryTip: string;
  localAiImageStaysCloudNote: string;
  localAiNoWebSearchNote: string;
  localAiNeedsF32Note: string;
  localAiBackendLabel: string;
  localAiBackendWebGpu: string;
  localAiBackendCpu: string;
  localAiCpuRuntimeLabel: string;
  localAiCpuSubtitle: string;
  localAiCpuRecommendedNote: string;
  localAiSwitchToCpu: string;
  localAiNoWebSearchCpuNote: string;
  localAiCpuMemoryTip: string;
  localAiInitializingStatus: string;
  localAiErrorStatus: string;
  localAiRetryLoad: string;
  localAiTryQ4Button: string;
  localAiMemoryFallbackHint: string;
  localAiOfflineModeLabel: string;
  localAiOfflineActiveHint: string;
  localAiOfflineNoModelHint: string;
  localAiCloudUnreachableLabel: string;
  // IT Section (Step 1)
  itSection: string;
  itSectionSubtitle: string;
  itLocalOnlyNote: string;
  itAskAiButton: string;
  itBackToChat: string;
  itClear: string;
  itTabNetworking: string;
  itTabCybersecurity: string;
  itTabProgramming: string;
  itTabNews: string;
  itTabTroubleshooting: string;
  itTabLearning: string;
  itTabNetworkingDesc: string;
  itTabCybersecurityDesc: string;
  itTabProgrammingDesc: string;
  itTabNewsDesc: string;
  itTabTroubleshootingDesc: string;
  itTabLearningDesc: string;
  itStep2Badge: string;
  itStep3Badge: string;
  itStep2TroubleshootingTitle: string;
  itStep2TroubleshootingBody: string;
  itStep2LearningTitle: string;
  itStep2LearningBody: string;
  itStep3NewsTitle: string;
  itStep3NewsBody: string;
  itQuickPromptsLabel: string;
  // Networking tools
  itSubnetTitle: string;
  itSubnetSubtitle: string;
  itSubnetPlaceholder: string;
  itSubnetPrefixLabel: string;
  itSubnetMask: string;
  itWildcardMask: string;
  itNetworkAddress: string;
  itBroadcastAddress: string;
  itHostRange: string;
  itUsableHosts: string;
  itTotalAddresses: string;
  itIpClassScope: string;
  itBinaryIp: string;
  itScopePrivate: string;
  itScopeLoopback: string;
  itScopeLinkLocal: string;
  itScopeCgnat: string;
  itScopeMulticast: string;
  itScopePublic: string;
  itCommandGenTitle: string;
  itCommandGenSubtitle: string;
  itCommandTargetLabel: string;
  itCommandTargetPlaceholder: string;
  itCommandOsLinuxMac: string;
  itCommandOsWindows: string;
  itReferenceTitle: string;
  itReferenceSubtitle: string;
  itReferenceSearchPlaceholder: string;
  itPortsTab: string;
  itHttpTab: string;
  itNoMatches: string;
  // Cybersecurity tools
  itPasswordTitle: string;
  itPasswordSubtitle: string;
  itPasswordPlaceholder: string;
  itPasswordShow: string;
  itPasswordHide: string;
  itPasswordPrivacyNote: string;
  itPasswordEntropy: string;
  itPasswordLength: string;
  itPasswordPool: string;
  itStrengthVeryWeak: string;
  itStrengthWeak: string;
  itStrengthFair: string;
  itStrengthStrong: string;
  itStrengthVeryStrong: string;
  itCheckLower: string;
  itCheckUpper: string;
  itCheckDigit: string;
  itCheckSymbol: string;
  itIssueShort: string;
  itIssueMissingVariety: string;
  itIssueCommonPattern: string;
  itIssueRepeatedChars: string;
  itIssueSequential: string;
  itHashTitle: string;
  itHashSubtitle: string;
  itHashInputPlaceholder: string;
  itHashGenerate: string;
  itUrlTitle: string;
  itUrlSubtitle: string;
  itUrlPlaceholder: string;
  itUrlNoFetchNote: string;
  itUrlRiskLow: string;
  itUrlRiskMedium: string;
  itUrlRiskHigh: string;
  itUrlCleanNotice: string;
  itUrlProtocol: string;
  itUrlHost: string;
  itUrlPath: string;
  itUrlFindingInsecureHttp: string;
  itUrlFindingIpLiteral: string;
  itUrlFindingPunycode: string;
  itUrlFindingUserinfoAt: string;
  itUrlFindingManySubdomains: string;
  itUrlFindingSuspiciousTld: string;
  itUrlFindingUnusualPort: string;
  itUrlFindingShortener: string;
  itUrlFindingLongQuery: string;
  itUrlFindingMixedScript: string;
  itUrlFindingBrandSubdomain: string;
  // Programming tools
  itProgJsonTab: string;
  itProgBase64Tab: string;
  itProgUrlTab: string;
  itProgJwtTab: string;
  itProgRegexTab: string;
  itProgInputLabel: string;
  itProgOutputLabel: string;
  itProgJsonFormat2: string;
  itProgJsonFormat4: string;
  itProgJsonMinify: string;
  itProgJsonPlaceholder: string;
  itProgBytesLabel: (bytes: number) => string;
  itProgEncode: string;
  itProgDecode: string;
  itProgBase64Placeholder: string;
  itProgUrlPlaceholder: string;
  itProgJwtPlaceholder: string;
  itProgJwtWarning: string;
  itProgJwtHeader: string;
  itProgJwtPayload: string;
  itProgJwtSignature: string;
  itProgJwtAlg: string;
  itProgJwtIssued: string;
  itProgJwtExpires: string;
  itProgJwtExpired: string;
  itProgJwtActive: string;
  itProgRegexPattern: string;
  itProgRegexFlags: string;
  itProgRegexSample: string;
  itProgRegexMatches: (count: number) => string;
  itProgRegexTruncated: string;
  itProgRegexNoMatches: string;
  // IT Section Phase 2: Troubleshooting Center
  itTsTitle: string;
  itTsSubtitle: string;
  itTsAndroidTab: string;
  itTsComputerTab: string;
  itTsCommandsTab: string;
  itTsSearchPlaceholder: string;
  itTsCausesLabel: string;
  itTsStepsLabel: string;
  itTsSafetyLabel: string;
  itTsVerifyLabel: string;
  itTsFixedYes: string;
  itTsFixedNo: string;
  itTsFixedMessage: string;
  itTsNeedsHelpMessage: string;
  itTsResetChecks: string;
  itTsStepsProgress: (done: number, total: number) => string;
  itTsCommandWarningTitle: string;
  itTsCommandWarningBody: string;
  itTsNoAutoRunNote: string;
  itTsBackToList: string;
  // IT Section Phase 2: AI Learning Center
  itLearnTitle: string;
  itLearnSubtitle: string;
  itLearnOverallProgress: string;
  itLearnCoursesCompleted: (done: number, total: number) => string;
  itLearnChaptersCompleted: (done: number, total: number) => string;
  itLearnQuizScoreSummary: (correct: number, total: number) => string;
  itLearnNoQuizzesYet: string;
  itLearnResetProgress: string;
  itLearnResetTitle: string;
  itLearnResetMessage: string;
  itLearnResetConfirm: string;
  itLearnSavedLocalNote: string;
  itLearnLevelBeginner: string;
  itLearnLevelIntermediate: string;
  itLearnLevelAdvanced: string;
  itLearnLessonsTab: string;
  itLearnQuizTab: string;
  itLearnExampleLabel: string;
  itLearnPracticeLabel: string;
  itLearnMarkComplete: string;
  itLearnCompletedBadge: string;
  itLearnSubmitQuiz: string;
  itLearnRetakeQuiz: string;
  itLearnAnswerAllHint: string;
  itLearnCorrectLabel: string;
  itLearnIncorrectLabel: string;
  itLearnExplanationLabel: string;
  itLearnQuizResultBanner: (score: number, total: number) => string;
  itLearnBackToCourses: string;
  itLearnOpenCourse: string;
  // IT Section Phase 3: Technology News
  itNewsTitle: string;
  itNewsSubtitle: string;
  itNewsAttributionNote: string;
  itNewsRefresh: string;
  itNewsRefreshing: string;
  itNewsLastUpdated: (time: string) => string;
  itNewsOfflineBadge: string;
  itNewsCachedNotice: string;
  itNewsCooldownNotice: (seconds: number) => string;
  itNewsSearchPlaceholder: string;
  itNewsLoading: string;
  itNewsEmpty: string;
  itNewsErrorTitle: string;
  itNewsRetry: string;
  itNewsPartialError: (publishers: string) => string;
  itNewsReadFull: string;
  itNewsAskExplain: string;
  itNewsCatLatest: string;
  itNewsCatAi: string;
  itNewsCatAndroid: string;
  itNewsCatComputer: string;
  itNewsCatCybersecurity: string;
  itNewsCatNetworking: string;
  itNewsCatScience: string;
  itNewsCountLabel: (count: number) => string;
}

const en: TranslationStrings = {
  appName: 'TAJ AI',
  newChat: 'New Chat',
  searchChats: 'Search chats',
  noChatsYet: 'No conversations yet. Start a new chat to begin.',
  noSearchResults: 'No matching conversations found.',
  today: 'Today',
  yesterday: 'Yesterday',
  previous7Days: 'Previous 7 days',
  older: 'Older',
  settings: 'Settings',
  backToChat: 'Back to chat',
  rename: 'Rename',
  delete: 'Delete',
  save: 'Save',
  cancel: 'Cancel',
  confirmDeleteTitle: 'Delete conversation?',
  confirmDeleteMessage: 'This chat will be permanently removed from this device.',
  confirmClearAllTitle: 'Clear all chat history?',
  confirmClearAllMessage: 'All saved conversations on this device will be permanently deleted.',
  welcomeTitle: 'Welcome to TAJ AI',
  welcomeSubtitle: 'Ask anything in English or Bengali, analyze images, write clearly, and think through ideas.',
  suggestions: [
    {
      title: 'Draft a professional message',
      prompt: 'Write a polite, concise email asking to reschedule tomorrow’s meeting to Thursday afternoon.',
    },
    {
      title: 'Translate English to Bengali',
      prompt: 'Translate this naturally into Bengali: "Consistency beats intensity when learning a new skill."',
    },
    {
      title: 'Plan a focused day',
      prompt: 'Help me organize a productive 4-hour study schedule with short breaks for learning web development.',
    },
    {
      title: 'Explain a concept simply',
      prompt: 'Explain how DNS works in simple everyday language with a quick real-world example.',
    },
  ],
  composerPlaceholder: 'Message TAJ AI…',
  attachImage: 'Upload image',
  voiceComingSoonLabel: 'Voice input (coming soon)',
  voiceComingSoonTitle: 'Voice input is coming soon',
  voiceComingSoonBody: 'TAJ AI currently supports text and image chat. Voice input will be added in a future update.',
  sendMessage: 'Send message',
  stopGenerating: 'Stop generating',
  thinking: 'Thinking',
  copy: 'Copy',
  copied: 'Copied',
  edit: 'Edit',
  regenerate: 'Regenerate',
  saveAndResend: 'Save & send',
  close: 'Close',
  openMenu: 'Open chat history',
  toggleSidebar: 'Toggle sidebar',
  dropImageHere: 'Drop an image to attach it to your message',
  imageTooInvalid: 'Please select a valid image file (JPEG, PNG, WebP, or GIF).',
  imageLoadFailed: 'Could not read that image. Please try another file.',
  dismiss: 'Dismiss',
  removeImage: 'Remove attached image',
  aiDisclaimer: 'TAJ AI can make mistakes. Please verify important details.',
  retry: 'Retry',
  defaultChatTitle: 'New conversation',
  settingsTitle: 'Settings',
  settingsSubtitle: 'Customize how TAJ AI looks, communicates, and saves your chats.',
  appearanceSection: 'Appearance',
  themeLabel: 'Theme',
  themeDark: 'Dark',
  themeLight: 'Light',
  fontSizeLabel: 'Message text size',
  fontSizeSmall: 'Small',
  fontSizeMedium: 'Medium',
  fontSizeLarge: 'Large',
  languageSection: 'Language',
  uiLanguageLabel: 'Interface language',
  replyLanguageLabel: 'AI reply language',
  replyAuto: 'Auto-detect',
  replyEnglish: 'English',
  replyBengali: 'বাংলা',
  behaviorSection: 'Assistant behavior',
  responseStyleLabel: 'Response style',
  styleConcise: 'Concise',
  styleBalanced: 'Balanced',
  styleDetailed: 'Detailed',
  thinkingDepthLabel: 'Reasoning depth',
  thinkingFast: 'Fast',
  thinkingBalanced: 'Balanced',
  thinkingDeep: 'Deep',
  customInstructionsLabel: 'Custom instructions',
  customInstructionsPlaceholder: 'Example: Explain technical topics with simple examples and keep bullet points short.',
  customInstructionsHint: 'Included with every message you send to tailor replies to your preferences.',
  dataSection: 'Data & privacy',
  localStorageNote: 'Your chat history and settings are stored locally in this browser on your device.',
  conversationsCount: (count: number) =>
    count === 1 ? '1 saved conversation' : `${count} saved conversations`,
  exportHistory: 'Export history (JSON)',
  clearAllHistory: 'Clear all chats',
  exportedNotice: 'Chat history exported.',
  clearedNotice: 'All chat history cleared.',
  aboutSection: 'About TAJ AI',
  aboutDescription:
    'TAJ AI is a personal assistant designed for fast, comfortable use on Android phones and desktop browsers. It supports English and Bengali conversations, image analysis, Markdown formatting, and customizable response preferences.',
  savedAutoNotice: 'Changes save automatically.',
  searchingWeb: 'Searching the web',
  searchedWeb: 'Searched the web',
  sourcesLabel: 'Sources',
  showAllSources: (count: number) => `Show all (${count})`,
  showFewerSources: 'Show fewer',
  noSourcesFound: 'Web search ran, but no verifiable source links were returned.',
  searchUnavailableNotice:
    'Live web search is unavailable right now. This answer could not be verified with current web sources.',
  searchQueriesLabel: 'Queries',
  webSearchLabel: 'Real-time web search',
  webSearchHint:
    'Uses Google Search to verify current events, latest news, technology updates, and recent facts.',
  webSearchOn: 'On',
  webSearchOff: 'Off',
  startVoiceInput: 'Start voice input',
  stopVoiceInput: 'Stop listening',
  listeningLabel: 'Listening',
  listeningPlaceholder: 'Speak in English or Bengali…',
  micUnsupported:
    'Voice input is not supported in this browser. Try Chrome on Android or desktop.',
  micPermissionDenied:
    'Microphone permission was denied. Allow microphone access in your browser settings and try again.',
  micNoDevice: 'No microphone was detected on this device.',
  micNoSpeech: 'No speech was detected. Tap the microphone and try speaking again.',
  micNetworkError:
    'Speech recognition could not connect. Check your internet connection and try again.',
  micStartFailed: 'Could not start voice input. Please try again.',
  listenButton: 'Listen',
  pauseButton: 'Pause',
  resumeButton: 'Resume',
  stopButton: 'Stop',
  speakingLabel: 'Speaking',
  pausedLabel: 'Paused',
  ttsUnsupported:
    'Read-aloud voice playback is not supported in this browser.',
  ttsNoBengaliVoice:
    'No Bengali voice is installed on this device, so pronunciation may vary.',
  ttsError: 'Unable to play voice audio in this browser right now.',
  voiceSection: 'Voice assistant',
  speechLangLabel: 'Speech language',
  speechLangAuto: 'Auto',
  speechLangEn: 'English',
  speechLangBn: 'বাংলা',
  speechRateLabel: 'Playback speed',
  speedSlow: '0.85×',
  speedNormal: '1×',
  speedFast: '1.2×',
  autoReadLabel: 'Auto-read replies',
  autoReadHint:
    'Automatically reads new AI replies aloud using your browser voice.',
  autoReadOn: 'On',
  autoReadOff: 'Off',
  recognitionLabel: 'Voice input',
  synthesisLabel: 'Read aloud',
  supportedLabel: 'Supported',
  unsupportedLabel: 'Not supported',
  switchedFromLabel: (name: string) => `Switched from ${name}`,
  noCloudProviderTitle: 'No free cloud provider is currently available.',
  localAiOfferButton: 'Switch to Local AI',
  localAiOfferNotice:
    'Local AI runs offline in your browser via WebGPU at zero cost. Download a lightweight model manually in Settings to enable it.',
  providersSection: 'AI providers & routing',
  providersSubtitle: 'Free-tier provider router with strict zero-billing protection.',
  zeroBillingActive: 'Zero-billing protection active',
  zeroBillingNote:
    'Paid APIs and automatic billing fallback are disabled. Secondary providers only run after a free tier is verified and added in server secrets.',
  providerPrimaryRole: 'Primary',
  providerSecondaryRole: 'Secondary (free tier)',
  providerLocalRole: 'On-device fallback',
  statusReady: 'Ready',
  statusUnconfigured: 'Not configured',
  statusCooldown: 'Cooling down',
  statusPlanned: 'Phase 3 planned',
  refreshStatus: 'Refresh',
  providersLoadError: 'Could not load provider status from the server.',
  providerNoModel: 'No model configured',
  costSection: 'Cost protection & usage',
  costSubtitle: 'Strict zero-billing limits and session usage tracking.',
  costPolicySummary:
    'Automatic billing, paid APIs, paid provider fallback, and payment requirements are permanently disabled.',
  requestsTodayLabel: 'Requests today',
  tokensTodayLabel: 'Tokens today',
  reportedLabel: 'reported',
  estimatedLabel: 'estimated',
  quotaErrorsLabel: 'Quota errors (429)',
  duplicatesBlockedLabel: 'Duplicates prevented',
  retryLoopsBlockedLabel: 'Retry loops blocked',
  dailyRequestLimitLabel: 'Daily request limit',
  dailyTokenLimitLabel: 'Daily token limit',
  maxReplyLengthLabel: 'Max reply tokens',
  limitNote: 'Limits can only tighten—never exceed—the server zero-billing ceiling.',
  usageLoadError: 'Could not load usage counters from the server.',
  quotaWarningsTitle: 'Quota warnings',
  quotaBlockedTitle: 'Paused by zero-budget protection',
  contextCompactedNote: 'Older messages were trimmed for this call to save tokens. Your saved history is untouched.',
  budgetStateOk: 'Within limits',
  budgetStateWarning: 'Quota warning',
  budgetStateExhausted: 'Limit reached',
  statusBrowserLocal: 'On-device ready',
  switchToLocalAi: 'Switch to Local AI',
  openLocalAiSettings: 'Set up Local AI',
  localAiSection: 'Local AI (On-Device)',
  localAiSubtitle: 'Free offline inference in your browser using WebGPU & WebLLM.',
  localAiModeLabel: 'Routing mode',
  localAiModeFallback: 'Gemini first (fallback)',
  localAiModePreferLocal: 'Prefer Local AI',
  localAiWebGpuLabel: 'WebGPU',
  localAiMemoryLabel: 'Device profile',
  localAiModelLabel: 'Lightweight model',
  localAiRecommended: 'Recommended',
  localAiCached: 'Cached',
  localAiLoaded: 'Loaded',
  localAiDownloadLoad: 'Download & load',
  localAiLoadCached: 'Load model',
  localAiUnload: 'Unload (free RAM)',
  localAiDeleteCache: 'Delete cached',
  localAiChecking: 'Checking WebGPU…',
  localAiReadyStatus: 'Ready offline',
  localAiDownloadingStatus: 'Downloading model…',
  localAiGeneratingStatus: 'Generating locally…',
  localAiIdleStatus: 'Not loaded',
  localAiNoAutoDownloadNote:
    'Nothing downloads automatically. First download is cached in your browser for offline reuse at zero API cost.',
  localAiTextOnlyNote: 'Local models are text-only and do not have live Google Search access.',
  localAiLowMemoryTip:
    'Android tip: Start with SmolLM2 360M (~376 MB VRAM) and unload when finished to free memory.',
  localAiImageStaysCloudNote: 'Image messages continue using Gemini so attachments are not dropped.',
  localAiNoWebSearchNote: 'Answered locally on-device (offline · no live web search).',
  localAiNeedsF32Note: 'Requires FP32 model (your GPU does not report shader-f16).',
  localAiBackendLabel: 'Inference backend',
  localAiBackendWebGpu: 'Local AI (WebGPU)',
  localAiBackendCpu: 'Local AI (CPU)',
  localAiCpuRuntimeLabel: 'CPU / WASM',
  localAiCpuSubtitle:
    'Reliable offline inference via ONNX Runtime Web WASM (no WebGPU driver needed).',
  localAiCpuRecommendedNote:
    'WebGPU lost the device or is unstable on this phone. Switch to Local AI (CPU) for reliable Bengali replies without redownloading WebGPU models.',
  localAiSwitchToCpu: 'Switch to Local AI (CPU)',
  localAiNoWebSearchCpuNote:
    'Answered locally on-device via CPU/WASM (offline · no live web search).',
  localAiCpuMemoryTip:
    'Android tip: Gemma 3 270M (q8, ~520 MB) gives the best Bengali accuracy on CPU. If q8 runs out of RAM, try q4 (~308 MB). Downloaded files stay cached.',
  localAiInitializingStatus: 'Initializing model…',
  localAiErrorStatus: 'Initialization failed',
  localAiRetryLoad: 'Retry Load',
  localAiTryQ4Button: 'Try q4 (~308 MB)',
  localAiMemoryFallbackHint:
    'Your q8 download stays cached. On low-RAM Android phones, q4 (~308 MB) uses less memory while initializing.',
  localAiOfflineModeLabel: 'Offline mode · zero network',
  localAiOfflineActiveHint: 'Offline — replies run on this device',
  localAiOfflineNoModelHint: 'You are offline. Load Local AI in Settings for offline chat.',
  localAiCloudUnreachableLabel: 'Cloud API (/api/chat) unreachable',
  itSection: 'IT Section',
  itSectionSubtitle: 'Offline-first networking, cybersecurity, and developer utilities.',
  itLocalOnlyNote: '100% client-side · zero cost · no data leaves your device',
  itAskAiButton: 'Ask TAJ AI',
  itBackToChat: 'Back to chat',
  itClear: 'Clear',
  itTabNetworking: 'Networking',
  itTabCybersecurity: 'Cybersecurity',
  itTabProgramming: 'Programming',
  itTabNews: 'Tech News',
  itTabTroubleshooting: 'Troubleshoot',
  itTabLearning: 'AI Learning',
  itTabNetworkingDesc: 'IP/CIDR subnet calculator, safe diagnostic commands, ports & HTTP codes.',
  itTabCybersecurityDesc: 'Local password entropy checker, SHA-256/512 hasher, and URL safety linter.',
  itTabProgrammingDesc: 'JSON formatter, UTF-8 Base64, URL encoder, local JWT decoder & Regex tester.',
  itTabNewsDesc: 'Curated free public RSS tech feeds with safe allowlist and caching.',
  itTabTroubleshootingDesc: 'Guided Android, Windows, Linux & Wi-Fi troubleshooting checklists.',
  itTabLearningDesc: 'Bilingual AI, networking & coding roadmap with quick quizzes.',
  itStep2Badge: 'Planned · Step 2',
  itStep3Badge: 'Planned · Step 3',
  itStep2TroubleshootingTitle: 'Interactive Troubleshooting Guides',
  itStep2TroubleshootingBody:
    'Step-by-step checklists for Android battery/storage/Wi-Fi fixes and Windows/Linux issues will be added in Step 2. Until then, tap any quick question below to ask TAJ AI directly.',
  itStep2LearningTitle: 'AI & Emerging Tech Learning Hub',
  itStep2LearningBody:
    'Structured bilingual lessons, quizzes, and offline local progress tracking for AI, prompting, networking, and coding will be added in Step 2. Start learning right now with the prompts below.',
  itStep3NewsTitle: 'Free Public RSS Technology News',
  itStep3NewsBody:
    'In Step 3, TAJ AI will fetch technology news from a curated allowlist of free public RSS feeds with safe server-side caching — zero paid news APIs or billing. Meanwhile, you can ask TAJ AI about any tech topic below.',
  itQuickPromptsLabel: 'Quick questions for TAJ AI',
  itSubnetTitle: 'IPv4 Subnet / CIDR Calculator',
  itSubnetSubtitle: 'Calculate network, broadcast, usable host range, mask, and binary representation offline.',
  itSubnetPlaceholder: 'e.g. 192.168.1.10/24',
  itSubnetPrefixLabel: 'Prefix (if omitted)',
  itSubnetMask: 'Subnet Mask',
  itWildcardMask: 'Wildcard Mask',
  itNetworkAddress: 'Network Address',
  itBroadcastAddress: 'Broadcast Address',
  itHostRange: 'Host Range',
  itUsableHosts: 'Usable Hosts',
  itTotalAddresses: 'Total Addresses',
  itIpClassScope: 'Class / Scope',
  itBinaryIp: 'Binary IPv4',
  itScopePrivate: 'Private (LAN)',
  itScopeLoopback: 'Loopback',
  itScopeLinkLocal: 'Link-local',
  itScopeCgnat: 'CGNAT',
  itScopeMulticast: 'Multicast',
  itScopePublic: 'Public',
  itCommandGenTitle: 'Safe Diagnostic Command Builder',
  itCommandGenSubtitle: 'Generate clean ping, nslookup, traceroute, and HTTP header commands to run in your terminal.',
  itCommandTargetLabel: 'Domain or IP',
  itCommandTargetPlaceholder: 'example.com or 8.8.8.8',
  itCommandOsLinuxMac: 'Linux / macOS / Termux',
  itCommandOsWindows: 'Windows CMD',
  itReferenceTitle: 'Ports & HTTP Status Reference',
  itReferenceSubtitle: 'Search common TCP/UDP ports and HTTP status codes offline.',
  itReferenceSearchPlaceholder: 'Search port, code, or service…',
  itPortsTab: 'Common Ports',
  itHttpTab: 'HTTP Codes',
  itNoMatches: 'No matching entries found.',
  itPasswordTitle: 'Password Strength & Entropy',
  itPasswordSubtitle: 'Checks length, character variety, entropy bits, and common weak patterns locally.',
  itPasswordPlaceholder: 'Type a password to test locally…',
  itPasswordShow: 'Show',
  itPasswordHide: 'Hide',
  itPasswordPrivacyNote: 'Never uploaded, logged, or saved anywhere.',
  itPasswordEntropy: 'Entropy',
  itPasswordLength: 'Length',
  itPasswordPool: 'Charset pool',
  itStrengthVeryWeak: 'Very weak',
  itStrengthWeak: 'Weak',
  itStrengthFair: 'Fair',
  itStrengthStrong: 'Strong',
  itStrengthVeryStrong: 'Very strong',
  itCheckLower: 'Lowercase (a–z)',
  itCheckUpper: 'Uppercase (A–Z)',
  itCheckDigit: 'Digits (0–9)',
  itCheckSymbol: 'Symbols (!@#…)',
  itIssueShort: 'Shorter than 10 characters — aim for 12+ characters.',
  itIssueMissingVariety: 'Use at least 3 character types (upper, lower, digits, symbols).',
  itIssueCommonPattern: 'Contains a common word or predictable pattern.',
  itIssueRepeatedChars: 'Contains 3+ repeated characters in a row.',
  itIssueSequential: 'Contains a keyboard or numeric sequence (e.g. 1234, qwer).',
  itHashTitle: 'SHA-256 / SHA-512 Hash Generator',
  itHashSubtitle: 'Compute cryptographic digests in your browser using Web Crypto API.',
  itHashInputPlaceholder: 'Enter text or file checksum note to hash…',
  itHashGenerate: 'Generate Hash',
  itUrlTitle: 'URL Safety & Phishing Analyzer',
  itUrlSubtitle: 'Inspect suspicious links purely from syntax and phishing heuristics.',
  itUrlPlaceholder: 'Paste a URL (e.g. https://example.com/login)…',
  itUrlNoFetchNote: 'TAJ AI never opens or fetches the URL you paste here.',
  itUrlRiskLow: 'Low risk',
  itUrlRiskMedium: 'Medium risk',
  itUrlRiskHigh: 'High risk',
  itUrlCleanNotice: 'No obvious structural phishing red flags detected.',
  itUrlProtocol: 'Protocol',
  itUrlHost: 'Host',
  itUrlPath: 'Path',
  itUrlFindingInsecureHttp: 'Uses unencrypted HTTP instead of HTTPS.',
  itUrlFindingIpLiteral: 'Uses a raw IP address instead of a normal domain name.',
  itUrlFindingPunycode: 'Contains Punycode (xn--) which can mimic familiar domains.',
  itUrlFindingUserinfoAt: 'Contains @ userinfo trick — text before @ is not the real host.',
  itUrlFindingManySubdomains: 'Has many subdomains, a common technique to hide the real domain.',
  itUrlFindingSuspiciousTld: 'Uses a top-level domain frequently abused for phishing.',
  itUrlFindingUnusualPort: 'Uses a non-standard port number.',
  itUrlFindingShortener: 'Shortened URL hides the true destination.',
  itUrlFindingLongQuery: 'Very long query string may hide tracking or redirects.',
  itUrlFindingMixedScript: 'Hostname contains non-ASCII characters (check carefully for lookalikes).',
  itUrlFindingBrandSubdomain: 'Known brand name appears inside a subdomain rather than the main domain.',
  itProgJsonTab: 'JSON',
  itProgBase64Tab: 'Base64',
  itProgUrlTab: 'URL',
  itProgJwtTab: 'JWT',
  itProgRegexTab: 'Regex',
  itProgInputLabel: 'Input',
  itProgOutputLabel: 'Output',
  itProgJsonFormat2: 'Format (2 spaces)',
  itProgJsonFormat4: 'Format (4 spaces)',
  itProgJsonMinify: 'Minify',
  itProgJsonPlaceholder: '{"app":"TAJ AI","offline":true}',
  itProgBytesLabel: (bytes: number) => `${bytes} bytes`,
  itProgEncode: 'Encode',
  itProgDecode: 'Decode',
  itProgBase64Placeholder: 'Enter text (English or বাংলা) or Base64…',
  itProgUrlPlaceholder: 'Enter URL or query text to encode/decode…',
  itProgJwtPlaceholder: 'Paste a JWT token (header.payload.signature)…',
  itProgJwtWarning: 'Local decode only — token signature is NOT cryptographically verified.',
  itProgJwtHeader: 'Header',
  itProgJwtPayload: 'Payload',
  itProgJwtSignature: 'Signature (preview)',
  itProgJwtAlg: 'Algorithm',
  itProgJwtIssued: 'Issued at',
  itProgJwtExpires: 'Expires at',
  itProgJwtExpired: 'Expired',
  itProgJwtActive: 'Not expired',
  itProgRegexPattern: 'Pattern',
  itProgRegexFlags: 'Flags',
  itProgRegexSample: 'Sample text',
  itProgRegexMatches: (count: number) => `${count} match${count === 1 ? '' : 'es'}`,
  itProgRegexTruncated: 'Showing first 100 matches for safety.',
  itProgRegexNoMatches: 'No matches found.',
  itTsTitle: 'Android & Computer Troubleshooting',
  itTsSubtitle: 'Interactive step-by-step repair checklists and safe diagnostic commands.',
  itTsAndroidTab: 'Android',
  itTsComputerTab: 'Windows PC',
  itTsCommandsTab: 'Safe Commands',
  itTsSearchPlaceholder: 'Search problem or symptom…',
  itTsCausesLabel: 'Likely causes',
  itTsStepsLabel: 'Step-by-step checklist',
  itTsSafetyLabel: 'Safety warning',
  itTsVerifyLabel: 'Did this fix the issue?',
  itTsFixedYes: 'Yes, fixed',
  itTsFixedNo: 'Still need help',
  itTsFixedMessage: 'Great! The issue is marked as resolved.',
  itTsNeedsHelpMessage: 'No problem — tap "Ask TAJ AI" below with your exact symptom or error code.',
  itTsResetChecks: 'Reset checklist',
  itTsStepsProgress: (done: number, total: number) => `${done}/${total} steps checked`,
  itTsCommandWarningTitle: 'Review before running any command',
  itTsCommandWarningBody:
    'TAJ AI never runs commands automatically. These are read-only or safe diagnostic commands — read the caution note before pasting into ADB, CMD, or PowerShell.',
  itTsNoAutoRunNote: 'Copy only · manual execution',
  itTsBackToList: 'All issues',
  itLearnTitle: 'AI & Emerging Tech Learning',
  itLearnSubtitle: '10 bilingual courses from Beginner to Advanced with quizzes and local progress.',
  itLearnOverallProgress: 'Your Learning Progress',
  itLearnCoursesCompleted: (done: number, total: number) => `${done}/${total} courses complete`,
  itLearnChaptersCompleted: (done: number, total: number) => `${done}/${total} chapters done`,
  itLearnQuizScoreSummary: (correct: number, total: number) => `Quiz score: ${correct}/${total}`,
  itLearnNoQuizzesYet: 'No quizzes taken yet',
  itLearnResetProgress: 'Reset Progress',
  itLearnResetTitle: 'Reset all learning progress?',
  itLearnResetMessage:
    'This will clear all completed chapters and quiz scores saved in this browser. This cannot be undone.',
  itLearnResetConfirm: 'Reset Progress',
  itLearnSavedLocalNote: 'Progress is saved offline in this browser (localStorage).',
  itLearnLevelBeginner: 'Beginner',
  itLearnLevelIntermediate: 'Intermediate',
  itLearnLevelAdvanced: 'Advanced',
  itLearnLessonsTab: 'Chapters',
  itLearnQuizTab: 'Quiz',
  itLearnExampleLabel: 'Example',
  itLearnPracticeLabel: 'Try it yourself',
  itLearnMarkComplete: 'Mark complete',
  itLearnCompletedBadge: 'Completed',
  itLearnSubmitQuiz: 'Check Answers',
  itLearnRetakeQuiz: 'Retake Quiz',
  itLearnAnswerAllHint: 'Select an answer for every question to see your score.',
  itLearnCorrectLabel: 'Correct',
  itLearnIncorrectLabel: 'Not quite',
  itLearnExplanationLabel: 'Explanation',
  itLearnQuizResultBanner: (score: number, total: number) =>
    `You scored ${score} out of ${total} (${Math.round((score / Math.max(1, total)) * 100)}%)`,
  itLearnBackToCourses: 'All courses',
  itLearnOpenCourse: 'Open course',
  itNewsTitle: 'Technology News',
  itNewsSubtitle: 'Free public RSS headlines from verified tech & AI publishers.',
  itNewsAttributionNote: 'For personal, non-commercial reading with publisher attribution. Full articles open on each publisher\'s official site.',
  itNewsRefresh: 'Refresh',
  itNewsRefreshing: 'Refreshing…',
  itNewsLastUpdated: (time: string) => `Updated: ${time}`,
  itNewsOfflineBadge: 'Offline cache',
  itNewsCachedNotice: 'Showing your last saved news snapshot while offline or unreachable.',
  itNewsCooldownNotice: (seconds: number) => `Recently refreshed — please wait ${seconds}s before refreshing again.`,
  itNewsSearchPlaceholder: 'Search headline, summary, or publisher…',
  itNewsLoading: 'Loading free public RSS feeds…',
  itNewsEmpty: 'No matching news stories found in this category.',
  itNewsErrorTitle: 'Could not load technology news right now.',
  itNewsRetry: 'Try Again',
  itNewsPartialError: (publishers: string) => `Some feeds did not respond right now: ${publishers}. Showing remaining sources.`,
  itNewsReadFull: 'Read Full News',
  itNewsAskExplain: 'Explain with TAJ AI',
  itNewsCatLatest: 'Latest',
  itNewsCatAi: 'AI',
  itNewsCatAndroid: 'Android & Mobile',
  itNewsCatComputer: 'Computer & Software',
  itNewsCatCybersecurity: 'Cybersecurity',
  itNewsCatNetworking: 'Internet & Network',
  itNewsCatScience: 'Science & Future',
  itNewsCountLabel: (count: number) => `${count} article${count === 1 ? '' : 's'}`,
};

const bn: TranslationStrings = {
  appName: 'TAJ AI',
  newChat: 'নতুন চ্যাট',
  searchChats: 'চ্যাট খুঁজুন',
  noChatsYet: 'এখনো কোনো কথোপকথন নেই। শুরু করতে নতুন চ্যাট খুলুন।',
  noSearchResults: 'কোনো মিল থাকা চ্যাট পাওয়া যায়নি।',
  today: 'আজ',
  yesterday: 'গতকাল',
  previous7Days: 'গত ৭ দিন',
  older: 'পুরনো',
  settings: 'সেটিংস',
  backToChat: 'চ্যাটে ফিরুন',
  rename: 'নাম পরিবর্তন',
  delete: 'মুছে ফেলুন',
  save: 'সংরক্ষণ',
  cancel: 'বাতিল',
  confirmDeleteTitle: 'কথোপকথনটি মুছে ফেলবেন?',
  confirmDeleteMessage: 'এই চ্যাটটি এই ডিভাইস থেকে স্থায়ীভাবে মুছে ফেলা হবে।',
  confirmClearAllTitle: 'সব চ্যাট হিস্ট্রি মুছে ফেলবেন?',
  confirmClearAllMessage: 'এই ডিভাইসে সংরক্ষিত সব কথোপকথন স্থায়ীভাবে মুছে ফেলা হবে।',
  welcomeTitle: 'TAJ AI-এ স্বাগতম',
  welcomeSubtitle: 'বাংলা বা ইংরেজিতে যেকোনো প্রশ্ন করুন, ছবি বিশ্লেষণ করুন, লিখুন এবং নতুন আইডিয়া সাজান।',
  suggestions: [
    {
      title: 'একটি পেশাদার ইমেইল লিখুন',
      prompt: 'আগামীকালের মিটিংটি বৃহস্পতিবার বিকেলে সরানোর অনুরোধ জানিয়ে একটি ভদ্র ও সংক্ষিপ্ত ইমেইল লিখে দাও।',
    },
    {
      title: 'বাংলা ও ইংরেজি অনুবাদ',
      prompt: 'নিচের বাক্যটি সহজ ও সাবলীল বাংলায় অনুবাদ করো: "Consistency beats intensity when learning a new skill."',
    },
    {
      title: 'পড়াশোনার রুটিন সাজান',
      prompt: 'ওয়েব ডেভেলপমেন্ট শেখার জন্য ছোট বিরতিসহ ৪ ঘণ্টার একটি কার্যকর পড়ার রুটিন তৈরি করে দাও।',
    },
    {
      title: 'সহজ ভাষায় বুঝুন',
      prompt: 'DNS কীভাবে কাজ করে তা সহজ বাংলায় একটি বাস্তব উদাহরণসহ বুঝিয়ে বলো।',
    },
  ],
  composerPlaceholder: 'TAJ AI-কে লিখুন…',
  attachImage: 'ছবি আপলোড করুন',
  voiceComingSoonLabel: 'ভয়েস ইনপুট (শীঘ্রই আসছে)',
  voiceComingSoonTitle: 'ভয়েস ইনপুট শীঘ্রই আসছে',
  voiceComingSoonBody: 'TAJ AI এখন টেক্সট ও ছবি চ্যাট সমর্থন করে। ভয়েস ইনপুট ভবিষ্যতের আপডেটে যোগ করা হবে।',
  sendMessage: 'মেসেজ পাঠান',
  stopGenerating: 'উত্তর থামান',
  thinking: 'ভাবছি',
  copy: 'কপি',
  copied: 'কপি হয়েছে',
  edit: 'এডিট',
  regenerate: 'আবার উত্তর নিন',
  saveAndResend: 'সংরক্ষণ করে পাঠান',
  close: 'বন্ধ করুন',
  openMenu: 'চ্যাট হিস্ট্রি খুলুন',
  toggleSidebar: 'সাইডবার টগল করুন',
  dropImageHere: 'মেসেজে যুক্ত করতে ছবিটি এখানে ছাড়ুন',
  imageTooInvalid: 'অনুগ্রহ করে একটি সঠিক ছবি (JPEG, PNG, WebP বা GIF) নির্বাচন করুন।',
  imageLoadFailed: 'ছবিটি পড়া যায়নি। অন্য একটি ছবি চেষ্টা করুন।',
  dismiss: 'বন্ধ করুন',
  removeImage: 'ছবিটি সরান',
  aiDisclaimer: 'TAJ AI ভুল করতে পারে। গুরুত্বপূর্ণ তথ্য যাচাই করে নিন।',
  retry: 'আবার চেষ্টা করুন',
  defaultChatTitle: 'নতুন কথোপকথন',
  settingsTitle: 'সেটিংস',
  settingsSubtitle: 'TAJ AI-এর চেহারা, ভাষা এবং উত্তরের ধরন নিজের মতো সাজিয়ে নিন।',
  appearanceSection: 'চেহারা ও প্রদর্শন',
  themeLabel: 'থিম',
  themeDark: 'ডার্ক',
  themeLight: 'লাইট',
  fontSizeLabel: 'লেখার আকার',
  fontSizeSmall: 'ছোট',
  fontSizeMedium: 'মাঝারি',
  fontSizeLarge: 'বড়',
  languageSection: 'ভাষা',
  uiLanguageLabel: 'অ্যাপের ভাষা',
  replyLanguageLabel: 'AI উত্তরের ভাষা',
  replyAuto: 'স্বয়ংক্রিয়',
  replyEnglish: 'English',
  replyBengali: 'বাংলা',
  behaviorSection: 'সহকারীর আচরণ',
  responseStyleLabel: 'উত্তরের ধরন',
  styleConcise: 'সংক্ষিপ্ত',
  styleBalanced: 'ভারসাম্যপূর্ণ',
  styleDetailed: 'বিস্তারিত',
  thinkingDepthLabel: 'চিন্তার গভীরতা',
  thinkingFast: 'দ্রুত',
  thinkingBalanced: 'ভারসাম্যপূর্ণ',
  thinkingDeep: 'গভীর',
  customInstructionsLabel: 'কাস্টম নির্দেশনা',
  customInstructionsPlaceholder: 'যেমন: প্রযুক্তিগত বিষয় সহজ উদাহরণ দিয়ে বুঝিয়ে বলো এবং উত্তর ছোট পয়েন্টে সাজাও।',
  customInstructionsHint: 'আপনার পাঠানো প্রতিটি মেসেজের সাথে এই পছন্দটি ব্যবহার করা হবে।',
  dataSection: 'ডেটা ও গোপনীয়তা',
  localStorageNote: 'আপনার চ্যাট হিস্ট্রি ও সেটিংস কেবল আপনার ডিভাইসের এই ব্রাউজারে সংরক্ষিত থাকে।',
  conversationsCount: (count: number) => `${count.toLocaleString('bn-BD')}টি সংরক্ষিত চ্যাট`,
  exportHistory: 'হিস্ট্রি এক্সপোর্ট (JSON)',
  clearAllHistory: 'সব চ্যাট মুছে ফেলুন',
  exportedNotice: 'চ্যাট হিস্ট্রি ডাউনলোড হয়েছে।',
  clearedNotice: 'সব চ্যাট হিস্ট্রি মুছে ফেলা হয়েছে।',
  aboutSection: 'TAJ AI সম্পর্কে',
  aboutDescription:
    'TAJ AI একটি ব্যক্তিগত AI সহকারী, যা Android ফোন ও ডেস্কটপ ব্রাউজারে সহজে ব্যবহারের জন্য তৈরি। এটি বাংলা ও ইংরেজি কথোপকথন, ছবি বিশ্লেষণ, Markdown ফরম্যাটিং এবং কাস্টম সেটিংস সমর্থন করে।',
  savedAutoNotice: 'পরিবর্তনগুলো স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়।',
  searchingWeb: 'ওয়েবে অনুসন্ধান করা হচ্ছে',
  searchedWeb: 'ওয়েব থেকে তথ্য সংগ্রহ করা হয়েছে',
  sourcesLabel: 'সূত্রসমূহ',
  showAllSources: (count: number) => `সব দেখুন (${count.toLocaleString('bn-BD')})`,
  showFewerSources: 'কম দেখুন',
  noSourcesFound: 'ওয়েব সার্চ করা হয়েছে, কিন্তু কোনো যাচাইযোগ্য সূত্রের লিংক পাওয়া যায়নি।',
  searchUnavailableNotice:
    'এই মুহূর্তে লাইভ ওয়েব সার্চ উপলব্ধ নেই। এই উত্তরটি সাম্প্রতিক ওয়েব উৎস দিয়ে যাচাই করা যায়নি।',
  searchQueriesLabel: 'অনুসন্ধান',
  webSearchLabel: 'রিয়েল-টাইম ওয়েব সার্চ',
  webSearchHint:
    'সাম্প্রতিক খবর, প্রযুক্তি আপডেট এবং নতুন তথ্য যাচাই করতে Google Search ব্যবহার করে।',
  webSearchOn: 'চালু',
  webSearchOff: 'বন্ধ',
  startVoiceInput: 'ভয়েস ইনপুট শুরু করুন',
  stopVoiceInput: 'শোনা বন্ধ করুন',
  listeningLabel: 'শুনছি',
  listeningPlaceholder: 'বাংলা বা ইংরেজিতে বলুন…',
  micUnsupported:
    'এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়। Android বা ডেস্কটপে Chrome ব্যবহার করে দেখুন।',
  micPermissionDenied:
    'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিয়ে আবার চেষ্টা করুন।',
  micNoDevice: 'এই ডিভাইসে কোনো মাইক্রোফোন পাওয়া যায়নি।',
  micNoSpeech: 'কোনো কথা শোনা যায়নি। মাইক্রোফোনে ট্যাপ করে আবার বলুন।',
  micNetworkError:
    'স্পিচ রিকগনিশন সংযোগ করতে পারেনি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
  micStartFailed: 'ভয়েস ইনপুট শুরু করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
  listenButton: 'শুনুন',
  pauseButton: 'বিরতি',
  resumeButton: 'চালু',
  stopButton: 'থামান',
  speakingLabel: 'পড়া হচ্ছে',
  pausedLabel: 'বিরতি',
  ttsUnsupported: 'এই ব্রাউজারে টেক্সট-টু-স্পিচ সমর্থিত নয়।',
  ttsNoBengaliVoice:
    'এই ডিভাইসে বাংলা ভয়েস ইনস্টল করা নেই, তাই উচ্চারণ ভিন্ন হতে পারে।',
  ttsError: 'এই মুহূর্তে ব্রাউজারে ভয়েস প্লেব্যাক করা যায়নি।',
  voiceSection: 'ভয়েস সহকারী',
  speechLangLabel: 'ভয়েসের ভাষা',
  speechLangAuto: 'স্বয়ংক্রিয়',
  speechLangEn: 'English',
  speechLangBn: 'বাংলা',
  speechRateLabel: 'পড়ার গতি',
  speedSlow: '০.৮৫×',
  speedNormal: '১×',
  speedFast: '১.২×',
  autoReadLabel: 'স্বয়ংক্রিয়ভাবে পড়ুন',
  autoReadHint:
    'নতুন AI উত্তর এলে ব্রাউজারের ভয়েস দিয়ে স্বয়ংক্রিয়ভাবে পড়ে শোনাবে।',
  autoReadOn: 'চালু',
  autoReadOff: 'বন্ধ',
  recognitionLabel: 'ভয়েস ইনপুট',
  synthesisLabel: 'পড়ে শোনানো',
  supportedLabel: 'সমর্থিত',
  unsupportedLabel: 'সমর্থিত নয়',
  switchedFromLabel: (name: string) => `${name} থেকে পরিবর্তিত`,
  noCloudProviderTitle: 'এই মুহূর্তে কোনো ফ্রি ক্লাউড প্রোভাইডার উপলব্ধ নেই।',
  localAiOfferButton: 'লোকাল AI-তে যান',
  localAiOfferNotice:
    'লোকাল AI WebGPU দিয়ে বিনামূল্যে আপনার ব্রাউজারেই অফলাইনে চলে। চালু করতে সেটিংস থেকে একটি হালকা মডেল ডাউনলোড করুন।',
  providersSection: 'AI প্রোভাইডার ও রাউটিং',
  providersSubtitle: 'জিরো-বিলিং সুরক্ষাসহ ফ্রি-টিয়ার প্রোভাইডার রাউটার।',
  zeroBillingActive: 'জিরো-বিলিং সুরক্ষা চালু আছে',
  zeroBillingNote:
    'পেইড API এবং স্বয়ংক্রিয় বিলিং ফলব্যাক বন্ধ রাখা হয়েছে। কেবল সার্ভার সিক্রেটসে যাচাইকৃত ফ্রি টিয়ার যুক্ত থাকলেই সেকেন্ডারি প্রোভাইডার চালু হবে।',
  providerPrimaryRole: 'প্রধান',
  providerSecondaryRole: 'সেকেন্ডারি (ফ্রি টিয়ার)',
  providerLocalRole: 'ডিভাইস ফলব্যাক',
  statusReady: 'প্রস্তুত',
  statusUnconfigured: 'কনফিগার করা হয়নি',
  statusCooldown: 'বিরতিতে আছে',
  statusPlanned: 'ধাপ ৩ পরিকল্পিত',
  refreshStatus: 'রিফ্রেশ',
  providersLoadError: 'সার্ভার থেকে প্রোভাইডার স্ট্যাটাস লোড করা যায়নি।',
  providerNoModel: 'মডেল কনফিগার করা হয়নি',
  costSection: 'খরচ সুরক্ষা ও ব্যবহার',
  costSubtitle: 'কঠোর জিরো-বিলিং সীমা এবং সেশন ব্যবহারের হিসাব।',
  costPolicySummary:
    'স্বয়ংক্রিয় বিলিং, পেইড API, পেইড প্রোভাইডার ফলব্যাক এবং পেমেন্ট তথ্য চাওয়া স্থায়ীভাবে বন্ধ রাখা হয়েছে।',
  requestsTodayLabel: 'আজকের রিকোয়েস্ট',
  tokensTodayLabel: 'আজকের টোকেন',
  reportedLabel: 'রিপোর্টেড',
  estimatedLabel: 'আনুমানিক',
  quotaErrorsLabel: 'কোটা ত্রুটি (429)',
  duplicatesBlockedLabel: 'ডুপ্লিকেট রোধ',
  retryLoopsBlockedLabel: 'রিট্রাই লুপ বন্ধ',
  dailyRequestLimitLabel: 'দৈনিক রিকোয়েস্ট সীমা',
  dailyTokenLimitLabel: 'দৈনিক টোকেন সীমা',
  maxReplyLengthLabel: 'সর্বোচ্চ উত্তর টোকেন',
  limitNote: 'এই সীমাগুলো কেবল সার্ভারের জিরো-বিলিং সীমার নিচে কমানো যায়।',
  usageLoadError: 'সার্ভার থেকে ব্যবহারের হিসাব লোড করা যায়নি।',
  quotaWarningsTitle: 'কোটা সতর্কতা',
  quotaBlockedTitle: 'জিরো-বাজেট সুরক্ষায় বিরতি দেওয়া হয়েছে',
  contextCompactedNote: 'টোকেন বাঁচাতে এই কলে পুরনো মেসেজ সংক্ষিপ্ত করা হয়েছে। আপনার সংরক্ষিত চ্যাট হিস্ট্রি অক্ষত আছে।',
  budgetStateOk: 'সীমার মধ্যে',
  budgetStateWarning: 'কোটা সতর্কতা',
  budgetStateExhausted: 'সীমা পূর্ণ',
  statusBrowserLocal: 'ডিভাইসে উপলব্ধ',
  switchToLocalAi: 'লোকাল AI-তে যান',
  openLocalAiSettings: 'লোকাল AI সেটআপ করুন',
  localAiSection: 'লোকাল AI (অন-ডিভাইস)',
  localAiSubtitle: 'WebGPU ও WebLLM দিয়ে ব্রাউজারেই সম্পূর্ণ ফ্রি অফলাইন AI।',
  localAiModeLabel: 'রাউটিং মোড',
  localAiModeFallback: 'Gemini আগে (ফলব্যাক)',
  localAiModePreferLocal: 'লোকাল AI প্রাধান্য',
  localAiWebGpuLabel: 'WebGPU',
  localAiMemoryLabel: 'ডিভাইস প্রোফাইল',
  localAiModelLabel: 'হালকা মডেল',
  localAiRecommended: 'প্রস্তাবিত',
  localAiCached: 'ক্যাশ করা',
  localAiLoaded: 'লোড করা',
  localAiDownloadLoad: 'ডাউনলোড ও লোড',
  localAiLoadCached: 'মডেল লোড করুন',
  localAiUnload: 'আনলোড (RAM মুক্ত)',
  localAiDeleteCache: 'ক্যাশ মুছুন',
  localAiChecking: 'WebGPU পরীক্ষা হচ্ছে…',
  localAiReadyStatus: 'অফলাইনে প্রস্তুত',
  localAiDownloadingStatus: 'মডেল ডাউনলোড হচ্ছে…',
  localAiGeneratingStatus: 'লোকালি উত্তর তৈরি হচ্ছে…',
  localAiIdleStatus: 'লোড করা হয়নি',
  localAiNoAutoDownloadNote:
    'কোনো মডেল স্বয়ংক্রিয়ভাবে ডাউনলোড হয় না। একবার ডাউনলোড করলে ব্রাউজারে ক্যাশ হয়ে বিনামূল্যে অফলাইনে চলবে।',
  localAiTextOnlyNote: 'লোকাল মডেল কেবল টেক্সট সমর্থন করে এবং লাইভ Google Search নেই।',
  localAiLowMemoryTip:
    'Android টিপস: কম মেমোরির জন্য SmolLM2 360M (~376 MB VRAM) দিয়ে শুরু করুন এবং ব্যবহার শেষে আনলোড করুন।',
  localAiImageStaysCloudNote: 'ছবিযুক্ত মেসেজগুলো স্বয়ংক্রিয়ভাবে Gemini দিয়েই বিশ্লেষণ করা হবে।',
  localAiNoWebSearchNote: 'ডিভাইসেই লোকালি উত্তর দেওয়া হয়েছে (অফলাইন · ওয়েব সার্চ নেই)।',
  localAiNeedsF32Note: 'FP32 মডেল ব্যবহার করুন (আপনার GPU-তে shader-f16 সমর্থন পাওয়া যায়নি)।',
  localAiBackendLabel: 'ইনফারেন্স ব্যাকএন্ড',
  localAiBackendWebGpu: 'Local AI (WebGPU)',
  localAiBackendCpu: 'Local AI (CPU)',
  localAiCpuRuntimeLabel: 'CPU / WASM',
  localAiCpuSubtitle:
    'ONNX Runtime Web WASM দিয়ে নির্ভরযোগ্য অফলাইন AI (WebGPU ড্রাইভার লাগে না)।',
  localAiCpuRecommendedNote:
    'এই ফোনে WebGPU ডিভাইস হারিয়েছে বা অস্থিতিশীল। পুনরায় ডাউনলোড ছাড়াই নির্ভরযোগ্য বাংলা উত্তরের জন্য Local AI (CPU)-এ যান।',
  localAiSwitchToCpu: 'Local AI (CPU)-এ যান',
  localAiNoWebSearchCpuNote:
    'ডিভাইসে CPU/WASM-এ লোকালি উত্তর দেওয়া হয়েছে (অফলাইন · ওয়েব সার্চ নেই)।',
  localAiCpuMemoryTip:
    'Android টিপস: সেরা বাংলা মানের জন্য Gemma 3 270M (q8, ~520 MB) ব্যবহার করুন। RAM কম পড়লে q4 (~308 MB) চেষ্টা করুন। ডাউনলোড করা ফাইল ক্যাশ হয়ে থাকে।',
  localAiInitializingStatus: 'মডেল প্রস্তুত হচ্ছে…',
  localAiErrorStatus: 'ইনিশিয়ালাইজেশন ব্যর্থ',
  localAiRetryLoad: 'আবার লোড করুন',
  localAiTryQ4Button: 'q4 চেষ্টা করুন (~308 MB)',
  localAiMemoryFallbackHint:
    'আপনার q8 ডাউনলোড ক্যাশেই আছে। কম RAM-এর Android ফোনে q4 (~308 MB) কম মেমোরি ব্যবহার করে।',
  localAiOfflineModeLabel: 'অফলাইন মোড · ইন্টারনেট ছাড়া',
  localAiOfflineActiveHint: 'অফলাইন — উত্তর এই ডিভাইসেই তৈরি হবে',
  localAiOfflineNoModelHint: 'আপনি অফলাইনে আছেন। অফলাইন চ্যাটের জন্য সেটিংস থেকে লোকাল AI লোড করুন।',
  localAiCloudUnreachableLabel: 'ক্লাউড API (/api/chat)-এ সংযোগ হয়নি',
  itSection: 'IT সেকশন',
  itSectionSubtitle: 'অফলাইন-ফার্স্ট নেটওয়ার্কিং, সাইবার সিকিউরিটি ও ডেভেলপার টুলস।',
  itLocalOnlyNote: '১০০% ব্রাউজারে চলে · সম্পূর্ণ ফ্রি · কোনো ডেটা বাইরে যায় না',
  itAskAiButton: 'TAJ AI-কে জিজ্ঞাসা করুন',
  itBackToChat: 'চ্যাটে ফিরুন',
  itClear: 'মুছুন',
  itTabNetworking: 'নেটওয়ার্কিং',
  itTabCybersecurity: 'সাইবার সিকিউরিটি',
  itTabProgramming: 'প্রোগ্রামিং',
  itTabNews: 'টেক নিউজ',
  itTabTroubleshooting: 'ট্রাবলশুটিং',
  itTabLearning: 'AI শেখা',
  itTabNetworkingDesc: 'IP/CIDR সাবনেট ক্যালকুলেটর, নিরাপদ ডায়াগনস্টিক কমান্ড, পোর্ট ও HTTP কোড।',
  itTabCybersecurityDesc: 'লোকাল পাসওয়ার্ড এনট্রপি চেকার, SHA-256/512 হ্যাশার এবং URL নিরাপত্তা যাচাই।',
  itTabProgrammingDesc: 'JSON ফরম্যাটার, বাংলা-সহায়ক Base64, URL এনকোডার, JWT ডিকোডার ও Regex টেস্টার।',
  itTabNewsDesc: 'নিরাপদ Allowlist ও ক্যাশসহ ফ্রি পাবলিক RSS প্রযুক্তি সংবাদ।',
  itTabTroubleshootingDesc: 'Android, Windows, Linux ও Wi-Fi সমস্যার ধাপে ধাপে সমাধান গাইড।',
  itTabLearningDesc: 'AI, নেটওয়ার্কিং ও প্রোগ্রামিং শেখার বাংলা-ইংরেজি রোডম্যাপ ও কুইজ।',
  itStep2Badge: 'পরিকল্পিত · ধাপ ২',
  itStep3Badge: 'পরিকল্পিত · ধাপ ৩',
  itStep2TroubleshootingTitle: 'ইন্টারেক্টিভ ট্রাবলশুটিং গাইড',
  itStep2TroubleshootingBody:
    'Android ব্যাটারি/স্টোরেজ/Wi-Fi এবং Windows/Linux সমস্যার ধাপে ধাপে চেকলিস্ট ধাপ ২-এ যোগ করা হবে। এখনই নিচের যেকোনো দ্রুত প্রশ্ন ট্যাপ করে TAJ AI-কে জিজ্ঞাসা করতে পারেন।',
  itStep2LearningTitle: 'AI ও নতুন প্রযুক্তি শেখার হাব',
  itStep2LearningBody:
    'AI, প্রম্পটিং, নেটওয়ার্কিং ও কোডিং শেখার সাজানো পাঠ, কুইজ ও লোকাল প্রোগ্রেস ট্র্যাকিং ধাপ ২-এ যুক্ত হবে। নিচের প্রশ্নগুলো দিয়ে এখনই শেখা শুরু করুন।',
  itStep3NewsTitle: 'ফ্রি পাবলিক RSS প্রযুক্তি সংবাদ',
  itStep3NewsBody:
    'ধাপ ৩-এ কোনো পেইড নিউজ API ছাড়াই নিরাপদ Allowlist ও সার্ভার ক্যাশসহ ফ্রি পাবলিক RSS ফিড থেকে টেক নিউজ দেখানো হবে। আপাতত নিচের বিষয়গুলোতে TAJ AI-কে জিজ্ঞাসা করুন।',
  itQuickPromptsLabel: 'TAJ AI-এর জন্য দ্রুত প্রশ্ন',
  itSubnetTitle: 'IPv4 সাবনেট / CIDR ক্যালকুলেটর',
  itSubnetSubtitle: 'অফলাইনেই নেটওয়ার্ক, ব্রডকাস্ট, ব্যবহারযোগ্য হোস্ট রেঞ্জ, মাস্ক ও বাইনারি হিসাব করুন।',
  itSubnetPlaceholder: 'যেমন: 192.168.1.10/24',
  itSubnetPrefixLabel: 'প্রিফিক্স (না দিলে)',
  itSubnetMask: 'সাবনেট মাস্ক',
  itWildcardMask: 'ওয়াইল্ডকার্ড মাস্ক',
  itNetworkAddress: 'নেটওয়ার্ক অ্যাড্রেস',
  itBroadcastAddress: 'ব্রডকাস্ট অ্যাড্রেস',
  itHostRange: 'হোস্ট রেঞ্জ',
  itUsableHosts: 'ব্যবহারযোগ্য হোস্ট',
  itTotalAddresses: 'মোট অ্যাড্রেস',
  itIpClassScope: 'ক্লাস / ধরন',
  itBinaryIp: 'বাইনারি IPv4',
  itScopePrivate: 'প্রাইভেট (LAN)',
  itScopeLoopback: 'লুপব্যাক',
  itScopeLinkLocal: 'লিঙ্ক-লোকাল',
  itScopeCgnat: 'CGNAT',
  itScopeMulticast: 'মাল্টিকাস্ট',
  itScopePublic: 'পাবলিক',
  itCommandGenTitle: 'নিরাপদ ডায়াগনস্টিক কমান্ড তৈরি',
  itCommandGenSubtitle: 'টার্মিনালে চালানোর জন্য নিরাপদ ping, nslookup, traceroute ও HTTP হেডার কমান্ড তৈরি করুন।',
  itCommandTargetLabel: 'ডোমেইন বা IP',
  itCommandTargetPlaceholder: 'example.com বা 8.8.8.8',
  itCommandOsLinuxMac: 'Linux / macOS / Termux',
  itCommandOsWindows: 'Windows CMD',
  itReferenceTitle: 'পোর্ট ও HTTP স্ট্যাটাস তালিকা',
  itReferenceSubtitle: 'অফলাইনে সাধারণ TCP/UDP পোর্ট ও HTTP স্ট্যাটাস কোড খুঁজুন।',
  itReferenceSearchPlaceholder: 'পোর্ট, কোড বা সার্ভিস খুঁজুন…',
  itPortsTab: 'সাধারণ পোর্ট',
  itHttpTab: 'HTTP কোড',
  itNoMatches: 'কোনো মিল পাওয়া যায়নি।',
  itPasswordTitle: 'পাসওয়ার্ড শক্তি ও এনট্রপি',
  itPasswordSubtitle: 'ব্রাউজারের ভেতরেই দৈর্ঘ্য, অক্ষরের বৈচিত্র্য, এনট্রপি ও দুর্বল প্যাটার্ন পরীক্ষা করুন।',
  itPasswordPlaceholder: 'পরীক্ষার জন্য পাসওয়ার্ড লিখুন…',
  itPasswordShow: 'দেখুন',
  itPasswordHide: 'লুকান',
  itPasswordPrivacyNote: 'কোনো সার্ভারে পাঠানো, লগ বা সংরক্ষণ করা হয় না।',
  itPasswordEntropy: 'এনট্রপি',
  itPasswordLength: 'দৈর্ঘ্য',
  itPasswordPool: 'ক্যারেক্টার পুল',
  itStrengthVeryWeak: 'খুব দুর্বল',
  itStrengthWeak: 'দুর্বল',
  itStrengthFair: 'মোটামুটি',
  itStrengthStrong: 'শক্তিশালী',
  itStrengthVeryStrong: 'খুব শক্তিশালী',
  itCheckLower: 'ছোট হাতের অক্ষর (a–z)',
  itCheckUpper: 'বড় হাতের অক্ষর (A–Z)',
  itCheckDigit: 'সংখ্যা (0–9)',
  itCheckSymbol: 'বিশেষ চিহ্ন (!@#…)',
  itIssueShort: '১০ অক্ষরের কম — অন্তত ১২+ অক্ষর ব্যবহার করুন।',
  itIssueMissingVariety: 'অন্তত ৩ ধরনের অক্ষর (বড়, ছোট, সংখ্যা, চিহ্ন) মিশিয়ে নিন।',
  itIssueCommonPattern: 'সহজে অনুমানযোগ্য বা সাধারণ শব্দ রয়েছে।',
  itIssueRepeatedChars: 'পরপর ৩ বা ততোধিক একই অক্ষর আছে।',
  itIssueSequential: 'ধারাবাহিক সংখ্যা বা কিবোর্ড ক্রম রয়েছে (যেমন 1234, qwer)।',
  itHashTitle: 'SHA-256 / SHA-512 হ্যাশ জেনারেটর',
  itHashSubtitle: 'Web Crypto API দিয়ে আপনার ডিভাইসেই নিরাপদ ক্রিপ্টোগ্রাফিক হ্যাশ তৈরি করুন।',
  itHashInputPlaceholder: 'হ্যাশ করার জন্য টেক্সট লিখুন…',
  itHashGenerate: 'হ্যাশ তৈরি করুন',
  itUrlTitle: 'URL নিরাপত্তা ও ফিশিং বিশ্লেষক',
  itUrlSubtitle: 'লিংক না খুলেই শুধুমাত্র গঠন ও ফিশিং লক্ষণ পরীক্ষা করুন।',
  itUrlPlaceholder: 'URL পেস্ট করুন (যেমন https://example.com/login)…',
  itUrlNoFetchNote: 'TAJ AI এখানে দেওয়া কোনো URL কখনোই ওপেন বা ফেচ করে না।',
  itUrlRiskLow: 'কম ঝুঁকি',
  itUrlRiskMedium: 'মাঝারি ঝুঁকি',
  itUrlRiskHigh: 'উচ্চ ঝুঁকি',
  itUrlCleanNotice: 'গঠনগতভাবে কোনো স্পষ্ট ফিশিং ঝুঁকি পাওয়া যায়নি।',
  itUrlProtocol: 'প্রোটোকল',
  itUrlHost: 'হোস্ট',
  itUrlPath: 'পাথ',
  itUrlFindingInsecureHttp: 'HTTPS-এর বদলে অনিরাপদ HTTP ব্যবহার করছে।',
  itUrlFindingIpLiteral: 'স্বাভাবিক ডোমেইনের বদলে সরাসরি IP অ্যাড্রেস ব্যবহার করছে।',
  itUrlFindingPunycode: 'Punycode (xn--) রয়েছে, যা আসল ডোমেইনের মতো দেখতে হতে পারে।',
  itUrlFindingUserinfoAt: 'লিংকে @ চিহ্ন আছে — @-এর আগের অংশ আসল ওয়েবসাইট নয়।',
  itUrlFindingManySubdomains: 'অনেক সাবডোমেইন আছে, যা আসল ডোমেইন লুকানোর কৌশল হতে পারে।',
  itUrlFindingSuspiciousTld: 'ফিশিংয়ে প্রায়ই ব্যবহৃত হয় এমন একটি TLD ডোমেইন।',
  itUrlFindingUnusualPort: 'অস্বাভাবিক পোর্ট নম্বর ব্যবহার করা হয়েছে।',
  itUrlFindingShortener: 'শর্ট লিংক আসল গন্তব্য ঠিকানা লুকিয়ে রাখে।',
  itUrlFindingLongQuery: 'খুব দীর্ঘ কোয়েরি স্ট্রিংয়ে ট্র্যাকিং বা রিডাইরেক্ট থাকতে পারে।',
  itUrlFindingMixedScript: 'হোস্টনামে নন-ASCII অক্ষর রয়েছে (ভালোভাবে যাচাই করুন)।',
  itUrlFindingBrandSubdomain: 'আসল ডোমেইনের বদলে সাবডোমেইনে পরিচিত ব্র্যান্ডের নাম রয়েছে।',
  itProgJsonTab: 'JSON',
  itProgBase64Tab: 'Base64',
  itProgUrlTab: 'URL',
  itProgJwtTab: 'JWT',
  itProgRegexTab: 'Regex',
  itProgInputLabel: 'ইনপুট',
  itProgOutputLabel: 'আউটপুট',
  itProgJsonFormat2: 'ফরম্যাট (২ স্পেস)',
  itProgJsonFormat4: 'ফরম্যাট (৪ স্পেস)',
  itProgJsonMinify: 'মিনিফাই',
  itProgJsonPlaceholder: '{"app":"TAJ AI","offline":true}',
  itProgBytesLabel: (bytes: number) => `${bytes.toLocaleString('bn-BD')} বাইট`,
  itProgEncode: 'এনকোড',
  itProgDecode: 'ডিকোড',
  itProgBase64Placeholder: 'টেক্সট (বাংলা বা English) অথবা Base64 লিখুন…',
  itProgUrlPlaceholder: 'এনকোড/ডিকোড করতে URL বা টেক্সট লিখুন…',
  itProgJwtPlaceholder: 'JWT টোকেন পেস্ট করুন (header.payload.signature)…',
  itProgJwtWarning: 'কেবল লোকাল ডিকোড — টোকেনের সিগনেচার যাচাই করা হয়নি।',
  itProgJwtHeader: 'হেডার',
  itProgJwtPayload: 'পেলোড',
  itProgJwtSignature: 'সিগনেচার (প্রিভিউ)',
  itProgJwtAlg: 'অ্যালগরিদম',
  itProgJwtIssued: 'তৈরির সময়',
  itProgJwtExpires: 'মেয়াদ শেষ',
  itProgJwtExpired: 'মেয়াদোত্তীর্ণ',
  itProgJwtActive: 'মেয়াদ আছে',
  itProgRegexPattern: 'প্যাটার্ন',
  itProgRegexFlags: 'ফ্ল্যাগস',
  itProgRegexSample: 'নমুনা টেক্সট',
  itProgRegexMatches: (count: number) => `${count.toLocaleString('bn-BD')}টি মিল`,
  itProgRegexTruncated: 'নিরাপত্তার জন্য প্রথম ১০০টি মিল দেখানো হচ্ছে।',
  itProgRegexNoMatches: 'কোনো মিল পাওয়া যায়নি।',
  itTsTitle: 'Android ও Computer ট্রাবলশুটিং',
  itTsSubtitle: 'ধাপে ধাপে ইন্টারেক্টিভ সমাধান চেকলিস্ট ও নিরাপদ ডায়াগনস্টিক কমান্ড।',
  itTsAndroidTab: 'Android',
  itTsComputerTab: 'Windows PC',
  itTsCommandsTab: 'নিরাপদ কমান্ড',
  itTsSearchPlaceholder: 'সমস্যা বা লক্ষণ খুঁজুন…',
  itTsCausesLabel: 'সম্ভাব্য কারণ',
  itTsStepsLabel: 'ধাপে ধাপে সমাধান চেকলিস্ট',
  itTsSafetyLabel: 'নিরাপদ সতর্কতা',
  itTsVerifyLabel: 'সমস্যাটি কি সমাধান হয়েছে?',
  itTsFixedYes: 'হ্যাঁ, ঠিক হয়েছে',
  itTsFixedNo: 'এখনো সাহায্য দরকার',
  itTsFixedMessage: 'দারুণ! সমস্যাটি সমাধান হিসেবে চিহ্নিত করা হয়েছে।',
  itTsNeedsHelpMessage: 'কোনো সমস্যা নেই — নিচের "TAJ AI-কে জিজ্ঞাসা করুন" বাটনে ট্যাপ করে বিস্তারিত বলুন।',
  itTsResetChecks: 'চেকলিস্ট রিসেট',
  itTsStepsProgress: (done: number, total: number) =>
    `${done.toLocaleString('bn-BD')}/${total.toLocaleString('bn-BD')} ধাপ সম্পন্ন`,
  itTsCommandWarningTitle: 'যেকোনো কমান্ড চালানোর আগে যাচাই করুন',
  itTsCommandWarningBody:
    'TAJ AI কখনোই কোনো কমান্ড স্বয়ংক্রিয়ভাবে চালায় না। এগুলো নিরাপদ ডায়াগনস্টিক কমান্ড—ADB, CMD বা PowerShell-এ চালানোর আগে সতর্কতা নোট পড়ুন।',
  itTsNoAutoRunNote: 'শুধু কপি · ম্যানুয়াল রান',
  itTsBackToList: 'সব সমস্যা',
  itLearnTitle: 'AI ও নতুন প্রযুক্তি শেখা',
  itLearnSubtitle: 'Beginner থেকে Advanced পর্যন্ত কুইজ ও প্রগ্রেসসহ ১০টি বাংলা-ইংরেজি কোর্স।',
  itLearnOverallProgress: 'আপনার শেখার অগ্রগতি',
  itLearnCoursesCompleted: (done: number, total: number) =>
    `${done.toLocaleString('bn-BD')}/${total.toLocaleString('bn-BD')} কোর্স সম্পন্ন`,
  itLearnChaptersCompleted: (done: number, total: number) =>
    `${done.toLocaleString('bn-BD')}/${total.toLocaleString('bn-BD')} অধ্যায় সম্পন্ন`,
  itLearnQuizScoreSummary: (correct: number, total: number) =>
    `কুইজ স্কোর: ${correct.toLocaleString('bn-BD')}/${total.toLocaleString('bn-BD')}`,
  itLearnNoQuizzesYet: 'এখনো কোনো কুইজ দেওয়া হয়নি',
  itLearnResetProgress: 'প্রগ্রেস রিসেট',
  itLearnResetTitle: 'সব শেখার অগ্রগতি মুছে ফেলবেন?',
  itLearnResetMessage:
    'এই ব্রাউজারে সংরক্ষিত সব সম্পন্ন অধ্যায় ও কুইজের স্কোর মুছে যাবে। এটি আর ফিরিয়ে আনা যাবে না।',
  itLearnResetConfirm: 'রিসেট নিশ্চিত করুন',
  itLearnSavedLocalNote: 'আপনার অগ্রগতি এই ব্রাউজারে অফলাইনে সংরক্ষিত থাকে (localStorage)।',
  itLearnLevelBeginner: 'Beginner',
  itLearnLevelIntermediate: 'Intermediate',
  itLearnLevelAdvanced: 'Advanced',
  itLearnLessonsTab: 'অধ্যায়সমূহ',
  itLearnQuizTab: 'কুইজ',
  itLearnExampleLabel: 'উদাহরণ',
  itLearnPracticeLabel: 'নিজে চেষ্টা করুন',
  itLearnMarkComplete: 'সম্পন্ন চিহ্নিত করুন',
  itLearnCompletedBadge: 'সম্পন্ন',
  itLearnSubmitQuiz: 'উত্তর যাচাই করুন',
  itLearnRetakeQuiz: 'আবার কুইজ দিন',
  itLearnAnswerAllHint: 'স্কোর দেখতে সবগুলো প্রশ্নের উত্তর নির্বাচন করুন।',
  itLearnCorrectLabel: 'সঠিক',
  itLearnIncorrectLabel: 'সঠিক নয়',
  itLearnExplanationLabel: 'ব্যাখ্যা',
  itLearnQuizResultBanner: (score: number, total: number) =>
    `আপনার স্কোর ${score.toLocaleString('bn-BD')} / ${total.toLocaleString('bn-BD')} (${Math.round((score / Math.max(1, total)) * 100).toLocaleString('bn-BD')}%)`,
  itLearnBackToCourses: 'সব কোর্স',
  itLearnOpenCourse: 'কোর্স খুলুন',
  itNewsTitle: 'টেকনোলজি নিউজ',
  itNewsSubtitle: 'যাচাইকৃত ফ্রি পাবলিক RSS ফিড থেকে সর্বশেষ প্রযুক্তি ও AI সংবাদ।',
  itNewsAttributionNote: 'ব্যক্তিগত ও অ-বাণিজ্যিক পাঠের জন্য মূল প্রকাশকের নামসহ প্রদর্শিত। পূর্ণাঙ্গ খবর প্রতিটি প্রকাশকের নিজস্ব ওয়েবসাইটে খুলবে।',
  itNewsRefresh: 'রিফ্রেশ',
  itNewsRefreshing: 'আপডেট হচ্ছে…',
  itNewsLastUpdated: (time: string) => `সর্বশেষ আপডেট: ${time}`,
  itNewsOfflineBadge: 'অফলাইন ক্যাশ',
  itNewsCachedNotice: 'ইন্টারনেট না থাকায় বা সংযোগ ব্যর্থ হওয়ায় সর্বশেষ সংরক্ষিত খবর দেখানো হচ্ছে।',
  itNewsCooldownNotice: (seconds: number) => `এইমাত্র আপডেট করা হয়েছে — আবার রিফ্রেশ করতে ${seconds.toLocaleString('bn-BD')} সেকেন্ড অপেক্ষা করুন।`,
  itNewsSearchPlaceholder: 'শিরোনাম, সারাংশ বা প্রকাশক খুঁজুন…',
  itNewsLoading: 'ফ্রি পাবলিক RSS ফিড লোড হচ্ছে…',
  itNewsEmpty: 'এই ক্যাটাগরিতে কোনো মিল থাকা খবর পাওয়া যায়নি।',
  itNewsErrorTitle: 'এই মুহূর্তে প্রযুক্তি সংবাদ লোড করা যায়নি।',
  itNewsRetry: 'আবার চেষ্টা করুন',
  itNewsPartialError: (publishers: string) => `কিছু ফিড থেকে উত্তর পাওয়া যায়নি: ${publishers}। বাকি উৎসগুলোর খবর দেখানো হচ্ছে।`,
  itNewsReadFull: 'মূল খবর পড়ুন',
  itNewsAskExplain: 'TAJ AI-কে বুঝিয়ে দিতে বলুন',
  itNewsCatLatest: 'সর্বশেষ',
  itNewsCatAi: 'AI',
  itNewsCatAndroid: 'Android ও মোবাইল',
  itNewsCatComputer: 'কম্পিউটার ও সফটওয়্যার',
  itNewsCatCybersecurity: 'সাইবার সিকিউরিটি',
  itNewsCatNetworking: 'ইন্টারনেট ও নেটওয়ার্ক',
  itNewsCatScience: 'বিজ্ঞান ও ভবিষ্যৎ',
  itNewsCountLabel: (count: number) => `${count.toLocaleString('bn-BD')}টি খবর`,
};

export const translations: Record<Language, TranslationStrings> = { en, bn };
