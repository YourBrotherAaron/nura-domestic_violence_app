// Record · One entry, with how it is protected
import { useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ProtectionCard, TabScreen } from '@/nura/components';
import { Card, Chip, Content, Icon, Muted, Placeholder, SectionLabel, SkeletonLine, TopBar } from '@/nura/components/ui';
import { back } from '@/nura/navigation';
import { entryWhen } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';

export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries } = useNura();
  const entry = entries.find((e) => e.id === id) ?? entries[0];

  if (!entry) return null;

  return (
    <TabScreen tab="Record">
      {/* The Back pill, like the other screens below a tab: more contrast than a bare arrow */}
      <TopBar title="Your record" onBack={back} pill />
      <Content>
        <View className="flex-row flex-wrap items-center gap-2">
          <Chip>Saved</Chip>
          <Muted>
            {entry.incident ?? 'Not grouped yet'} · {entryWhen(entry)}
          </Muted>
        </View>

        {entry.kind === 'voice' && (
          <>
            <View className="w-full flex-row items-center gap-3 rounded-2xl border border-nura-on-surface bg-nura-surface p-3">
              {/* Play: an outlined action like Pause on the voice note screen. TODO: real audio player (expo-audio) */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Play"
                className="h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-nura-action-ink bg-nura-surface">
                <Icon name="play-arrow" size={22} role="actionInk" />
              </Pressable>
              <View className="h-[5px] flex-1 rounded-full bg-nura-container" />
              <Text className="font-manrope text-[11px] text-nura-on-surface-var">3:12</Text>
            </View>
            <Card>
              <SectionLabel>What was said</SectionLabel>
              <SkeletonLine width="100%" />
              <SkeletonLine width="100%" />
              <SkeletonLine width="50%" />
              <Muted>Written automatically, so it may not be perfect.</Muted>
            </Card>
          </>
        )}
        {entry.kind === 'photo' && <Placeholder label="Photo · 2 items" className="h-[140px] w-full" />}
        {entry.kind === 'note' && (
          <Card>
            <SectionLabel>Your note</SectionLabel>
            <SkeletonLine width="100%" />
            <SkeletonLine width="90%" />
            <SkeletonLine width="60%" />
          </Card>
        )}

        <ProtectionCard entry={entry} />
      </Content>
    </TabScreen>
  );
}
