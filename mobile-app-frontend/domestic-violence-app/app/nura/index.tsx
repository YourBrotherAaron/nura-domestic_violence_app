// Start of the app: signed in -> the cover app (what anyone sees when the app opens);
// signed out -> Setup 1/4 · Welcome
import { Redirect } from 'expo-router';

import { useAuth } from '@/nura/auth/AuthProvider';
import { EmergencyCard } from '@/nura/components';
import { Body, Button, Card, Content, Dock, Hint, Muted, Screen, Title, TopBar } from '@/nura/components/ui';
import { go, ROUTES } from '@/nura/navigation';

export default function WelcomeScreen() {
  const { status } = useAuth();
  // Reading the stored session takes a moment: show an empty screen, never a flash of Nura.
  if (status === 'loading') return <Screen>{null}</Screen>;
  if (status === 'signedIn') return <Redirect href={ROUTES.cover} />;
  return (
    <Screen>
      <TopBar title="Nura" />
      <Content>
        <Title>A private space, just for you</Title>
        <Card strong>
          <Body strong>About us</Body>
          <Muted className="text-[13px] leading-5">
            Nura helps you keep a safe record of what happens to you, with notes, voice notes and photos. Only you can
            see it, and you decide if you ever share it.
          </Muted>
        </Card>
        <EmergencyCard />
      </Content>
      <Dock>
        <Button onPress={() => go('disguise')}>{"Let's set it up"}</Button>
        <Hint>Setup screen for this device</Hint>
      </Dock>
    </Screen>
  );
}
