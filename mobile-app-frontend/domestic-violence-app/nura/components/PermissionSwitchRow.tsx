import { Linking, Platform } from 'react-native';

import { BLOCKED_TEXT, usePermission, type PermissionKind } from '@/nura/hooks/usePermission';
import { useNura } from '@/nura/state/NuraProvider';
import { ListRow, Switch, type IconName } from './ui';

/** `off` says what will not work without it. */
const ROWS: Record<PermissionKind, { title: string; icon: IconName; offIcon: IconName; on: string; off: string }> = {
  mic: {
    title: 'Microphone',
    icon: 'mic',
    offIcon: 'mic-off',
    on: 'On, for voice notes and hidden recording',
    off: "Off, voice notes and hidden recording won't work",
  },
  camera: {
    title: 'Camera',
    icon: 'photo-camera',
    offIcon: 'no-photography',
    on: 'On, for photos and videos',
    off: "Off, photos and videos won't work",
  },
};

/**
 * Microphone or camera access as a switch on Settings. The switch always shows what the phone
 * says: turning it on asks, or opens the phone's settings once the phone no longer asks. An app
 * cannot take back its own permission, so turning it off opens the phone's settings too.
 */
export function PermissionSwitchRow({ kind }: { kind: PermissionKind }) {
  const { state, allow } = usePermission(kind);
  const { showToast } = useNura();
  const { title, icon, offIcon, on, off } = ROWS[kind];
  const granted = state === 'granted';

  const change = async () => {
    if (state === null) return;
    if (!granted) {
      await allow();
    } else if (Platform.OS === 'web') {
      showToast("Turn it off in your browser's site settings");
    } else {
      await Linking.openSettings().catch(() => {});
    }
  };

  return (
    <ListRow
      leading={{ icon: granted ? icon : offIcon }}
      title={title}
      sub={granted ? on : state === 'blocked' ? BLOCKED_TEXT : off}
      trailing={<Switch value={granted} onValueChange={change} accessibilityLabel={`${title} access`} />}
    />
  );
}
