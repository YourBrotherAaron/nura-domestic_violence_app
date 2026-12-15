import { useEffect } from 'react';
import { Text, View } from 'react-native';

export function M3Snackbar({ visible, onDismiss, children }: { visible: boolean; onDismiss: () => void; children: string }) {
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [visible, onDismiss]);

  if (!visible) return null;
  return (
    <View accessibilityLiveRegion="polite" className="absolute bottom-8 left-4 right-4 rounded bg-m3-inverse-surface px-4 py-3.5">
      <Text className="font-manrope text-sm text-m3-inverse-on-surface">{children}</Text>
    </View>
  );
}
