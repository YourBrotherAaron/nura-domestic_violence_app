import { Text, View } from 'react-native';

/** Short message at the top of the screen (inverse role). Rendered once in the layout. */
export function Toast({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <View pointerEvents="none" className="absolute inset-x-4 top-16 z-50 items-center">
      <View accessibilityLiveRegion="polite" className="rounded-full bg-nura-inverse px-3.5 py-2 shadow-lg">
        <Text className="font-manrope-medium text-[12px] text-nura-on-inverse">{text}</Text>
      </View>
    </View>
  );
}
