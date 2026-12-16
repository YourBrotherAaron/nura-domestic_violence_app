// Record · Voice note (the microphone really records, but the audio is not kept yet: see useMicRecorder)
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';

import { TabScreen } from '@/nura/components';
import { Content, Icon, Muted, Spacer, TopBar } from '@/nura/components/ui';
import { useSaveEntry } from '@/nura/hooks/useSaveEntry';
import { back, swap } from '@/nura/navigation';
import { recordedSeconds, useNura } from '@/nura/state/NuraProvider';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';

const BARS = [10, 18, 28, 20, 34, 44, 30, 40, 26, 36, 46, 32, 22, 38, 28, 16, 24, 12];
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// One smooth wave (a sine) per loop, in small steps. It ends exactly where it starts, so the loop has no
// visible seam. Each bar runs a bit behind the one before it, which makes the wave travel.
const STEPS = Array.from({ length: 25 }, (_, i) => i / 24);
const waveScale = (bar: number) => STEPS.map((t) => 0.75 + 0.25 * Math.cos(2 * Math.PI * (t - bar / 6)));

function Waveform({ paused }: { paused: boolean }) {
  const { ui } = useNuraTheme();
  const [wave] = useState(() => new Animated.Value(0));
  // made once: the screen renders 4 times a second for the timer, and the bars should not notice
  const [scales] = useState(() => BARS.map((_, i) => wave.interpolate({ inputRange: STEPS, outputRange: waveScale(i) })));
  useEffect(() => {
    if (paused) return;
    // No native driver on web: there the loop would play once and then freeze.
    const loop = Animated.loop(
      Animated.timing(wave, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }),
    );
    loop.start();
    return () => loop.stop();
  }, [paused, wave]);

  return (
    <View className="h-[52px] flex-row items-center gap-1" accessibilityElementsHidden>
      {BARS.map((h, i) => (
        <Animated.View
          key={i}
          // sizes in style: className is not applied to an Animated.View on web
          style={{ width: 4, height: h, borderRadius: 2, backgroundColor: ui.wave, opacity: 0.5, transform: [{ scaleY: paused ? 1 : scales[i] }] }}
        />
      ))}
    </View>
  );
}

export default function VoiceNoteScreen() {
  const { recording, startRecording, pauseRecording, resumeRecording, stopRecording } = useNura();
  const save = useSaveEntry();
  const [now, setNow] = useState(() => Date.now());

  // Start when the screen opens (keeps going if it was started hidden from the cover app).
  useEffect(() => {
    let open = true;
    startRecording(false).then((started) => {
      // only while this screen is open: after Hide it would show Nura over the cover app
      if (!started && open) swap('micDenied');
    });
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => {
      open = false;
      clearInterval(t);
    };
  }, [startRecording]);

  const starting = recording === null;
  const paused = recording !== null && recording.since === null;
  const stop = () => save('voice', stopRecording());

  return (
    <TabScreen tab="Home">
      <TopBar title="Voice note" onBack={back} />
      <Content center scroll={false}>
        <Spacer />
        <View className="flex-row items-center gap-1.5 rounded-full border border-nura-outline px-2.5 py-0.5">
          {/* the brand colour: red is only for Call 112 */}
          <View className={`h-2 w-2 rounded-full bg-nura-primary ${paused || starting ? 'opacity-30' : ''}`} />
          <Text className="font-manrope-medium text-[12px] text-nura-on-surface">{starting ? 'Starting…' : paused ? 'Paused' : 'Recording'}</Text>
        </View>
        <Text className="font-manrope-bold text-[40px] text-nura-on-surface" style={{ fontVariant: ['tabular-nums'] }}>
          {mmss(recordedSeconds(recording, now))}
        </Text>
        <Waveform paused={paused || starting} />
        {recording?.hidden && (
          <Text className="max-w-[260px] text-center font-manrope-semibold text-[13px] text-nura-on-surface">
            {"Started while Nura was hidden. Stop it when you're safe."}
          </Text>
        )}
        <Muted className="text-center">Saving safely inside the app as you go.</Muted>
        <Spacer />
        <View className="flex-row items-end justify-center gap-11 pb-3.5">
          <Pressable
            accessibilityRole="button"
            disabled={starting}
            onPress={paused ? resumeRecording : pauseRecording}
            className="items-center gap-1">
            {/* An outlined action like Try now: an off-white circle with an outline and icon in the action colour */}
            <View className="h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-nura-action-ink bg-nura-surface">
              <Icon name={paused ? 'play-arrow' : 'pause'} size={26} role="actionInk" />
            </View>
            <Text className="font-manrope-medium text-[11px] text-nura-on-surface">{paused ? 'Resume' : 'Pause'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Stop and save" disabled={starting} onPress={stop} className="items-center gap-1 active:scale-95">
            <View className="h-[84px] w-[84px] items-center justify-center rounded-full bg-nura-action">
              <View className="h-4 w-4 rounded-[3px] bg-nura-on-action" />
            </View>
            <Text className="font-manrope-semibold text-[12px] text-nura-on-surface">Stop</Text>
          </Pressable>
          <View className="w-12" />
        </View>
      </Content>
    </TabScreen>
  );
}
