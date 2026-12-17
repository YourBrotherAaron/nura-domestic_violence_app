/**
 * Every route in the Nura flow, in one place, plus the few navigation moves the
 * screens need. Screens call these helpers instead of hard-coding paths.
 *
 *  Setup:   welcome -> disguise -> way-in (+ both practices) -> permissions -> sign-in -> home
 *  Tabs:    Home | Saved | Resources | Settings   (+ Hide -> cover app)
 *  Add:     home -> note | voice | camera -> saved (or not-saved / mic-denied / camera-denied)
 *  Hidden:  cover app (tap ring 3x -> home, or the voice note while one is recording;
 *                      hold ring 3s -> hidden recording;
 *                      its Settings tab -> the cover app's own settings, never Nura's)
 */
import { router, type Href } from 'expo-router';

export const ROUTES = {
  welcome: '/nura',
  disguise: '/nura/setup/disguise',
  wayIn: '/nura/setup/way-in',
  permissions: '/nura/setup/permissions',
  signIn: '/nura/sign-in',

  home: '/nura/home',
  case: '/nura/case',
  resources: '/nura/resources',
  settings: '/nura/settings',
  hiddenBehind: '/nura/hidden-behind',

  note: '/nura/record/note',
  voice: '/nura/record/voice',
  camera: '/nura/record/camera',
  saved: '/nura/record/saved',
  notSaved: '/nura/record/not-saved',
  micDenied: '/nura/record/mic-denied',
  cameraDenied: '/nura/record/camera-denied',

  cover: '/nura/cover',
  coverSettings: '/nura/cover-settings',
  practiceTap: '/nura/practice/tap',
  practiceHold: '/nura/practice/hold',

  demo: '/nura/demo',
} as const;

export type RouteName = keyof typeof ROUTES;
// The Saved tab's screen is still called `case` in the code (app/nura/case.tsx).
export type Tab = 'Home' | 'Saved' | 'Resources' | 'Settings';

export const TAB_ROUTES: Record<Tab, RouteName> = {
  Home: 'home',
  Saved: 'case',
  Resources: 'resources',
  Settings: 'settings',
};

const href = (r: RouteName, params?: Record<string, string>) =>
  (params ? { pathname: ROUTES[r], params } : ROUTES[r]) as Href;

/** Open a screen on top of the current one (Back returns here). */
export const go = (r: RouteName, params?: Record<string, string>) => router.push(href(r, params));

/** Swap the current screen for another (Back skips the current one). */
export const swap = (r: RouteName, params?: Record<string, string>) => router.replace(href(r, params));

/** Back, or to Home when there is nothing to go back to. */
export const back = () => (router.canGoBack() ? router.back() : startFresh('home'));

// The /nura stack navigator, registered by app/nura/_layout.tsx. Acting on it directly
// keeps the layout (and so the app state) mounted, which dismissAll() + replace() does not.
type NuraStack = {
  getState: () => { index: number };
  popToTop: () => void;
  replace: (name: string) => void;
};
let nuraStack: NuraStack | null = null;
export const registerNuraStack = (navigation: NuraStack) => {
  nuraStack = navigation;
};

/** '/nura/record/saved' -> 'record/saved', '/nura' -> 'index' (the route name inside the stack) */
const routeName = (r: RouteName) => (ROUTES[r] === '/nura' ? 'index' : ROUTES[r].slice('/nura/'.length));

/** Clear the history and show this screen, like switching tabs in the prototype. */
export const startFresh = (r: RouteName) => {
  if (!nuraStack) return router.replace(href(r));
  // only pop inside this stack (canGoBack() would also count the screens under /nura)
  if (nuraStack.getState().index > 0) nuraStack.popToTop();
  nuraStack.replace(routeName(r));
};

// (typed as string until `expo start` regenerates the typed routes for app/nura)
export const entryHref = (id: string) => ({ pathname: '/nura/entry/[id]' as string, params: { id } }) as Href;
export const openEntry = (id: string) => router.push(entryHref(id));
