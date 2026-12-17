import { Text, View } from 'react-native';

import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { Card, CardTitle, CloudDone, Muted } from './ui';

/**
 * The card at the top of Home and Saved: a cloud (the entries are saved online, so deleting
 * the app does not delete them), a title and up to two lines.
 * `empty` draws the cloud without its check: nothing is saved yet.
 */
export function SummaryCard({ title, line, sub, empty }: { title: string; line: string; sub?: string; empty?: boolean }) {
  const { ui } = useNuraTheme();
  return (
    <Card elevated row>
      <CloudDone size={36} empty={empty} color={ui.strongIcon} />
      <View className="flex-1 gap-0.5">
        <CardTitle size={15}>{title}</CardTitle>
        <Text className="font-manrope text-[12px] leading-4 text-nura-on-surface">{line}</Text>
        {sub ? <Muted>{sub}</Muted> : null}
      </View>
    </Card>
  );
}
