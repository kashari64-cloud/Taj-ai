import { useCallback, useEffect, useRef, useState } from 'react';
import {
  chunkTextForSpeech,
  isSpeechSynthesisSupported,
  pickBestVoice,
  resolveSpeechLocale,
} from '../utils/speech';

export type PlaybackStatus = 'idle' | 'playing' | 'paused';

interface UseSpeechSynthesisOptions {
  preferredLang: 'auto' | 'en-US' | 'bn-BD';
  uiLanguage: 'en' | 'bn';
  rate: number;
  unsupportedMessage: string;
  noBengaliVoiceWarning: string;
  errorMessage: string;
}

export function useSpeechSynthesis({
  preferredLang,
  uiLanguage,
  rate,
  unsupportedMessage,
  noBengaliVoiceWarning,
  errorMessage,
}: UseSpeechSynthesisOptions) {
  const [supported] = useState(() => isSpeechSynthesisSupported());
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const chunksRef = useRef<string[]>([]);
  const chunkIndexRef = useRef(0);
  const sessionIdRef = useRef(0);
  const currentVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const currentLocaleRef = useRef<'en-US' | 'bn-BD'>('en-US');

  // Keep voices list updated (Android Chrome loads voices asynchronously)
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const refreshVoices = () => {
      voicesRef.current = synth.getVoices();
    };
    refreshVoices();
    synth.addEventListener?.('voiceschanged', refreshVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', refreshVoices);
    };
  }, [supported]);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    chunksRef.current = [];
    chunkIndexRef.current = 0;
    if (supported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel errors
      }
    }
    setActiveMessageId(null);
    setStatus('idle');
    setVoiceWarning(null);
    setError(null);
  }, [supported]);

  const speakNextChunk = useCallback(
    (sessionId: number) => {
      if (!supported || sessionId !== sessionIdRef.current) return;
      const chunks = chunksRef.current;
      const idx = chunkIndexRef.current;

      if (idx >= chunks.length) {
        setActiveMessageId(null);
        setStatus('idle');
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[idx]);
      utterance.lang = currentLocaleRef.current;
      utterance.rate = Math.min(1.5, Math.max(0.7, rate));
      utterance.pitch = 1;
      if (currentVoiceRef.current) {
        utterance.voice = currentVoiceRef.current;
      }

      utterance.onstart = () => {
        if (sessionId !== sessionIdRef.current) return;
        setStatus('playing');
      };

      utterance.onpause = () => {
        if (sessionId !== sessionIdRef.current) return;
        setStatus('paused');
      };

      utterance.onresume = () => {
        if (sessionId !== sessionIdRef.current) return;
        setStatus('playing');
      };

      utterance.onend = () => {
        if (sessionId !== sessionIdRef.current) return;
        chunkIndexRef.current += 1;
        speakNextChunk(sessionId);
      };

      utterance.onerror = (ev) => {
        if (sessionId !== sessionIdRef.current) return;
        // 'canceled' and 'interrupted' occur naturally on stop/skip
        if (ev.error === 'canceled' || ev.error === 'interrupted') {
          return;
        }
        setError(errorMessage);
        setActiveMessageId(null);
        setStatus('idle');
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        setError(errorMessage);
        setActiveMessageId(null);
        setStatus('idle');
      }
    },
    [errorMessage, rate, supported]
  );

  const play = useCallback(
    (messageId: string, text: string) => {
      setError(null);
      setVoiceWarning(null);

      if (!supported) {
        setActiveMessageId(messageId);
        setStatus('idle');
        setError(unsupportedMessage);
        return;
      }

      const chunks = chunkTextForSpeech(text);
      if (chunks.length === 0) return;

      const synth = window.speechSynthesis;
      sessionIdRef.current += 1;
      const mySession = sessionIdRef.current;

      try {
        synth.cancel();
      } catch {
        // Ignore cancel failure
      }

      // Refresh voices right before speaking
      const voices = synth.getVoices();
      if (voices.length > 0) {
        voicesRef.current = voices;
      }

      const locale = resolveSpeechLocale(preferredLang, uiLanguage, text);
      currentLocaleRef.current = locale;

      const { voice, hasMatchingLanguage } = pickBestVoice(voicesRef.current, locale);
      currentVoiceRef.current = voice;

      if (locale === 'bn-BD' && voicesRef.current.length > 0 && !hasMatchingLanguage) {
        setVoiceWarning(noBengaliVoiceWarning);
      }

      chunksRef.current = chunks;
      chunkIndexRef.current = 0;
      setActiveMessageId(messageId);
      setStatus('playing');

      // Tiny yield avoids Android Chrome dropping the utterance immediately after cancel()
      window.setTimeout(() => {
        speakNextChunk(mySession);
      }, 40);
    },
    [
      noBengaliVoiceWarning,
      preferredLang,
      speakNextChunk,
      supported,
      uiLanguage,
      unsupportedMessage,
    ]
  );

  const pause = useCallback(() => {
    if (!supported || status !== 'playing') return;
    try {
      window.speechSynthesis.pause();
      setStatus('paused');
    } catch {
      // Some mobile browsers only support cancel; keep playback truthful
      stop();
    }
  }, [status, stop, supported]);

  const resume = useCallback(() => {
    if (!supported || status !== 'paused') return;
    try {
      window.speechSynthesis.resume();
      setStatus('playing');
    } catch {
      setError(errorMessage);
      stop();
    }
  }, [errorMessage, status, stop, supported]);

  const clearFeedback = useCallback(() => {
    setError(null);
    setVoiceWarning(null);
  }, []);

  // Stop speech cleanly when unmounting
  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      if (supported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
    };
  }, [supported]);

  return {
    supported,
    activeMessageId,
    status,
    error,
    voiceWarning,
    play,
    pause,
    resume,
    stop,
    clearFeedback,
  };
}
