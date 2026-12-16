import { Linking } from 'react-native';

import { useNura } from '@/nura/state/NuraProvider';
import { Body, Button, Card } from './ui';

/** "Are you in danger right now?" + Call 112. The only place the error (red) role is used. */
export function EmergencyCard({ demo = true }: { demo?: boolean }) {
  const { showToast } = useNura();
  const call = () => (demo ? showToast('Demo: no call is made') : Linking.openURL('tel:112'));
  return (
    <Card className="gap-2.5">
      <Body strong className="text-[15px]">
        Are you in danger right now?
      </Body>
      <Button variant="danger" icon="call" onPress={call}>
        Call 112
      </Button>
    </Card>
  );
}
