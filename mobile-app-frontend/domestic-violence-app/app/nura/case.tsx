// Tab · Record ("Your record"): every entry, grouped per event (or an empty state)
// People see incidents as "events": the word "incident" was unclear in both test rounds.
import { Text, View } from 'react-native';

import { EntryRow, SummaryCard, TabScreen } from '@/nura/components';
import { Body, Button, Content, ListGroup, Muted, SkeletonLine, Spacer, TopBar } from '@/nura/components/ui';
import { startFresh } from '@/nura/navigation';
import type { Entry } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Groups entries by event in order of first appearance, with "Not grouped yet" last. */
function groupByEvent(entries: Entry[]) {
  const groups: [string | null, Entry[]][] = [];
  for (const e of entries) {
    const group = groups.find(([name]) => name === e.incident);
    if (group) group[1].push(e);
    else groups.push([e.incident, [e]]);
  }
  return groups.sort((a, b) => Number(a[0] === null) - Number(b[0] === null));
}

/** Before anything is added: the summary card and faint empty rows show where entries will go. */
function EmptyRecord() {
  return (
    <>
      {/* The cloud has no check yet: nothing is saved. It gets the check with the first entry. */}
      <SummaryCard empty title="0 entries" line="What you add will be safely saved online, not on this phone." />
      <Text className="font-manrope text-[13px] leading-5 text-nura-on-surface-var">
        {"Whenever you're ready, what you save will show up here, newest first."}
      </Text>
      {[1, 0.6, 0.3].map((opacity) => (
        <View
          key={opacity}
          style={{ opacity }}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="h-[58px] flex-row items-center gap-3 rounded-xl border border-dashed border-nura-outline-var px-3.5">
          <View className="h-5 w-5 rounded-md border border-dashed border-nura-outline-var" />
          <View className="gap-1.5">
            <SkeletonLine width={110} />
            <SkeletonLine width={70} />
          </View>
        </View>
      ))}
      <Spacer />
      <Button onPress={() => startFresh('home')}>Add the first entry</Button>
    </>
  );
}

export default function RecordScreen() {
  const { entries } = useNura();
  const events = new Set(entries.map((e) => e.incident).filter(Boolean)).size;

  return (
    <TabScreen tab="Record">
      <TopBar title="Your record" />
      <Content>
        {entries.length === 0 ? (
          <EmptyRecord />
        ) : (
          <>
            <SummaryCard
              title={`${plural(entries.length, 'entry', 'entries')} · ${plural(events, 'event', 'events')}`}
              line="Safely saved online, not on this phone"
              sub={`${plural(entries.length, 'entry', 'entries')} · since 1 Oct`}
            />
            {groupByEvent(entries).map(([event, items]) => (
              <View key={event ?? 'none'} className="gap-2.5">
                <View className="flex-row items-baseline justify-between">
                  <Body strong className="text-[12px]">
                    {event ?? 'Not grouped yet'}
                  </Body>
                  <Muted>{plural(items.length, 'entry', 'entries')}</Muted>
                </View>
                <ListGroup>
                  {items.map((e) => (
                    <EntryRow key={e.id} entry={e} />
                  ))}
                </ListGroup>
              </View>
            ))}
          </>
        )}
      </Content>
    </TabScreen>
  );
}
