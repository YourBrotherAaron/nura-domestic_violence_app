// Setup 1/5 · Welcome
import { EmergencyCard } from '@/nura/components';
import { CardTitle, Button, Card, Content, Dock, Hint, Muted, Screen, Title, TopBar } from '@/nura/components/ui';
import { go } from '@/nura/navigation';

export default function WelcomeScreen() {
  return (
    <Screen>
      <TopBar title="Nura" />
      <Content>
        <Title>A private space, just for you</Title>
        <Card strong>
          <CardTitle>About us</CardTitle>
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
