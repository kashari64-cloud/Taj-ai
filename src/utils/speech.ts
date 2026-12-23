export type SpeechLocale = 'en-US' | 'bn-BD';

export interface BrowserSpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      length: number;
      [index: number]: {
        transcript: string;
        confidence: number;
      };
    };
  };
}

export interface BrowserSpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as WindowWithSpeech;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return Boolean(getSpeechRecognitionCtor());
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function isBengaliText(text: string): boolean {
  const bengaliMatches = text.match(/[\u0980-\u09FF]/g);
  if (!bengaliMatches || bengaliMatches.length === 0) return false;
  const latinMatches = text.match(/[A-Za-z]/g);
  const latinCount = latinMatches ? latinMatches.length : 0;
  return bengaliMatches.length >= Math.max(2, Math.floor(latinCount * 0.25));
}

export function resolveSpeechLocale(
  preference: 'auto' | 'en-US' | 'bn-BD',
  fallbackUiLang: 'en' | 'bn',
  sampleText?: string
): SpeechLocale {
  if (preference === 'bn-BD' || preference === 'en-US') {
    return preference;
  }
  if (sampleText && sampleText.trim()) {
    return isBengaliText(sampleText) ? 'bn-BD' : 'en-US';
  }
  return fallbackUiLang === 'bn' ? 'bn-BD' : 'en-US';
}

/**
 * Converts Markdown-formatted assistant replies into clean natural prose
 * suitable for browser text-to-speech playback (handles English & Bengali).
 */
export function stripMarkdownForSpeech(markdown: string): string {
  return markdown
    // Replace fenced code blocks with a brief pause cue
    .replace(/```[\s\S]*?```/g, ' ')
    // Inline code backticks
    .replace(/`([^`]+)`/g, '$1')
    // Markdown links: [label](url) -> label
    .replace(/\[([^\]]+)\]\((?:[^)]+)\)/g, '$1')
    // Raw URLs
    .replace(/https?:\/\/\S+/g, '')
    // Images: ![alt](url) -> alt
    .replace(/!\[([^\]]*)\]\((?:[^)]+)\)/g, '$1')
    // Headings & blockquote markers
    .replace(/^\s{0,3}(?:#{1,6}|>+)\s+/gm, '')
    // Horizontal rules
    .replace(/^\s*([-*_]){3,}\s*$/gm, ' ')
    // Table pipes & separator rows
    .replace(/^\s*\|?(?:\s*:?-{2,}:?\s*\|)+\s*$/gm, ' ')
    .replace(/\|/g, ', ')
    // List bullets
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    // Emphasis symbols
    .replace(/(\*\*|__|\*|_|~~)/g, '')
    // Collapse whitespace
    .replace(/\n{2,}/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits long text into sentence-sized chunks (<= ~200 chars) so Mobile Chrome
 * and Desktop Chrome do not silently truncate speechSynthesis utterances.
 */
export function chunkTextForSpeech(text: string, maxChunkLength = 190): string[] {
  const cleaned = stripMarkdownForSpeech(text);
  if (!cleaned) return [];

  // Split on English sentence punctuation and Bengali danda (।)
  const rawSentences = cleaned
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of rawSentences) {
    if (sentence.length <= maxChunkLength) {
      chunks.push(sentence);
      continue;
    }

    // Break long sentences cleanly along commas or whitespace
    const parts = sentence.split(/(?<=[,;:])\s+/);
    let current = '';
    for (const part of parts) {
      if ((current + ' ' + part).trim().length <= maxChunkLength) {
        current = (current + ' ' + part).trim();
      } else {
        if (current) chunks.push(current);
        if (part.length <= maxChunkLength) {
          current = part;
        } else {
          // Hard wrap by words
          const words = part.split(/\s+/);
          let line = '';
          for (const w of words) {
            if ((line + ' ' + w).trim().length <= maxChunkLength) {
              line = (line + ' ' + w).trim();
            } else {
              if (line) chunks.push(line);
              line = w;
            }
          }
          current = line;
        }
      }
    }
    if (current) chunks.push(current);
  }

  return chunks;
}

export function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  locale: SpeechLocale
): { voice: SpeechSynthesisVoice | null; hasMatchingLanguage: boolean } {
  if (!voices.length) {
    return { voice: null, hasMatchingLanguage: false };
  }
  const targetLower = locale.toLowerCase();
  const baseLang = targetLower.split('-')[0];

  // Exact locale match (e.g. bn-BD or en-US), preferring Google/natural/local voices
  const exactMatches = voices.filter((v) => v.lang.toLowerCase() === targetLower);
  if (exactMatches.length > 0) {
    const preferred =
      exactMatches.find((v) => /google|natural|neural/i.test(v.name)) ??
      exactMatches.find((v) => v.localService) ??
      exactMatches[0];
    return { voice: preferred, hasMatchingLanguage: true };
  }

  // Same language family match (e.g. bn-IN for bn-BD, en-GB for en-US)
  const familyMatches = voices.filter((v) => {
    const lang = v.lang.toLowerCase();
    return lang === baseLang || lang.startsWith(`${baseLang}-`);
  });
  if (familyMatches.length > 0) {
    const preferred =
      familyMatches.find((v) => /google|natural|neural/i.test(v.name)) ??
      familyMatches.find((v) => v.localService) ??
      familyMatches[0];
    return { voice: preferred, hasMatchingLanguage: true };
  }

  return { voice: null, hasMatchingLanguage: false };
}

export function isLikelyMobileChrome(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent);
}
