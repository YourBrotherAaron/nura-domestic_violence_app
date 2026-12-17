import type { ReactNode } from 'react';

import type { Tab } from '@/nura/navigation';
import { OverlayRoom, Screen } from './ui';
import { BottomNav } from './BottomNav';
import { useNavLayout } from './GlassTabs';

/**
 * A screen inside the app: every screen where Hide (quick exit) must be in reach, so the
 * tabs, the add-to-record flows, entry details and the failure screens.
 * The nav floats over the content; Content and Dock leave room for it.
 */
export function TabScreen({ tab, children }: { tab: Tab; children: ReactNode }) {
  const { room } = useNavLayout();
  return (
    <Screen bottomSafeArea={false}>
      <OverlayRoom.Provider value={room}>{children}</OverlayRoom.Provider>
      <BottomNav active={tab} />
    </Screen>
  );
}
