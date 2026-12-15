import { openEntry } from '@/nura/navigation';
import { ENTRY_KIND_LABEL, entryWhen, type Entry } from '@/nura/state/mock-data';
import { View } from 'react-native';

import { Chevron, Chip, ENTRY_ICONS, ListRow } from './ui';

/**
 * A saved entry in Home's "Recent" list and on Record. Opens the entry details.
 * It starts with the same icon as the button that made this kind of entry; the arrow says the
 * row opens something (in a group card the row has no card of its own to look tappable).
 */
export function EntryRow({ entry }: { entry: Entry }) {
  return (
    <ListRow
      leading={{ icon: ENTRY_ICONS[entry.kind] }}
      title={ENTRY_KIND_LABEL[entry.kind]}
      sub={entryWhen(entry)}
      trailing={
        <View className="flex-row items-center gap-2.5">
          <Chip>Saved</Chip>
          <Chevron />
        </View>
      }
      onPress={() => openEntry(entry.id)}
    />
  );
}
