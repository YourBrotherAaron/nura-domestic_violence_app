// Record · Write a note
import { useState } from 'react';
import { View } from 'react-native';

import { TabScreen } from '@/nura/components';
import { CardTitle, Button, Card, Content, Icon, Muted, SectionLabel, TextField, TopBar } from '@/nura/components/ui';
import { useSaveEntry } from '@/nura/hooks/useSaveEntry';
import { back } from '@/nura/navigation';
import { formatNow } from '@/nura/state/mock-data';

export default function WriteNoteScreen() {
  const save = useSaveEntry();
  const [text, setText] = useState('');
  const [createdAt] = useState(formatNow);

  return (
    <TabScreen tab="Home">
      <TopBar title="Write a note" onBack={back} />
      <Content>
        <Card strong>
          <SectionLabel>Date and time</SectionLabel>
          <CardTitle>{createdAt}</CardTitle>
          <Muted>Set automatically</Muted>
        </Card>
        <TextField
          multiline
          value={text}
          onChangeText={setText}
          accessibilityLabel="Your note"
          placeholder="Take your time. Write it in your own words, there is no right or wrong way."
        />
        <View className="flex-row items-center gap-1">
          {/* the tick in the brand green, like every other "saved" sign */}
          <Icon name="check" size={14} role="primary" />
          <Muted>Saved as you type. Only you can read it.</Muted>
        </View>
        <Button onPress={() => save('note')}>Save note</Button>
      </Content>
    </TabScreen>
  );
}
