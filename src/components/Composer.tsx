import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowUp,
  ImagePlus,
  Mic,
  Square,
  X,
} from 'lucide-react';
import type { Language, MessageImage, SpeechLang } from '../types/chat';
import type { TranslationStrings } from '../i18n/translations';
import { toImageSrc } from '../utils/image';
import {
  getSpeechRecognitionCtor,
  isLikelyMobileChrome,
  isSpeechRecognitionSupported,
  type BrowserSpeechRecognition,
  type SpeechLocale,
} from '../utils/speech';

interface ComposerProps {
  value: string;
  attachedImage: MessageImage | null;
  isStreaming: boolean;
  uploadError: string | null;
  uiLanguage: Language;
  speechLangPreference: SpeechLang;
  t: TranslationStrings;
  onChangeValue: (val: string) => void;
  onSelectImageFile: (file: File) => void;
  onRemoveImage: () => void;
  onClearUploadError: () => void;
  onBeforeVoiceStart: () => void;
  onSend: (liveText?: string) => void;
  onStop: () => void;
}

export function Composer({
  value,
  attachedImage,
  isStreaming,
  uploadError,
  uiLanguage,
  speechLangPreference,
  t,
  onChangeValue,
  onSelectImageFile,
  onRemoveImage,
  onClearUploadError,
  onBeforeVoiceStart,
  onSend,
  onStop,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const baseTextRef = useRef('');
  const committedFinalRef = useRef('');
  const valueRef = useRef(value);
  valueRef.current = value;

  const [liveValue, setLiveValue] = useState(value);
  const [isComposing, setIsComposing] = useState(false);
  const [speechSupported] = useState(() => isSpeechRecognitionSupported());
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [activeLocale, setActiveLocale] = useState<SpeechLocale>(() =>
    speechLangPreference === 'bn-BD' || speechLangPreference === 'en-US'
      ? speechLangPreference
      : uiLanguage === 'bn'
        ? 'bn-BD'
        : 'en-US'
  );

  // Sync default recognition locale when user changes settings while idle
  useEffect(() => {
    if (isListening) return;
    setActiveLocale(
      speechLangPreference === 'bn-BD' || speechLangPreference === 'en-US'
        ? speechLangPreference
        : uiLanguage === 'bn'
          ? 'bn-BD'
          : 'en-US'
    );
  }, [isListening, speechLangPreference, uiLanguage]);

  // Keep liveValue in sync when parent clears or updates value externally
  useEffect(() => {
    setLiveValue(value);
    valueRef.current = value;
  }, [value]);

  // Auto-grow textarea height smoothly up to a comfortable mobile max
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [value, liveValue]);

  const stopListening = useCallback(() => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onstart = null;
      rec.onend = null;
      rec.onerror = null;
      rec.onresult = null;
      try {
        rec.stop();
      } catch {
        try {
          rec.abort();
        } catch {
          // Ignore stop errors
        }
      }
    }
    setIsListening(false);
    setInterimText('');
  }, []);

  // Clean up active mic session on unmount
  useEffect(() => {
    return () => {
      const rec = recognitionRef.current;
      if (rec) {
        try {
          rec.abort();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  const startListening = useCallback(
    (localeOverride?: SpeechLocale) => {
      setVoiceError(null);

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setVoiceError(t.micUnsupported);
        return;
      }

      // Stop any active TTS playback to avoid microphone feedback
      onBeforeVoiceStart();
      stopListening();

      const targetLocale = localeOverride ?? activeLocale;
      baseTextRef.current = valueRef.current.trim();
      committedFinalRef.current = '';

      const recognition = new Ctor();
      recognition.lang = targetLocale;
      // On Android Chrome, single-utterance mode prevents duplicate text accumulation bugs;
      // desktop Chrome supports continuous dictation cleanly.
      recognition.continuous = !isLikelyMobileChrome();
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setInterimText('');
        setVoiceError(null);
      };

      recognition.onresult = (event) => {
        let finalJoined = '';
        let interimJoined = '';
        let lastFinalPiece = '';

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const alt = result[0]?.transcript ?? '';
          if (!alt) continue;
          if (result.isFinal) {
            const trimmed = alt.trim();
            // Guard against Android Chrome repeating the exact prior final segment
            if (trimmed && trimmed !== lastFinalPiece) {
              finalJoined = finalJoined ? `${finalJoined} ${trimmed}` : trimmed;
              lastFinalPiece = trimmed;
            }
          } else {
            interimJoined = interimJoined
              ? `${interimJoined} ${alt.trim()}`
              : alt.trim();
          }
        }

        if (finalJoined && finalJoined !== committedFinalRef.current) {
          committedFinalRef.current = finalJoined;
          const combined = baseTextRef.current
            ? `${baseTextRef.current} ${finalJoined}`
            : finalJoined;
          onChangeValue(combined);
        }

        setInterimText(interimJoined);
      };

      recognition.onerror = (event) => {
        const code = event.error;
        if (code === 'aborted') {
          return;
        }
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setVoiceError(t.micPermissionDenied);
        } else if (code === 'audio-capture') {
          setVoiceError(t.micNoDevice);
        } else if (code === 'no-speech') {
          setVoiceError(t.micNoSpeech);
        } else if (code === 'network') {
          setVoiceError(t.micNetworkError);
        } else {
          setVoiceError(t.micStartFailed);
        }
        setIsListening(false);
        setInterimText('');
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setIsListening(false);
        setInterimText('');
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        recognitionRef.current = null;
        setIsListening(false);
        setVoiceError(t.micStartFailed);
      }
    },
    [
      activeLocale,
      onBeforeVoiceStart,
      onChangeValue,
      stopListening,
      t.micNetworkError,
      t.micNoDevice,
      t.micNoSpeech,
      t.micPermissionDenied,
      t.micStartFailed,
      t.micUnsupported,
    ]
  );

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSwitchLocale = (nextLocale: SpeechLocale) => {
    setActiveLocale(nextLocale);
    if (isListening) {
      startListening(nextLocale);
    }
  };

  // Never gate sending on navigator.onLine or cloud availability — only on
  // having content (text or image) and not actively streaming a reply.
  const currentText = liveValue || value;
  const canSend =
    (currentText.trim().length > 0 || Boolean(attachedImage)) && !isStreaming;

  const triggerSend = useCallback(
    (e?: { preventDefault: () => void }) => {
      e?.preventDefault();
      if (isStreaming) return;
      const domValue = textareaRef.current?.value ?? valueRef.current;
      const textToSend = domValue.trim();
      if (!textToSend && !attachedImage) return;

      if (isListening) {
        stopListening();
      }
      setLiveValue('');
      valueRef.current = '';
      if (textareaRef.current) {
        textareaRef.current.value = '';
        textareaRef.current.style.height = 'auto';
      }
      onSend(textToSend);
    },
    [attachedImage, isListening, isStreaming, onSend, stopListening]
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      // Let Android IME finish active composition before Enter submits, while
      // keeping explicit Send button taps working immediately at all times.
      if (isComposing || e.nativeEvent.isComposing) {
        return;
      }
      e.preventDefault();
      triggerSend();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          onSelectImageFile(file);
          return;
        }
      }
    }
  };

  return (
    <div
      className="pb-safe shrink-0 px-3 pt-2 sm:px-4"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <div className="relative mx-auto w-full max-w-[780px]">
        {/* Animated listening strip while speech recognition is active */}
        {isListening && (
          <div
            role="status"
            aria-live="polite"
            className="mb-2 flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--accent)',
            }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span
                className="flex h-5 items-center gap-[3px] shrink-0"
                aria-hidden="true"
              >
                <span
                  className="taj-voice-bar h-3 w-[3px] rounded-full"
                  style={{ backgroundColor: 'var(--accent)', animationDelay: '0ms' }}
                />
                <span
                  className="taj-voice-bar h-4 w-[3px] rounded-full"
                  style={{ backgroundColor: 'var(--accent)', animationDelay: '160ms' }}
                />
                <span
                  className="taj-voice-bar h-5 w-[3px] rounded-full"
                  style={{ backgroundColor: 'var(--accent)', animationDelay: '320ms' }}
                />
                <span
                  className="taj-voice-bar h-3.5 w-[3px] rounded-full"
                  style={{ backgroundColor: 'var(--accent)', animationDelay: '480ms' }}
                />
              </span>
              <div className="min-w-0 flex-1">
                <span
                  className="text-xs font-medium"
                  style={{ color: 'var(--accent)' }}
                >
                  {t.listeningLabel}
                </span>
                <p
                  className="m-0 truncate text-[13px]"
                  style={{ color: interimText ? 'var(--text-primary)' : 'var(--text-muted)' }}
                >
                  {interimText || t.listeningPlaceholder}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <div
                className="flex items-center gap-0.5 rounded-lg p-0.5"
                style={{ backgroundColor: 'var(--bg-canvas)' }}
              >
                <button
                  type="button"
                  onClick={() => handleSwitchLocale('en-US')}
                  className="min-h-[30px] rounded-md px-2 text-[11.5px] font-medium whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor:
                      activeLocale === 'en-US' ? 'var(--bg-surface-hover)' : 'transparent',
                    color:
                      activeLocale === 'en-US' ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchLocale('bn-BD')}
                  className="min-h-[30px] rounded-md px-2 text-[11.5px] font-medium whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor:
                      activeLocale === 'bn-BD' ? 'var(--bg-surface-hover)' : 'transparent',
                    color:
                      activeLocale === 'bn-BD' ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  বাংলা
                </button>
              </div>
              <button
                type="button"
                onClick={stopListening}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger)',
                }}
                aria-label={t.stopVoiceInput}
              >
                <Square className="h-3 w-3 fill-current" />
                <span>{t.stopButton}</span>
              </button>
            </div>
          </div>
        )}

        {/* Voice error or unsupported browser notice */}
        {voiceError && (
          <div
            role="alert"
            className="mb-2 flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <span>{voiceError}</span>
            <button
              type="button"
              onClick={() => setVoiceError(null)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md cursor-pointer hover:bg-[var(--bg-surface-hover)]"
              style={{ color: 'var(--text-muted)' }}
              aria-label={t.dismiss}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Image validation/load error */}
        {uploadError && (
          <div
            role="alert"
            className="mb-2 flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-[13px]"
            style={{
              backgroundColor: 'var(--danger-soft)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <span>{uploadError}</span>
            <button
              type="button"
              onClick={onClearUploadError}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md cursor-pointer hover:bg-black/10"
              aria-label={t.dismiss}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <form
          noValidate
          onSubmit={triggerSend}
          className="rounded-3xl border px-2.5 py-2 transition-colors focus-within:border-[var(--border-strong)]"
          style={{
            backgroundColor: 'var(--bg-composer)',
            borderColor: isListening ? 'var(--accent)' : 'var(--border-subtle)',
          }}
        >
          {/* Image preview thumbnail */}
          {attachedImage && (
            <div className="mb-2 flex items-center px-1.5 pt-1">
              <div className="relative inline-block">
                <img
                  src={toImageSrc(attachedImage)}
                  alt={attachedImage.fileName || 'Attached preview'}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-xl border object-cover sm:h-20 sm:w-20"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
                <button
                  type="button"
                  onClick={onRemoveImage}
                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border shadow-sm cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-hover)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                  aria-label={t.removeImage}
                  title={t.removeImage}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Input row */}
          <div className="flex items-end gap-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onSelectImageFile(file);
                }
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              style={{ color: 'var(--text-secondary)' }}
              aria-label={t.attachImage}
              title={t.attachImage}
            >
              <ImagePlus className="h-5 w-5" />
            </button>

            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => {
                const next = e.target.value;
                setLiveValue(next);
                valueRef.current = next;
                onChangeValue(next);
              }}
              onInput={(e) => {
                const next = (e.currentTarget as HTMLTextAreaElement).value;
                setLiveValue(next);
                valueRef.current = next;
              }}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={(e) => {
                setIsComposing(false);
                const next = e.currentTarget.value;
                setLiveValue(next);
                valueRef.current = next;
                onChangeValue(next);
              }}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              enterKeyHint="send"
              rows={1}
              placeholder={isListening ? t.listeningPlaceholder : t.composerPlaceholder}
              aria-label={t.composerPlaceholder}
              className="taj-scroll max-h-[168px] min-h-[44px] flex-1 resize-none bg-transparent py-2.5 text-[15px] leading-snug outline-none placeholder:text-[var(--text-muted)]"
              style={{ color: 'var(--text-primary)' }}
            />

            <button
              type="button"
              onClick={handleMicToggle}
              aria-pressed={isListening}
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              style={{
                color: isListening
                  ? 'var(--accent-contrast)'
                  : speechSupported
                    ? 'var(--text-secondary)'
                    : 'var(--text-muted)',
                backgroundColor: isListening ? 'var(--accent)' : 'transparent',
              }}
              aria-label={isListening ? t.stopVoiceInput : t.startVoiceInput}
              title={
                !speechSupported
                  ? t.micUnsupported
                  : isListening
                    ? t.stopVoiceInput
                    : t.startVoiceInput
              }
            >
              {isListening ? (
                <Square className="h-4 w-4 fill-current" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </button>

            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full transition-opacity cursor-pointer hover:opacity-90 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--text-primary)',
                  color: 'var(--bg-canvas)',
                }}
                aria-label={t.stopGenerating}
                title={t.stopGenerating}
              >
                <Square className="h-4 w-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!canSend}
                onClick={(e) => {
                  // Handle Android Chrome taps reliably even if soft keyboard IME
                  // shifts layout right before native form submit fires.
                  triggerSend(e);
                }}
                className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
                aria-label={t.sendMessage}
                title={t.sendMessage}
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            )}
          </div>
        </form>

        <p
          className="mt-2 text-center text-[11.5px] leading-normal"
          style={{ color: 'var(--text-muted)' }}
        >
          {t.aiDisclaimer}
        </p>
      </div>
    </div>
  );
}
