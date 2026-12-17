/**
 * App state for the Nura front-end (demo version, kept in memory).
 *
 * Screens only talk to this hook, never to each other. When the backend is ready,
 * swap the bodies of these functions for calls to services/api.ts and the screens
 * stay the same.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

import { useMicRecorder } from '@/nura/hooks/useMicRecorder';
import { DEMO_ENTRIES, HABITS, type Entry, type EntryKind, type Habit } from './mock-data';

/** Failures you can trigger from the demo panel to show the error screens. */
export type SimulatedFailure = 'off' | 'mic' | 'camera' | 'upload' | 'password';

type Recording = {
  /** milliseconds recorded before the last pause */
  bankedMs: number;
  /** when the current stretch started, null while paused */
  since: number | null;
  /** started from the cover app (hold the progress ring) */
  hidden: boolean;
};

type CoverSettings = { reminder: boolean; weeklySummary: boolean };

type NuraState = {
  entries: Entry[];
  addEntry: (kind: EntryKind, seconds?: number) => void;
  clearEntries: () => void;
  resetEntries: () => void;

  coverApp: string;
  setCoverApp: (name: string) => void;
  /** the cover app's habits, kept here so they are still there the next time it opens */
  habits: Habit[];
  toggleHabit: (index: number) => void;
  /** newest first, like the entries */
  addHabit: (habit: Habit) => void;
  clearHabitChecks: () => void;
  /** the cover app's own settings */
  coverSettings: CoverSettings;
  setCoverSettings: (change: Partial<CoverSettings>) => void;

  /** set once round 1 of a practice is done, so its setup card stays marked */
  practiced: { tap: boolean; hold: boolean };
  markPracticed: (which: 'tap' | 'hold') => void;

  simulate: SimulatedFailure;
  setSimulate: (f: SimulatedFailure) => void;
  /** returns true (once) when this failure was switched on, then switches it off */
  takeFailure: (f: Exclude<SimulatedFailure, 'off'>) => boolean;

  recording: Recording | null;
  /**
   * turns the microphone on; false when that did not work. `recording` is set once it really records.
   * `signal` is the buzz of the hidden recording.
   */
  startRecording: (hidden?: boolean, signal?: () => Promise<unknown>) => Promise<boolean>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  /** stops the microphone and returns the recorded length in seconds */
  stopRecording: () => number;

  toast: string | null;
  showToast: (text: string) => void;
};

const NuraContext = createContext<NuraState | null>(null);

/** Pass `now` from state when rendering, so the value updates on every tick. */
export const recordedSeconds = (r: Recording | null, now = Date.now()) =>
  r ? Math.floor((r.bankedMs + (r.since === null ? 0 : now - r.since)) / 1000) : 0;

const paused = (r: Recording | null): Recording | null =>
  r && r.since !== null ? { ...r, bankedMs: r.bankedMs + Date.now() - r.since, since: null } : r;
const resumed = (r: Recording | null): Recording | null => (r && r.since === null ? { ...r, since: Date.now() } : r);

const nowLabel = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export function NuraProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>(DEMO_ENTRIES);
  const [coverApp, setCoverApp] = useState('Bloom');
  const [habits, setHabits] = useState<Habit[]>(HABITS);
  const [coverSettings, setCoverSettings] = useState<CoverSettings>({ reminder: false, weeklySummary: false });
  const [practiced, setPracticed] = useState({ tap: false, hold: false });
  const [simulate, setSimulate] = useState<SimulatedFailure>('off');
  const [recording, setRecording] = useState<Recording | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addEntry = useCallback((kind: EntryKind, seconds = 0) => {
    setEntries((cur) => [
      {
        id: String(Date.now()),
        kind,
        day: 'Today',
        time: nowLabel(),
        extra: kind === 'voice' ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : undefined,
        incident: null,
      },
      ...cur,
    ]);
  }, []);

  const showToast = useCallback((text: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  }, []);

  const takeFailure = useCallback(
    (f: Exclude<SimulatedFailure, 'off'>) => {
      if (simulate !== f) return false;
      setSimulate('off');
      return true;
    },
    [simulate],
  );

  const { start, pause, resume, stop } = useMicRecorder();
  // True from the first request until Stop, so two quick starts never open the microphone twice.
  const micBusy = useRef(false);

  const startRecording = useCallback(
    async (hidden = false, signal?: () => Promise<unknown>) => {
      if (micBusy.current) return true;
      micBusy.current = true;
      const started = await start(signal);
      if (started) setRecording({ bankedMs: 0, since: Date.now(), hidden });
      else micBusy.current = false;
      return started;
    },
    [start],
  );
  const pauseRecording = useCallback(() => {
    pause();
    setRecording(paused);
  }, [pause]);
  const resumeRecording = useCallback(() => {
    resume();
    setRecording(resumed);
  }, [resume]);
  const stopRecording = useCallback(() => {
    const seconds = recordedSeconds(recording);
    setRecording(null);
    stop(); // a new start waits for this, see useMicRecorder
    micBusy.current = false;
    return seconds;
  }, [recording, stop]);

  // Phones pause the microphone while the app is in the background (or the screen is locked) and
  // expo-audio resumes it after. The timer does the same, so it never counts time that was not recorded.
  const pausedByPhone = useRef(false);
  const running = recording !== null && recording.since !== null;
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background' && running) {
        pausedByPhone.current = true;
        setRecording(paused);
      } else if (s === 'active' && pausedByPhone.current) {
        pausedByPhone.current = false;
        setRecording(resumed);
      }
    });
    return () => sub.remove();
  }, [running]);

  const value = useMemo<NuraState>(
    () => ({
      entries,
      addEntry,
      clearEntries: () => setEntries([]),
      resetEntries: () => setEntries(DEMO_ENTRIES),
      coverApp,
      setCoverApp,
      habits,
      toggleHabit: (index) => setHabits((cur) => cur.map((h, i) => (i === index ? { ...h, done: !h.done } : h))),
      addHabit: (habit) => setHabits((cur) => [habit, ...cur]),
      clearHabitChecks: () => setHabits((cur) => cur.map((h) => ({ ...h, done: false }))),
      coverSettings,
      setCoverSettings: (change) => setCoverSettings((cur) => ({ ...cur, ...change })),
      practiced,
      markPracticed: (which) => setPracticed((p) => ({ ...p, [which]: true })),
      simulate,
      setSimulate,
      takeFailure,
      recording,
      startRecording,
      pauseRecording,
      resumeRecording,
      stopRecording,
      toast,
      showToast,
    }),
    [entries, addEntry, coverApp, habits, coverSettings, practiced, simulate, takeFailure, recording, startRecording, pauseRecording, resumeRecording, stopRecording, toast, showToast],
  );

  return <NuraContext.Provider value={value}>{children}</NuraContext.Provider>;
}

export function useNura() {
  const ctx = useContext(NuraContext);
  if (!ctx) throw new Error('useNura must be used inside <NuraProvider>');
  return ctx;
}
