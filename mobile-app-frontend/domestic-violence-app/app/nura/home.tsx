// Tab · Home: status, the 2 most recent entries, and the 3 ways to add something
import { Text } from 'react-native';

import { AddEntryActions, EntryRow, SummaryCard, TabScreen } from '@/nura/components';
import { Content, Dock, ListGroup, Muted, SectionLabel } from '@/nura/components/ui';
import { useNura } from '@/nura/state/NuraProvider';

export default function HomeScreen() {
  const { entries } = useNura();
  const last = entries[0];
  const lastLabel = last
    ? ` · last one ${last.day === 'Today' || last.day === 'Yesterday' ? last.day.toLowerCase() : last.day} ${last.time}`
    : '';

  return (
    <TabScreen tab="Home">
      {/* No visible title: the nav already shows Home, and the card is a stronger start. Kept for screen readers. */}
      <Text accessibilityRole="header" className="absolute h-px w-px opacity-0">
        Home
      </Text>
      <Content aboveDock>
        <SummaryCard
          title="All safe and saved"
          line="Safely saved online, not on this phone"
          sub={`${entries.length} entries${lastLabel}`}
        />
        <SectionLabel>Recent</SectionLabel>
        {entries.length === 0 ? (
          <Muted className="py-2 text-[13px]">Nothing yet.</Muted>
        ) : (
          <ListGroup>
            {entries.slice(0, 2).map((e) => (
              <EntryRow key={e.id} entry={e} />
            ))}
          </ListGroup>
        )}
      </Content>
      {/* The capture buttons are the main reason to open the app, so they stay put above the nav. */}
      <Dock>
        <AddEntryActions />
      </Dock>
    </TabScreen>
  );
}
