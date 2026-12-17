// Hidden · The cover app's own Settings: ordinary options for a habit tracker.
// Anyone holding the phone can open this, so it never mentions Nura and never links to it
// (Development only shows while developing, never in a built app). Back goes
// to the cover app on purpose instead of through back(), which falls back to Nura's Home.
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from 'react-native';

import { CoverTabs } from '@/nura/components';
import { useNavLayout } from '@/nura/components/GlassTabs';
import { Chevron, Chip, Content, ListGroup, ListRow, OverlayRoom, SectionLabel, Switch, TopBar } from '@/nura/components/ui';
import { go, startFresh } from '@/nura/navigation';
import { NOT_IN_DEMO } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';

export default function CoverSettingsScreen() {
  const { coverApp, coverSettings, setCoverSettings, clearHabitChecks, showToast } = useNura();
  const { coverDesign } = useNuraTheme();
  const insets = useSafeAreaInsets();
  const { room } = useNavLayout();
  const { reminder, weeklySummary } = coverSettings;
  const toCover = () => startFresh('cover');

  return (
    <View style={{ paddingTop: insets.top }} className="flex-1 bg-nura-bg">
      <TopBar title="Settings" onBack={toCover} />
      {/* only design A's nav floats over the content */}
      <OverlayRoom.Provider value={coverDesign === 'nura' ? room : 0}>
        <Content>
          <SectionLabel>Reminders</SectionLabel>
          <ListGroup>
            <ListRow
              leading={{ icon: reminder ? 'notifications' : 'notifications-off' }}
              title="Daily reminder"
              sub={reminder ? 'On, every day at 20:00' : 'Off'}
              trailing={
                <Switch value={reminder} onValueChange={(v) => setCoverSettings({ reminder: v })} accessibilityLabel="Daily reminder" />
              }
            />
            <ListRow
              leading={{ icon: 'bar-chart' }}
              title="Weekly summary"
              sub={weeklySummary ? 'On, every Sunday' : 'Off'}
              trailing={
                <Switch
                  value={weeklySummary}
                  onValueChange={(v) => setCoverSettings({ weeklySummary: v })}
                  accessibilityLabel="Weekly summary"
                />
              }
            />
          </ListGroup>

          <SectionLabel>Habits</SectionLabel>
          <ListGroup>
            <ListRow
              leading={{ icon: 'refresh' }}
              title="Start today again"
              sub="Unchecks all habits"
              trailing={<Chip variant="action">Reset</Chip>}
              onPress={() => {
                clearHabitChecks();
                showToast('All habits unchecked');
              }}
            />
          </ListGroup>

          <SectionLabel>About</SectionLabel>
          <ListGroup>
            <ListRow leading={{ icon: 'info' }} title={coverApp} sub="Version 1.0.0" />
          </ListGroup>

          {__DEV__ && (
            <>
              <SectionLabel>Development</SectionLabel>
              <ListGroup>
                <ListRow
                  leading={{ icon: 'palette' }}
                  title="Demo controls"
                  sub="Colours, nav bar, cover app, failures, jump to a screen"
                  trailing={<Chevron />}
                  onPress={() => go('demo')}
                />
              </ListGroup>
            </>
          )}
        </Content>
      </OverlayRoom.Provider>
      <CoverTabs active="Settings" onTab={(tab) => (tab === 'Home' ? toCover() : showToast(NOT_IN_DEMO))} />
    </View>
  );
}
