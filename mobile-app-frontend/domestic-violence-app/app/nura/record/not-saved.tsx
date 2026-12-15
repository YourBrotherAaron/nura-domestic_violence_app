// Record · Upload failed (offline)
import { useLocalSearchParams } from 'expo-router';

import { StatusMessage } from '@/nura/components';
import { startFresh, swap } from '@/nura/navigation';
import { ENTRY_KIND_LABEL, type EntryKind } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';

const WORD: Record<EntryKind, string> = { voice: 'recording', photo: 'photo', note: 'note' };

export default function NotSavedScreen() {
  const { kind = 'note', seconds = '0' } = useLocalSearchParams<{ kind?: EntryKind; seconds?: string }>();
  const { addEntry } = useNura();

  return (
    <StatusMessage
      icon="cloud-off"
      topTitle={kind === 'photo' ? 'Photo or video' : ENTRY_KIND_LABEL[kind]}
      title="Not saved yet"
      text={`There is no connection. Your ${WORD[kind]} is kept on this phone until it can be saved.`}
      primary="Try again"
      secondary="Keep it for later"
      onPrimary={() => {
        addEntry(kind, Number(seconds));
        swap('saved', { kind });
      }}
      onSecondary={() => startFresh('home')}
    />
  );
}
