// Practice · Hold the progress bar in the cover app for 3 seconds (the hidden recording)
//
// Like the tap practice: the real cover app with a practice strip on top, and the hold works
// exactly like the real one (the same ring, the same 3 s, the same buzz). Nothing is recorded here.
//   Round 1, guided: a tooltip points at the ring, says "Keep holding…" while the finger is down,
//            and says what went wrong when it lets go too early.
//   Round 2, "Now without help": no tips, no halo, nothing that reacts to a miss.
import { useRef } from 'react';
import { View } from 'react-native';

import { CoverAppHome, PracticeResult, PracticeStrip, PracticeTip } from '@/nura/components';
import { Screen } from '@/nura/components/ui';
import { usePractice } from '@/nura/hooks/usePractice';
import { back } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';

type Tip = 'hint' | 'holding' | 'short' | 'elsewhere';

const TIPS: Record<Tip, string> = {
  hint: 'Hold the progress bar for 3 seconds',
  holding: 'Keep holding…',
  short: 'Hold it a bit longer: 3 seconds',
  elsewhere: 'Hold the progress bar, here',
};

export default function PracticeHoldScreen() {
  const { coverApp, markPracticed } = useNura();
  const holding = useRef(false);
  const practice = usePractice<Tip>({ hint: 'hint', busy: () => holding.current, onFirstSuccess: () => markPracticed('hold') });

  const pulse = practice.tip === 'hint' || practice.tip === 'short' || practice.tip === 'elsewhere';

  return (
    <Screen bottomSafeArea={practice.phase !== 'play'}>
      <PracticeStrip round={practice.phase === 'play' ? practice.round : null} onBack={back} />
      {practice.phase === 'play' ? (
        <View className="flex-1">
          <CoverAppHome
            name={coverApp}
            // a short press is a tap: it is handled as letting go too early, below
            onRingPress={() => {}}
            onRingPressIn={() => {
              if (practice.isDone()) return;
              holding.current = true;
              practice.setTip('holding');
            }}
            onRingPressOut={() => {
              if (practice.isDone() || !holding.current) return;
              holding.current = false;
              practice.setTip('short');
            }}
            onRingLongPress={() => {
              holding.current = false;
              practice.succeed();
            }}
            onTouchElsewhere={() => !practice.isDone() && practice.setTip('elsewhere')}
            ringOverlay={<PracticeTip text={practice.tip && TIPS[practice.tip]} pulse={pulse} />}
          />
        </View>
      ) : (
        <PracticeResult
          phase={practice.phase}
          texts={{
            nice: 'Holding the progress bar for 3 seconds starts a recording in secret. It is waiting for you the next time you open Nura.',
            next: `This time it looks like the real thing: no tips. Hold the progress bar in ${coverApp} for 3 seconds.`,
            done: `Whenever you're in ${coverApp}, hold the progress bar for 3 seconds to record in secret. Stop it in Nura when you're safe.`,
          }}
          onNext={() => practice.setPhase('next')}
          onTry={practice.startRound2}
          onExit={back}
        />
      )}
    </Screen>
  );
}
