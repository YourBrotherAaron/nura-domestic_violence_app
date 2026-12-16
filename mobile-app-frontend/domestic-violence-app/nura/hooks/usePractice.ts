import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';

import type { PracticePhase } from '@/nura/components/PracticeResult';

/** Round 1: no touch for this long -> show the hint. */
const HINT_AFTER_MS = 1500;
/** After the gesture works, a short pause before "That's it", so the last touch is seen to land. */
const DONE_DELAY_MS = 500;

/**
 * What the two practices (tap the progress bar, hold the progress bar) share.
 *
 * Round 1 is guided: the screen shows tips (`tip`), and the hint appears by itself when
 * nothing happens for a moment. Round 2, "Now without help", shows no tips at all, so it
 * works like the real thing: only Back and the round label stay.
 *
 * `busy()` tells the hint to wait (a tap count has started, or a finger is down).
 */
export function usePractice<Tip extends string>({
  hint,
  busy,
  onFirstSuccess,
}: {
  hint: Tip;
  busy: () => boolean;
  onFirstSuccess: () => void;
}) {
  const [round, setRound] = useState<1 | 2>(1);
  const [phase, setPhase] = useState<PracticePhase>('play');
  const [tip, setTipState] = useState<Tip | null>(null);
  const lastTouch = useRef(0);
  const done = useRef(false);
  const busyRef = useRef(busy);
  useEffect(() => {
    busyRef.current = busy;
  });

  // A new round: start clean, and in round 1 show the hint when nobody touches the ring.
  useEffect(() => {
    if (phase !== 'play') return;
    done.current = false;
    lastTouch.current = Date.now();
    if (round !== 1) return;
    const t = setInterval(() => {
      if (done.current || busyRef.current()) return;
      if (Date.now() - lastTouch.current > HINT_AFTER_MS) setTipState((cur) => cur ?? hint);
    }, 200);
    return () => clearInterval(t);
  }, [phase, round, hint]);

  return {
    round,
    phase,
    setPhase,
    /** the tip to show: always null in round 2 */
    tip: round === 1 ? tip : null,
    /** round 1 only: show a tip (and count this as a touch, so the hint waits) */
    setTip: (t: Tip | null) => {
      lastTouch.current = Date.now();
      if (round === 1) setTipState(t);
    },
    /** count a touch, so the hint waits */
    touch: () => {
      lastTouch.current = Date.now();
    },
    isDone: () => done.current,
    /** the gesture worked: buzz, then "That's it" (round 1) or "You're ready" (round 2) */
    succeed: () => {
      if (done.current) return;
      done.current = true;
      setTipState(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (round === 1) onFirstSuccess();
      setTimeout(() => setPhase(round === 1 ? 'nice' : 'done'), DONE_DELAY_MS);
    },
    startRound2: () => {
      setTipState(null);
      setRound(2);
      setPhase('play');
    },
  };
}
