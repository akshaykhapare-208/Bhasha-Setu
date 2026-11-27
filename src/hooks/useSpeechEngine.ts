"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function useSpeechEngine() {
  const [recognitionSupported, setRecognitionSupported] = useState(false);
  const [synthesisSupported, setSynthesisSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [listeningRole, setListeningRole] = useState<"citizen" | "officer" | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    setRecognitionSupported(getSpeechRecognitionCtor() !== null);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setSynthesisSupported(true);
      const loadVoices = () => {
        const available = window.speechSynthesis.getVoices();
        if (available.length > 0) {
          setVoices(available);
        }
      };
      loadVoices();
      window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
      return () => {
        window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
        window.speechSynthesis.cancel();
      };
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already ended
      }
      recognitionRef.current = null;
    }
    setListeningRole(null);
  }, []);

  const startListening = useCallback(
    (
      role: "citizen" | "officer",
      langTag: string,
      callbacks: {
        onInterim: (text: string) => void;
        onFinal: (text: string) => void;
      }
    ) => {
      setSpeechError(null);
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setSpeechError(
          "Web Speech API microphone dictation is unavailable in this browser. Type below or tap a civic quick phrase."
        );
        return;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
        recognitionRef.current = null;
      }

      const recognition = new Ctor();
      recognition.lang = langTag;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let committedText = "";

      recognition.onresult = (event) => {
        let interim = "";
        let finalChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0]?.transcript ?? "";
          if (result.isFinal) {
            finalChunk += transcript + " ";
          } else {
            interim += transcript;
          }
        }
        if (finalChunk.trim()) {
          committedText = (committedText + " " + finalChunk).trim();
          callbacks.onInterim(committedText);
        } else if (interim.trim()) {
          callbacks.onInterim((committedText + " " + interim).trim());
        }
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setSpeechError(
            "Microphone permission denied. Please allow mic access or use text / quick phrases."
          );
        } else if (event.error === "no-speech") {
          setSpeechError("No speech detected. Try speaking closer to the microphone.");
        } else if (event.error !== "aborted") {
          setSpeechError(`Speech recognition error (${event.error}). You can type directly.`);
        }
        setListeningRole(null);
      };

      recognition.onend = () => {
        setListeningRole(null);
        recognitionRef.current = null;
        if (committedText.trim()) {
          callbacks.onFinal(committedText.trim());
        }
      };

      recognitionRef.current = recognition;
      setListeningRole(role);
      try {
        recognition.start();
      } catch {
        setListeningRole(null);
        setSpeechError("Could not start microphone capture.");
      }
    },
    []
  );

  const findBestVoice = useCallback(
    (langTag: string): SpeechSynthesisVoice | undefined => {
      if (voices.length === 0) return undefined;
      const lowerTag = langTag.toLowerCase();
      const baseCode = lowerTag.split("-")[0];

      return (
        voices.find((v) => v.lang.toLowerCase() === lowerTag) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(`${baseCode}-`)) ??
        voices.find((v) => v.lang.toLowerCase() === baseCode)
      );
    },
    [voices]
  );

  const hasVoiceForLanguage = useCallback(
    (langTag: string) => Boolean(findBestVoice(langTag)),
    [findBestVoice]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (id: string, text: string, langTag: string, rate = 0.95) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) {
        return false;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langTag;
      utterance.rate = rate;

      const matchedVoice = findBestVoice(langTag);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => setSpeakingId(id);
      utterance.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      utterance.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
      return Boolean(matchedVoice);
    },
    [findBestVoice]
  );

  return {
    recognitionSupported,
    synthesisSupported,
    voicesCount: voices.length,
    listeningRole,
    speakingId,
    speechError,
    clearSpeechError: () => setSpeechError(null),
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    hasVoiceForLanguage,
  };
}
