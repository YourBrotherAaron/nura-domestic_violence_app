// Settings · Hidden behind: change the cover app after setup.
// Same choices as setup's "Hide Nura behind another app", but it returns to Settings and keeps Hide in reach.
import { CoverAppPicker, TabScreen } from '@/nura/components';
import { Button, Card, Content, Dock, Muted, TopBar } from '@/nura/components/ui';
import { back } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';

export default function HiddenBehindScreen() {
  const { coverApp } = useNura();
  return (
    <TabScreen tab="Settings">
      <TopBar title="Hidden behind" onBack={back} />
      <Content aboveDock>
        <Card strong>
          <Muted>Anyone who opens Nura will only see {coverApp}.</Muted>
        </Card>
        <CoverAppPicker />
      </Content>
      <Dock>
        <Button onPress={back}>Done</Button>
      </Dock>
    </TabScreen>
  );
}
