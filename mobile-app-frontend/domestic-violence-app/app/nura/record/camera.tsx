// Record · Photo or video (the back camera is live, but the shutter does not take a real photo or video yet)
import { CameraView } from 'expo-camera';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TabScreen } from '@/nura/components';
import { Muted, TopBar, useOverlayRoom } from '@/nura/components/ui';
import { useSaveEntry } from '@/nura/hooks/useSaveEntry';
import { usePermission } from '@/nura/hooks/usePermission';
import { back, swap } from '@/nura/navigation';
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

/**
 * What the back camera sees. The camera is only on while this is on screen: leaving or Hide removes
 * it, and the phone turns it off in the background. No sound, so it never needs the microphone.
 */
function Viewfinder({ onReady }: { onReady: () => void }) {
  const { state } = usePermission('camera');
  const [failed, setFailed] = useState(false);

  // Opened without permission (Home checks it first): ask there, not here.
  useEffect(() => {
    if (state === 'ask' || state === 'blocked') swap('cameraDenied');
  }, [state]);

  return (
    <View className="flex-1 items-center justify-center overflow-hidden bg-nura-container">
      <Muted>{failed ? "The camera didn't start. Go back and try again." : 'Starting the camera…'}</Muted>
      {state === 'granted' && !failed && (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          mode="picture"
          mute
          onCameraReady={onReady}
          onMountError={() => setFailed(true)}
        />
      )}
    </View>
  );
}

/** Content inside the TabScreen, so it can read how much room the nav needs. */
function Camera() {
  const save = useSaveEntry();
  const { ui } = useNuraTheme();
  const room = useOverlayRoom();
  const [mode, setMode] = useState<Mode>('Photo');
  const [ready, setReady] = useState(false);

  return (
    <>
      <TopBar title="Photo or video" onBack={back} />
      {/* Room underneath, so the shutter is never hidden behind the floating nav */}
      <View style={{ paddingBottom: 16 + room }} className="flex-1 gap-3 pt-2">
        <Viewfinder onReady={() => setReady(true)} />
        <View className="h-[68px] flex-row items-center justify-center gap-7">
          <ModeButton mode="Photo" active={mode === 'Photo'} onPress={() => setMode('Photo')} />
          {/* The shutter keeps a light centre, as in every camera app, with a ring in the action colour */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mode === 'Photo' ? 'Take photo' : 'Record video'}
            accessibilityState={{ disabled: !ready }}
            disabled={!ready}
            // TODO: take the photo or video with the CameraView's ref (the old app's version: git show b1f22cc:./app/camera-evidence.tsx)
            onPress={() => save('photo')}
            style={{ backgroundColor: ui.shutterGap }}
            className={`h-[68px] w-[68px] items-center justify-center rounded-full border-[3px] border-nura-action active:scale-95 ${ready ? '' : 'opacity-40'}`}>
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
