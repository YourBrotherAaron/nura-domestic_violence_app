import { Pressable, Text, View } from 'react-native';

import type { Resource } from '@/nura/state/mock-data';
import { Button, Chip, Expandable, Icon, OPEN_CARD_SHADOW, SkeletonLine, useInGroup } from './ui';

/**
 * A place that can help. Tapping it opens it to say more about that place.
 * Closed: an icon for the kind of help, the name, a small Call / Open / Read pill in the action
 * colour and a chevron pointing down. Open: the explanation and the same action as a big
 * outlined button, chevron pointing up. Only one is open at a time (the screen decides).
 */
export function ResourceRow({
  resource,
  open,
  onToggle,
  onAction,
}: {
  resource: Resource;
  open: boolean;
  onToggle: () => void;
  onAction: () => void;
}) {
  const inGroup = useInGroup();

  return (
    <View
      style={open && !inGroup ? OPEN_CARD_SHADOW : undefined}
      className={`w-full ${inGroup ? '' : `rounded-xl border bg-nura-surface ${open ? 'border-transparent' : 'border-nura-outline-var'}`}`}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityHint={open ? undefined : `${resource.action}, opens more about ${resource.title}`}
        onPress={onToggle}
        className="min-h-[58px] flex-row items-center gap-3 px-3.5 py-2 active:bg-nura-container">
        <Icon name={resource.icon} role="primary" />
        <View className="flex-1 gap-0.5">
          <Text className="font-manrope-semibold text-[14px] text-nura-on-surface">{resource.title}</Text>
          <Text className="font-manrope text-[12px] text-nura-on-surface-var">{resource.sub}</Text>
        </View>
        {!open && <Chip variant="action">{resource.action}</Chip>}
        <Icon name={open ? 'expand-less' : 'expand-more'} role="onSurfaceVar" />
      </Pressable>
      <Expandable open={open}>
        <View className="gap-2 px-3.5 pb-3.5">
          {/* TODO: the real explanation per place */}
          <SkeletonLine width="90%" />
          <SkeletonLine width="80%" />
          <SkeletonLine width="50%" />
          <View className="h-1" />
          <Button variant="secondary" onPress={onAction}>
            {resource.action}
          </Button>
        </View>
      </Expandable>
    </View>
  );
}
