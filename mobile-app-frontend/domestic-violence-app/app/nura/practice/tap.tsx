// Practice · Tap the progress bar in the cover app 3 times (the way into Nura)
//
// The real cover app with a practice strip on top, but a separate screen on purpose: the real one
// must never show tips or the word Nura, because anyone holding the phone would see them.
// The taps count the same way as the real thing: 3 taps within 3 s of the first, else it starts over.
//   Round 1, guided: a tooltip points at the ring, counts the taps and says what went wrong.
//   Round 2, "Now without help": no tips, no halo, nothing that reacts to a miss.
import { useRef } from 'react';
import { View } from 'react-native';

import { CoverAppHome, PracticeResult, PracticeStrip, PracticeTip } from '@/nura/components';
import { Screen } from '@/nura/components/ui';
import { usePractice } from '@/nura/hooks/usePractice';
import { useTripleTap } from '@/nura/hooks/useTripleTap';
import { back } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';

type Tip = 'hint' | 'one' | 'two' | 'slow' | 'elsewhere';

const TIPS: Record<Tip, string> = {
  hint: 'Tap the progress bar 3 times',
  one: '1 of 3, keep going',
  two: '2 of 3, one more',
  slow: 'A bit quicker: 3 taps within 3 seconds',
  elsewhere: 'Tap the progress bar, here',
};

export default function PracticeTapScreen() {
  const { coverApp, markPracticed } = useNura();
  const count = useRef(0);
  const practice = usePractice<Tip>({ hint: 'hint', busy: () => count.current > 0, onFirstSuccess: () => markPracticed('tap') });

  const taps = useTripleTap({
    onTriple: () => {
      count.current = 0;
      practice.succeed();
    },
    onProgress: (n) => {
      count.current = n;
      practice.setTip(n === 1 ? 'one' : 'two');
    },
    onTooSlow: () => {
      count.current = 0;
      practice.setTip('slow');
    },
  });

  const pulse = practice.tip === 'hint' || practice.tip === 'slow' || practice.tip === 'elsewhere';

  return (
    <Screen bottomSafeArea={practice.phase !== 'play'}>
      <PracticeStrip round={practice.phase === 'play' ? practice.round : null} onBack={back} />
      {practice.phase === 'play' ? (
        <View className="flex-1">
          <CoverAppHome
            name={coverApp}
            onRingPress={() => !practice.isDone() && taps.tap()}
            onTouchElsewhere={() => !practice.isDone() && practice.setTip('elsewhere')}
            ringOverlay={<PracticeTip text={practice.tip && TIPS[practice.tip]} pulse={pulse} />}
          />
        </View>
      ) : (
        <PracticeResult
          phase={practice.phase}
          texts={{
            nice: 'Tapping the progress bar 3 times opens Nura.',
            next: `This time it looks like the real thing: no tips. Tap the progress bar in ${coverApp} 3 times.`,
            done: `Whenever you're in ${coverApp}, tap the progress bar 3 times to open Nura.`,
          }}
          onNext={() => practice.setPhase('next')}
          onTry={practice.startRound2}
          onExit={back}
        />
      )}
    </Screen>
  );
}
