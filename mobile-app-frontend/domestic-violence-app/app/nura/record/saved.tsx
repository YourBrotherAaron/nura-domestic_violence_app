// Record · Saved confirmation
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { TabScreen } from '@/nura/components';
import { Button, CloudDone, Content, Spacer } from '@/nura/components/ui';
import { startFresh, swap, type RouteName } from '@/nura/navigation';
import { formatNow, type EntryKind } from '@/nura/state/mock-data';

const RECORD_ROUTE: Record<EntryKind, RouteName> = { note: 'note', voice: 'voice', photo: 'camera' };

export default function SavedScreen() {
  const { kind = 'note' } = useLocalSearchParams<{ kind?: EntryKind }>();
  const [savedAt] = useState(formatNow);

  return (
    <TabScreen tab="Home">
      {/* No top bar title: the big "Saved" below says it already, and is the screen's heading. */}
      <Content center>
        <Spacer />
        {/* The same cloud as Home: saved online, not only on this phone. */}
        <CloudDone />
        <Text accessibilityRole="header" className="font-manrope-bold text-[26px] text-nura-on-surface">
          Saved
        </Text>
        <Text className="w-[240px] text-center font-manrope text-[13px] text-nura-on-surface-var">
          {savedAt}. Saved online, encrypted. You can find it under Record.
        </Text>
        <Spacer />
        {/* Add another reopens the same kind of capture */}
        <Button onPress={() => swap(RECORD_ROUTE[kind] ?? 'note')}>Add another</Button>
        <Button variant="secondary" onPress={() => startFresh('home')}>
          Done
        </Button>
      </Content>
    </TabScreen>
  );
}
