import { requestRecordingPermissionsAsync } from 'expo-audio';
import { Camera } from 'expo-camera';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';

export type PermissionKind = 'mic' | 'camera';

/**
 *  ask      not allowed yet, the phone can still show its pop-up
 *  granted  allowed
 *  blocked  refused, and the phone will not ask again: only its settings can change it
 */
export type PermissionState = 'ask' | 'granted' | 'blocked';

type Response = { granted: boolean; status: string; canAskAgain: boolean };

const toState = (r: Response): PermissionState => {
  if (r.granted) return 'granted';
  // browsers always report canAskAgain, also when they will not ask again
  const final = Platform.OS === 'web' ? r.status === 'denied' : !r.canAskAgain;
  return final ? 'blocked' : 'ask';
};

/**
 * Looks, and never shows a pop-up, so it is safe to call from the cover app.
 * The microphone is checked through expo-camera on purpose: on web, expo-audio's own check
 * (getRecordingPermissionsAsync) shows the pop-up when nothing was chosen yet.
 */
export async function checkPermission(kind: PermissionKind): Promise<PermissionState> {
  try {
    return toState(await (kind === 'mic' ? Camera.getMicrophonePermissionsAsync() : Camera.getCameraPermissionsAsync()));
  } catch {
    return 'ask';
  }
}

/** Shows the phone's own pop-up when it still can. Never call this from the cover app. */
export async function askPermission(kind: PermissionKind): Promise<PermissionState> {
  try {
    return toState(await (kind === 'mic' ? requestRecordingPermissionsAsync() : Camera.requestCameraPermissionsAsync()));
  } catch {
    return 'blocked';
  }
}

/** One permission for a screen. Looks again when the person comes back from the phone's settings. */
export function usePermission(kind: PermissionKind) {
  // null until the first check is done
  const [state, setState] = useState<PermissionState | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = () => checkPermission(kind).then((s) => active && setState(s));
    refresh();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => {
      active = false;
      sub.remove();
    };
  }, [kind]);

  // A browser has no settings page the app can open, so there the button just tries again.
  const opensSettings = state === 'blocked' && Platform.OS !== 'web';

  /** Asks, or opens the phone's settings when asking is no longer possible. True when allowed. */
  const allow = useCallback(async () => {
    if (opensSettings) {
      await Linking.openSettings().catch(() => {});
      return false;
    }
    const next = await askPermission(kind);
    setState(next);
    return next === 'granted';
  }, [kind, opensSettings]);

  return { state, allow, opensSettings };
}

/** What to do about a blocked permission, in words. */
export const BLOCKED_TEXT =
  Platform.OS === 'web' ? "Blocked. Allow it in your browser's site settings." : "Turned off. Allow it in your phone's settings.";
