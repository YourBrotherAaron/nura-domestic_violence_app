// Setup 2/5 · Hide Nura behind another app (the cover app)
// From the V2 user testing: people did not understand what a "cover app" is, so the screen says
// what happens in plain words and names the app they pick.
import { CoverAppPicker } from '@/nura/components';
import { CardTitle, Button, Card, Content, Dock, Hint, Muted, Screen, Title, TopBar } from '@/nura/components/ui';
import { back, go } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';

export default function DisguiseScreen() {
  const { coverApp } = useNura();
  return (
    <Screen>
      <TopBar title="Nura" onBack={back} />
      <Content>
        <Title>Hide Nura behind another app</Title>
        <Card strong>
          <CardTitle>
            Someone checking your phone could open this app. Choose another app to show them instead. Nura stays hidden
            behind it.
          </CardTitle>
          {/* Names the app picked below, so it changes as they choose. */}
          <Muted>Anyone who opens Nura will only see {coverApp}.</Muted>
        </Card>
        <CoverAppPicker />
      </Content>
      {/* Continue stays in reach however long the list of cover apps gets. */}
      <Dock>
        <Button onPress={() => go('wayIn')}>Continue</Button>
        {/* Answers "how do I get into Nura then?" before they ask. */}
        <Hint>{"Next, you'll learn your secret way in."}</Hint>
      </Dock>
    </Screen>
  );
}
