// Record · Photo or video (demo: placeholder instead of the live camera)
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { TabScreen } from '@/nura/components';
import { Placeholder, TopBar, useOverlayRoom } from '@/nura/components/ui';
import { useSaveEntry } from '@/nura/hooks/useSaveEntry';
import { back } from '@/nura/navigation';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';

type Mode = 'Photo' | 'Video';

function ModeButton({ mode, active, onPress }: { mode: Mode; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className={`h-11 w-[76px] items-center justify-center rounded-xl border ${
        active ? 'border-nura-primary bg-nura-highlight' : 'border-nura-outline-var bg-nura-surface'
      }`}>
      <Text className={`font-manrope-semibold text-[14px] ${active ? 'text-nura-on-surface' : 'text-nura-on-surface-var'}`}>
        {mode}
      </Text>
    </Pressable>
  );
}

/** Content inside the TabScreen, so it can read how much room the nav needs. */
function Camera() {
  const save = useSaveEntry();
  const { ui } = useNuraTheme();
  const room = useOverlayRoom();
  const [mode, setMode] = useState<Mode>('Photo');

  return (
    <>
      <TopBar title="Photo or video" onBack={back} pill />
      {/* Room underneath, so the shutter is never hidden behind the floating nav */}
      <View style={{ paddingBottom: 16 + room }} className="flex-1 gap-3 pt-2">
        {/* TODO: replace with <CameraView> from expo-camera (the old app's version: git show b1f22cc:./app/camera-evidence.tsx) */}
        <Placeholder label="Camera view" className="flex-1 rounded-none" />
        <View className="h-[68px] flex-row items-center justify-center gap-7">
          <ModeButton mode="Photo" active={mode === 'Photo'} onPress={() => setMode('Photo')} />
          {/* The shutter keeps a light centre, as in every camera app, with a ring in the action colour */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mode === 'Photo' ? 'Take photo' : 'Record video'}
            onPress={() => save('photo')}
            style={{ backgroundColor: ui.shutterGap }}
            className="h-[68px] w-[68px] items-center justify-center rounded-full border-[3px] border-nura-action active:scale-95">
            <View style={{ backgroundColor: ui.shutterCenter }} className="h-[52px] w-[52px] rounded-full" />
          </Pressable>
          <ModeButton mode="Video" active={mode === 'Video'} onPress={() => setMode('Video')} />
        </View>
      </View>
    </>
  );
}

export default function CameraScreen() {
  return (
    <TabScreen tab="Home">
      <Camera />
    </TabScreen>
  );
}
