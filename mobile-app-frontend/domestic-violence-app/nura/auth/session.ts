/**
 * Signing in, staying signed in and signing out (decision 2 in the to-do document).
 *
 * Someone recording evidence must never meet a login screen, so:
 *  - the refresh token (valid 180 days, renewed on every use) is kept in secure storage, so the
 *    app stays signed in after it is closed;
 *  - the short access token lives only in memory and is renewed in the background;
 *  - opening the app never waits for the internet: with a stored refresh token the app counts as
 *    signed in straight away, and a token is only fetched when a request needs one.
 * The app is signed out only when the person signs out, or when the server says the refresh token
 * is no longer valid (expired after 180 days unused, or this phone was signed out elsewhere).
 */
import { Platform } from 'react-native';

import {
  ApiError,
  login as apiLogin,
  logout as apiLogout,
  refreshSession,
  register as apiRegister,
  setTokenProvider,
  type TokenResponse,
} from '@/services/api';
import { KEYS, readValue, writeValue } from './secureStore';

export type AuthStatus = 'loading' | 'signedIn' | 'signedOut';
/** `failed` = the server said no (always shown with the same neutral words), `offline` = no answer */
export type AuthResult = 'ok' | 'failed' | 'offline';

/** Renew the access token this long before it runs out. */
const EARLY_MS = 60_000;

const DEVICE_NAME = Platform.OS === 'ios' ? 'iPhone' : Platform.OS === 'android' ? 'Android phone' : 'Web preview';

let status: AuthStatus = 'loading';
let accessToken: string | null = null;
let accessExpiresAt = 0;
let refreshToken: string | null = null;
let refreshing: Promise<string | null> | null = null;
const listeners = new Set<() => void>();

function setStatus(next: AuthStatus) {
  if (status === next) return;
  status = next;
  listeners.forEach((l) => l());
}

export const getStatus = () => status;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function keep(tokens: TokenResponse) {
  accessToken = tokens.access_token;
  accessExpiresAt = Date.now() + (tokens.expires_in ?? 30 * 60) * 1000;
  // An older backend sends no refresh token: the session then lasts as long as the access token.
  if (tokens.refresh_token) {
    refreshToken = tokens.refresh_token;
    await writeValue(KEYS.refreshToken, refreshToken);
  }
}

async function forget() {
  accessToken = null;
  accessExpiresAt = 0;
  refreshToken = null;
  await writeValue(KEYS.refreshToken, null);
}

/** Reads the stored session once, when the app starts. No network needed. */
export async function restore() {
  refreshToken = await readValue(KEYS.refreshToken);
  setStatus(refreshToken ? 'signedIn' : 'signedOut');
}

/**
 * A valid access token for an API call, renewed when it is (nearly) expired or when `force` is set.
 * Several calls at once share one renewal.
 */
export async function getAccessToken(force = false): Promise<string | null> {
  if (!force && accessToken && accessExpiresAt - EARLY_MS > Date.now()) return accessToken;
  if (!refreshToken) return accessToken;
  if (!refreshing) {
    const used = refreshToken;
    refreshing = refreshSession(used)
      .then(async (tokens) => {
        await keep(tokens);
        return accessToken;
      })
      .catch(async (error) => {
        if (error instanceof ApiError && error.status === 401 && refreshToken === used) {
          // The server no longer knows this session: expired, or signed out from another device.
          await forget();
          setStatus('signedOut');
          return null;
        }
        // Offline or a server hiccup: keep the session and try again on the next request.
        return accessToken;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

setTokenProvider(getAccessToken);

const resultOf = (error: unknown): AuthResult =>
  error instanceof ApiError && error.status !== 0 ? 'failed' : 'offline';

export async function signIn(email: string, password: string): Promise<AuthResult> {
  try {
    await keep(await apiLogin({ email: email.trim(), password, device_name: DEVICE_NAME }));
    setStatus('signedIn');
    return 'ok';
  } catch (error) {
    return resultOf(error);
  }
}

export async function register(firstName: string, lastName: string, email: string, password: string): Promise<AuthResult> {
  try {
    await apiRegister({ first_name: firstName.trim(), last_name: lastName.trim(), email: email.trim(), password });
  } catch (error) {
    return resultOf(error);
  }
  return signIn(email, password);
}

/** Signs this phone out, here and on the server (the server part is skipped when offline). */
export async function signOut() {
  const used = refreshToken;
  await forget();
  setStatus('signedOut');
  if (used) await apiLogout(used).catch(() => {});
}
