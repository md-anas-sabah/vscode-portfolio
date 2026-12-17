"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type SoundKind = "click" | "toggle" | "success";

interface PreferencesContextValue {
  sound: boolean;
  haptics: boolean;
  pet: boolean;
  toggleSound: () => void;
  toggleHaptics: () => void;
  togglePet: () => void;
  playSound: (kind?: SoundKind) => void;
  haptic: (pattern?: number | number[]) => void;
}

const STORAGE_KEY = "anas-portfolio-preferences";

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

let audioContext: AudioContext | null = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioContext) audioContext = new Ctor();
  return audioContext;
}

function tone(freq: number, duration: number, delay = 0, gainValue = 0.035) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + delay;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [sound, setSound] = useState(false);
  const [haptics, setHaptics] = useState(false);
  const [pet, setPet] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const soundRef = useRef(sound);
  const hapticsRef = useRef(haptics);

  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);
  useEffect(() => {
    hapticsRef.current = haptics;
  }, [haptics]);

  // Load persisted preferences once on the client.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          sound: boolean;
          haptics: boolean;
          pet: boolean;
        }>;
        if (parsed.sound) setSound(true);
        if (parsed.haptics) setHaptics(true);
        if (parsed.pet === false) setPet(false);
      }
    } catch {
      // Ignore malformed storage.
    }
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ sound, haptics, pet }));
    } catch {
      // Storage may be unavailable (private mode).
    }
  }, [sound, haptics, pet, loaded]);

  const playSound = useCallback((kind: SoundKind = "click") => {
    if (!soundRef.current) return;
    if (kind === "click") tone(660, 0.045, 0, 0.025);
    if (kind === "toggle") {
      tone(520, 0.06, 0, 0.03);
      tone(780, 0.08, 0.055, 0.028);
    }
    if (kind === "success") {
      tone(523, 0.09, 0, 0.03);
      tone(659, 0.09, 0.08, 0.03);
      tone(784, 0.14, 0.16, 0.03);
    }
  }, []);

  const haptic = useCallback((pattern: number | number[] = 8) => {
    if (!hapticsRef.current) return;
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  }, []);

  // UI click sounds + haptics, only after the user has opted in.
  useEffect(() => {
    if (!sound && !haptics) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const control = target?.closest?.(
        "button, a, [role='button'], [role='menuitem'], [role='option'], summary",
      );
      if (!control) return;
      if (
        control instanceof HTMLButtonElement &&
        control.disabled
      ) {
        return;
      }
      if (control.getAttribute("aria-disabled") === "true") return;
      if (sound) tone(660, 0.04, 0, 0.022);
      if (haptics && typeof navigator.vibrate === "function") navigator.vibrate(6);
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [sound, haptics]);

  const toggleSound = useCallback(() => {
    setSound((prev) => {
      const next = !prev;
      soundRef.current = next;
      if (next) {
        // Explicit gesture: play a short confirmation chime.
        tone(660, 0.05, 0, 0.03);
        tone(880, 0.08, 0.06, 0.028);
      }
      return next;
    });
  }, []);

  const toggleHaptics = useCallback(() => {
    setHaptics((prev) => {
      const next = !prev;
      hapticsRef.current = next;
      if (next && typeof navigator.vibrate === "function") navigator.vibrate([8, 40, 8]);
      return next;
    });
  }, []);

  const togglePet = useCallback(() => setPet((prev) => !prev), []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      sound,
      haptics,
      pet,
      toggleSound,
      toggleHaptics,
      togglePet,
      playSound,
      haptic,
    }),
    [sound, haptics, pet, toggleSound, toggleHaptics, togglePet, playSound, haptic],
  );

  return (
    <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return context;
}
