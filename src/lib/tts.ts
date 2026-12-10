"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Global Japanese Web Speech TTS manager that guarantees immediate Stop ("Dừng")
 * on Chrome, Safari, iOS, and Android by:
 * 1. Splitting long passages into short sentence chunks.
 * 2. Tracking an incrementing sessionId so queued chunks never fire after stop().
 * 3. Calling both pause() and cancel() on stop() + cleaning up on unmount.
 */
let activeSessionId = 0;
let activeSpeakingKey: string | null = null;
const listeners = new Set<(key: string | null) => void>();

function notifyListeners() {
  for (const fn of listeners) {
    fn(activeSpeakingKey);
  }
}

export function stopJapaneseTTS() {
  activeSessionId += 1;
  activeSpeakingKey = null;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.pause();
      window.speechSynthesis.cancel();
    } catch {
      // ignore browser speechSynthesis exceptions
    }
  }
  notifyListeners();
}

export function speakJapaneseTTS(text: string, key = "default", rate = 0.94) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  // Toggle behavior: if the same key is already speaking, stop immediately!
  if (activeSpeakingKey === key) {
    stopJapaneseTTS();
    return;
  }

  // Stop any previous speech first
  stopJapaneseTTS();

  const cleaned = text.replace(/（注\d+）|\(注\d+\)/g, "").trim();
  if (!cleaned) return;

  // Split into sentence chunks (~80-140 chars) so Chrome/iOS cancel() stops cleanly
  const rawChunks = cleaned
    .split(/(?<=[。！？\n])/)
    .map((c) => c.trim())
    .filter(Boolean);
  const chunks = rawChunks.length > 0 ? rawChunks : [cleaned];

  const mySession = ++activeSessionId;
  activeSpeakingKey = key;
  notifyListeners();

  const speakNext = (index: number) => {
    if (mySession !== activeSessionId) return;
    if (index >= chunks.length) {
      if (mySession === activeSessionId) {
        activeSpeakingKey = null;
        notifyListeners();
      }
      return;
    }

    const utter = new SpeechSynthesisUtterance(chunks[index]);
    utter.lang = "ja-JP";
    utter.rate = rate;
    utter.onend = () => {
      if (mySession !== activeSessionId) return;
      speakNext(index + 1);
    };
    utter.onerror = () => {
      if (mySession === activeSessionId) {
        activeSpeakingKey = null;
        notifyListeners();
      }
    };

    try {
      window.speechSynthesis.speak(utter);
    } catch {
      if (mySession === activeSessionId) {
        activeSpeakingKey = null;
        notifyListeners();
      }
    }
  };

  // Slight micro-delay after cancel() prevents Chrome/Safari from dropping the new utterance
  setTimeout(() => {
    if (mySession === activeSessionId) {
      speakNext(0);
    }
  }, 40);
}

export function useJapaneseTTS() {
  const [speakingKey, setSpeakingKey] = useState<string | null>(activeSpeakingKey);

  useEffect(() => {
    listeners.add(setSpeakingKey);
    return () => {
      listeners.delete(setSpeakingKey);
      stopJapaneseTTS();
    };
  }, []);

  const speakOrStop = useCallback((text: string, key = "default", rate = 0.94) => {
    speakJapaneseTTS(text, key, rate);
  }, []);

  const stop = useCallback(() => {
    stopJapaneseTTS();
  }, []);

  return {
    speakingKey,
    isSpeaking: speakingKey !== null,
    speakOrStop,
    stop,
  };
}
