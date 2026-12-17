// Tab · Settings: how Nura stays hidden, quick exit, practice, backup, account (+ demo controls in development)
import { useState } from 'react';

import { TabScreen } from '@/nura/components';
import { Chevron, Chip, Content, ListGroup, ListRow, SectionLabel, Switch, TopBar } from '@/nura/components/ui';
import { useAuth } from '@/nura/auth/AuthProvider';
import { go, startFresh } from '@/nura/navigation';
import { HIDDEN_REC, WAY_IN } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';

export default function SettingsScreen() {
  const { coverApp } = useNura();
  const { signOut } = useAuth();
  const [lockOnLeave, setLockOnLeave] = useState(true);
  const [notifications, setNotifications] = useState(false);
  const [backup, setBackup] = useState(false);
  // The practice rows start an activity, like Call / Open / Read on Resources.
  const tryPill = <Chip variant="action">Try</Chip>;

  return (
    <TabScreen tab="Settings">
      <TopBar title="Settings" />
      <Content>
        {/* "Hidden behind" matches setup's "Hide Nura behind another app" */}
        <SectionLabel>How Nura stays hidden</SectionLabel>
        <ListGroup>
          <ListRow leading={{ icon: 'visibility-off' }} title="Hidden behind" sub={coverApp} trailing={<Chevron />} onPress={() => go('disguise')} />
        </ListGroup>

        <SectionLabel>Quick exit</SectionLabel>
        <ListGroup>
          <ListRow
            leading={{ icon: 'lock' }}
            title="Lock when I leave"
            trailing={<Switch value={lockOnLeave} onValueChange={setLockOnLeave} accessibilityLabel="Lock when I leave" />}
          />
          <ListRow
            leading={{ icon: notifications ? 'notifications' : 'notifications-off' }}
            title="Notifications"
            sub={notifications ? 'On, no content shown' : 'Off, nothing shows'}
            trailing={<Switch value={notifications} onValueChange={setNotifications} accessibilityLabel="Notifications" />}
          />
        </ListGroup>

        {/* The same two gestures as setup's "Your private way in", each with its practice. */}
        <SectionLabel>Practice</SectionLabel>
        <ListGroup>
          <ListRow leading={{ icon: 'touch-app' }} title={WAY_IN.title} sub={WAY_IN.text(coverApp)} trailing={tryPill} onPress={() => go('practiceTap')} />
          <ListRow leading={{ icon: 'mic' }} title={HIDDEN_REC.title} sub={HIDDEN_REC.text(coverApp)} trailing={tryPill} onPress={() => go('practiceHold')} />
        </ListGroup>

        <SectionLabel>Backup</SectionLabel>
        <ListGroup>
          <ListRow
            leading={{ icon: 'mail' }}
            title="Safe email backup"
            sub="Optional"
            trailing={<Switch value={backup} onValueChange={setBackup} accessibilityLabel="Safe email backup" />}
          />
        </ListGroup>

        {/* Signed-in devices: sign out a lost or taken phone from here (decision 2) */}
        <SectionLabel>Account</SectionLabel>
        <ListGroup>
          <ListRow leading={{ icon: 'devices' }} title="Signed-in devices" sub="See them, or sign one out" trailing={<Chevron />} onPress={() => go('devices')} />
          <ListRow
            leading={{ icon: 'logout' }}
            title="Sign out on this phone"
            sub="You'll need your email and password to get back in"
            onPress={async () => {
              await signOut();
              startFresh('signIn');
            }}
          />
        </ListGroup>

        {__DEV__ && (
          <>
            <SectionLabel>Development</SectionLabel>
            <ListGroup>
              <ListRow
                leading={{ icon: 'palette' }}
                title="Demo controls"
                sub="Colour scheme, nav tint, failures, jump to a screen"
                trailing={<Chevron />}
                onPress={() => go('demo')}
              />
            </ListGroup>
          </>
        )}
      </Content>
    </TabScreen>
  );
}
