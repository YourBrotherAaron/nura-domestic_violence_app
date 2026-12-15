// Hidden · The cover app (what anyone sees after Hide)
//   tap the progress ring 3 times within 3 s  -> back into Nura (or the recording, if one is running)
//   hold the progress ring for 3 s             -> starts a hidden voice recording
import * as Haptics from 'expo-haptics';

import { CoverAppHome } from '@/nura/components';
import { Screen } from '@/nura/components/ui';
import { useTripleTap } from '@/nura/hooks/useTripleTap';
import { startFresh } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';

export default function CoverAppScreen() {
  const { coverApp, recording, startRecording } = useNura();
  const taps = useTripleTap({ onTriple: () => startFresh(recording ? 'voice' : 'home') });

  const startHiddenRecording = () => {
    // A hold also starts the tap count over, so the taps around it never add up to opening Nura by accident.
    taps.reset();
    // A short buzz is the only sign the recording started.
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    startRecording(true);
  };

  return (
    <Screen bottomSafeArea={false}>
      <CoverAppHome
        name={coverApp}
        onRingPress={taps.tap}
        onRingLongPress={startHiddenRecording}
      />
    </Screen>
  );
}
