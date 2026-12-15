import { Text, View } from 'react-native';

import { back } from '@/nura/navigation';
import { TabScreen } from './TabScreen';
import { Button, Content, Icon, Spacer, Title, TopBar, type IconName } from './ui';

/**
 * Full-screen message with two choices: "Nura needs the microphone / camera" and "Not saved yet".
 * Laid out like Saved: an icon and the message in the middle, the actions at the bottom where the
 * thumb reaches. The icon is not red (it is not an emergency): it is the brand's dark green.
 */
export function StatusMessage({
  icon,
  topTitle,
  title,
  text,
  primary,
  secondary,
  onPrimary,
  onSecondary,
}: {
  icon: IconName;
  topTitle: string;
  title: string;
  text: string;
  primary: string;
  secondary: string;
  onPrimary: () => void;
  onSecondary: () => void;
}) {
  return (
    <TabScreen tab="Home">
      <TopBar title={topTitle} onBack={back} pill />
      <Content center>
        <Spacer />
        <Icon name={icon} size={84} role="onPrimaryContainer" />
        <View className="w-[260px]">
          <Title className="text-center">{title}</Title>
        </View>
        <Text className="w-[250px] text-center font-manrope text-[13px] text-nura-on-surface-var">{text}</Text>
        <Spacer />
        <Button onPress={onPrimary}>{primary}</Button>
        <Button variant="secondary" onPress={onSecondary}>
          {secondary}
        </Button>
      </Content>
    </TabScreen>
  );
}
