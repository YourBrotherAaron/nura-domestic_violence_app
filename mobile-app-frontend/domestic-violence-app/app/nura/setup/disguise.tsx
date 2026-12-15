// Setup 2/4 · Hide Nura behind another app (the cover app)
// From the V2 user testing: people did not understand what a "cover app" is, so the screen says
// what happens in plain words and names the app they pick.
import { Body, Button, Card, Chip, Content, Dock, Hint, ListRow, Muted, Screen, SectionLabel, Title, TopBar } from '@/nura/components/ui';
import { back, go } from '@/nura/navigation';
import { COVER_APPS } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';

export default function DisguiseScreen() {
  const { coverApp, setCoverApp } = useNura();
  return (
    <Screen>
      <TopBar title="Nura" onBack={back} />
      <Content>
        <Title>Hide Nura behind another app</Title>
        <Card strong>
          <Body strong>
            Someone checking your phone could open this app. Choose another app to show them instead. Nura stays hidden
            behind it.
          </Body>
          {/* Names the app picked below, so it changes as they choose. */}
          <Muted>Anyone who opens Nura will only see {coverApp}.</Muted>
        </Card>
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
