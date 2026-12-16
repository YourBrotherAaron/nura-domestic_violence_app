import { useCallback, useEffect, useRef } from 'react';

/** All 3 taps have to land within this many milliseconds. */
export const TRIPLE_TAP_WINDOW = 3000;

/**
 * Secret "tap 3 times" gesture used to open Nura from the cover app.
 * Returns `{ tap, reset }`: `onTriple` fires on the 3rd tap within the window, `reset` starts the
 * count over (the cover app does that after a hold).
 * `onProgress` gets 1 or 2 after the first taps (for practice tips),
 * `onTooSlow` fires when the window runs out after a first tap.
 */
export function useTripleTap({
  onTriple,
  onProgress,
  onTooSlow,
}: {
  onTriple: () => void;
  onProgress?: (count: 1 | 2) => void;
  onTooSlow?: () => void;
}) {
  const state = useRef({ count: 0, timer: null as ReturnType<typeof setTimeout> | null });
  const handlers = useRef({ onTriple, onProgress, onTooSlow });
  useEffect(() => {
    handlers.current = { onTriple, onProgress, onTooSlow };
  });

  useEffect(() => {
    const s = state.current;
    return () => {
      if (s.timer) clearTimeout(s.timer);
    };
  }, []);

  const reset = useCallback(() => {
    const s = state.current;
    if (s.timer) clearTimeout(s.timer);
    s.count = 0;
  }, []);

  const tap = useCallback(() => {
    const s = state.current;
    s.count += 1;
    if (s.count === 1) {
      s.timer = setTimeout(() => {
        s.count = 0;
        handlers.current.onTooSlow?.();
      }, TRIPLE_TAP_WINDOW);
    }
    if (s.count >= 3) {
      if (s.timer) clearTimeout(s.timer);
      s.count = 0;
      handlers.current.onTriple();
      return;
    }
    handlers.current.onProgress?.(s.count as 1 | 2);
  }, []);

  return { tap, reset };
}
