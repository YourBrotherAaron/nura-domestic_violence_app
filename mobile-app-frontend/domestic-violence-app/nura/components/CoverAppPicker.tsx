import { COVER_APPS } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';
import { Chip, ListRow, SectionLabel } from './ui';

/** The cover apps to choose from, used in setup and in Settings. A choice applies right away. */
export function CoverAppPicker() {
  const { coverApp, setCoverApp } = useNura();
  return (
    <>
      <SectionLabel>Choose how Nura looks on your phone</SectionLabel>
      {COVER_APPS.map((app) => {
        const chosen = coverApp === app.name;
        return (
          <ListRow
            key={app.name}
            leading="radio"
            accessibilityRole="radio"
            title={app.name}
            sub={app.sub}
            selected={chosen}
            onPress={() => setCoverApp(app.name)}
            trailing={chosen ? <Chip>Chosen</Chip> : undefined}
          />
        );
      })}
    </>
  );
}
