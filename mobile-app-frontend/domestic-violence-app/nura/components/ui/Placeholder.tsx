import { Text, View } from 'react-native';

/** Grey box standing in for real media (camera view, photos) until it is built. */
export function Placeholder({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <View className={`items-center justify-center rounded-xl bg-nura-container p-1.5 ${className}`}>
      {label ? <Text className="max-w-[160px] text-center font-manrope-medium text-[11px] text-nura-on-surface-var">{label}</Text> : null}
    </View>
  );
}

/** Grey line standing in for text that is not written yet. */
export function SkeletonLine({ width }: { width: number | `${number}%` }) {
  return <View style={{ width }} className="h-2 max-w-full rounded bg-nura-container-high" />;
}

/** Thin horizontal progress bar (0 to 1). */
export function ProgressBar({ value, className = 'w-[180px]' }: { value: number; className?: string }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      className={`h-1.5 overflow-hidden rounded-full bg-nura-container-high ${className}`}>
      <View style={{ width: `${Math.min(1, Math.max(0, value)) * 100}%` }} className="h-full rounded-full bg-nura-primary" />
    </View>
  );
}
