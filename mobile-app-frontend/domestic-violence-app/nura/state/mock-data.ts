/**
 * Demo content, the same as in the clickable prototype.
 * Replace with data from services/api.ts once the backend is connected.
 */
import type { HabitColor } from '@/nura/theme/schemes';

export type EntryKind = 'voice' | 'note' | 'photo';

export type Entry = {
  id: string;
  kind: EntryKind;
  day: string;
  time: string;
  /** extra info shown after the time, e.g. "3 min" */
  extra?: string;
  /** the incident this entry is linked to, or null when not grouped yet.
   *  Never call it an "incident" or "event" on screen: both confused people in testing. */
  incident: string | null;
};

export const ENTRY_KIND_LABEL: Record<EntryKind, string> = {
  voice: 'Voice note',
  note: 'Written note',
  photo: 'Photo, 2 items',
};

export const INCIDENTS = ['Kitchen · Tue 6 Oct', 'Hallway · Mon 28 Sep'] as const;

export const DEMO_ENTRIES: Entry[] = [
  { id: '4', kind: 'voice', day: 'Yesterday', time: '22:40', extra: '3 min', incident: INCIDENTS[0] },
  { id: '3', kind: 'note', day: 'Sat 10 Oct', time: '19:12', incident: INCIDENTS[0] },
  { id: '2', kind: 'photo', day: 'Sat 10 Oct', time: '19:05', incident: INCIDENTS[1] },
  { id: '1', kind: 'note', day: 'Thu 1 Oct', time: '20:03', incident: null },
];

/** 'Tue 13 Oct, 21:14', for the note's date and the Saved screen. */
export const formatNow = () =>
  new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** 'Added Sat 10 Oct, 19:12'. "Added", because the date above a group is when it happened, not when it was saved. */
export const entryWhen = (e: Entry) => {
  const day = e.day === 'Today' || e.day === 'Yesterday' ? e.day.toLowerCase() : e.day;
  return `Added ${day}, ${e.time}${e.extra ? ` · ${e.extra}` : ''}`;
};

/** Everyday apps Nura can disguise itself as. */
export const COVER_APPS = [
  { name: 'Bloom', sub: 'Habit tracker' },
  { name: 'Journal', sub: 'Notes' },
  { name: 'Coffee Tracker', sub: 'Daily log' },
  { name: 'Fitness', sub: 'Workouts' },
] as const;

/** A habit in the cover app. `color` is only picked, and shown, in cover design B. */
export type Habit = {
  name: string;
  repeat: string;
  icon: 'light-mode' | 'water-drop' | 'directions-run' | 'book' | 'edit' | 'favorite' | 'eco' | 'local-cafe' | 'bedtime' | 'music-note';
  color?: HabitColor;
  done: boolean;
};

export const HABITS: Habit[] = [
  { name: 'Morning meditation', repeat: 'Every day', icon: 'light-mode', done: true },
  { name: 'Drink 8 glasses of water', repeat: 'Every day', icon: 'water-drop', done: true },
  { name: '30 min walk', repeat: 'Every day', icon: 'directions-run', done: true },
  { name: 'Read 20 pages', repeat: 'Every day', icon: 'book', done: true },
  { name: 'Evening journal', repeat: 'Every day', icon: 'edit', done: false },
  { name: 'Stretch routine', repeat: 'Mon, Wed, Fri', icon: 'favorite', done: false },
];

/** `kind` is the heading the place sits under, `icon` (Material icon) shows what kind of help it is. */
export type Resource = {
  title: string;
  sub: string;
  action: string;
  kind: string;
  icon: 'call' | 'groups' | 'local-police' | 'menu-book';
};

export const RESOURCES: Resource[] = [
  { title: 'Veilig Thuis', sub: 'Advice and reporting', action: 'Call', kind: 'Mental help', icon: 'call' },
  { title: 'NEST / Lumens', sub: 'Support in Eindhoven', action: 'Open', kind: 'Mental help', icon: 'groups' },
  { title: 'Police', sub: 'Reporting abuse', action: 'Open', kind: 'Legal help', icon: 'local-police' },
  { title: 'Your rights', sub: 'Plain-language guide', action: 'Read', kind: 'Legal help', icon: 'menu-book' },
];

/**
 * The two gestures in the cover app, described the same way in setup, Settings and the practices.
 *  way in            tap the progress ring 3 times within 3 seconds -> opens Nura
 *  hidden recording  hold the progress ring for 3 seconds            -> records in secret
 */
export const WAY_IN = {
  title: 'Press the progress bar',
  text: (cover: string) => `Press the progress bar in ${cover} 3 times`,
};
export const HIDDEN_REC = {
  title: 'Hold the progress bar',
  text: (cover: string) => `Hold the progress bar in ${cover} for 3 seconds to record in secret`,
};
/** How long the progress ring has to be held to start a hidden recording. */
export const REC_HOLD_MS = 3000;

export const NOT_IN_DEMO = 'Not part of this demo yet';
