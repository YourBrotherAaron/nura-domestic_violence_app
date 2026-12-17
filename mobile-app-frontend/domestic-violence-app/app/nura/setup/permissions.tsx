// Setup 4/5 · Allow recording: the microphone and the camera, each with its own button
//
// This comes before the hidden recording can ever be used. Otherwise the phone would show its
// permission pop-up on top of the cover app, in front of whoever is there.
// Both are optional: Continue always works, and Nura asks again when a voice note or the camera is opened.
import { View } from 'react-native';

import { CardTitle, Button, Card, Chip, Content, Dock, Hint, ListGroup, ListRow, Muted, Screen, Title, TopBar, type IconName } from '@/nura/components/ui';
import { BLOCKED_TEXT, usePermission } from '@/nura/hooks/usePermission';
import { back, go } from '@/nura/navigation';

function PermissionRow({
  permission,
  icon,
  title,
  sub,
}: {
  permission: ReturnType<typeof usePermission>;
  icon: IconName;
  title: string;
  sub: string;
}) {
  const { state, allow, opensSettings } = permission;
  const label = opensSettings ? 'Settings' : state === 'blocked' ? 'Try again' : 'Allow';
  return (
    <ListRow
      leading={{ icon }}
      title={title}
      sub={state === 'blocked' ? BLOCKED_TEXT : sub}
      trailing={
        state === 'granted' ? (
          <Chip>Allowed</Chip>
        ) : (
          <View>
            <Button size="small" variant="secondary" disabled={state === null} accessibilityLabel={`${label}: ${title}`} onPress={allow}>
              {label}
            </Button>
          </View>
        )
      }
    />
  );
}

export default function PermissionsScreen() {
  const mic = usePermission('mic');
  const camera = usePermission('camera');
  return (
    <Screen>
      <TopBar title="Nura" onBack={back} />
      <Content>
        <Title>Let Nura record when you need it</Title>
        <Card strong>
          <CardTitle>Nura uses your microphone and camera to save voice notes, photos and videos.</CardTitle>
          <Muted>It only records when you start it.</Muted>
        </Card>
        <ListGroup>
          <PermissionRow permission={mic} icon="mic" title="Microphone" sub="For voice notes and hidden recording" />
          <PermissionRow permission={camera} icon="photo-camera" title="Camera" sub="For photos and videos" />
        </ListGroup>
        <Muted>
          {"Good to know: your phone may show a small dot at the top of the screen while the microphone or camera is on. Nura can't hide it."}
        </Muted>
      </Content>
      <Dock>
        <Button onPress={() => go('signIn')}>Continue</Button>
        <Hint>
          {mic.state === 'granted'
            ? "You can change this anytime in Settings."
            : "Hidden recording won't work until you allow the microphone."}
        </Hint>
      </Dock>
    </Screen>
  );
}
