import { RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { File } from 'expo-file-system';
import { useCallback, useRef } from 'react';
import { Platform } from 'react-native';

/** Removes the audio file the recorder wrote. */
const discard = (uri: string | null) => {
  if (!uri) return;
  try {
    if (Platform.OS === 'web') URL.revokeObjectURL(uri);
    else new File(uri).delete();
  } catch {
    // nothing was written
  }
};

/**
 * The real microphone. Only NuraProvider uses it: screens go through useNura().
 * Every call waits for the one before it, so a quick Stop can never overtake a slow start and
 * leave the microphone on.
 *
 * TODO: the audio is deleted when the recording stops, because nothing can store it yet. Encrypt
 * and upload it through services/api.ts in stop(), before discard().
 */
export function useMicRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const enqueue = useCallback(<T,>(job: () => Promise<T>): Promise<T> => {
    const result = queue.current.then(job);
    queue.current = result.catch(() => {});
    return result;
  }, []);

  /**
   * Never asks for permission: check that first. True when the microphone is recording.
   * `signal` (the buzz) runs only when the recording works. An iPhone mutes vibrations while it
   * records, so there it runs at the last moment before.
   */
  const start = useCallback(
    (signal?: () => Promise<unknown>) =>
      enqueue(async () => {
        try {
          // mixWithOthers: music that is playing goes on, so it does not give the recording away
          await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
          await recorder.prepareToRecordAsync();
          if (Platform.OS === 'ios') await signal?.();
          recorder.record();
          if (Platform.OS !== 'ios') signal?.();
          return true;
        } catch {
          await recorder.stop().catch(() => {});
          return false;
        }
      }),
    [enqueue, recorder],
  );

  const pause = useCallback(() => enqueue(async () => recorder.pause()).catch(() => {}), [enqueue, recorder]);
  const resume = useCallback(() => enqueue(async () => recorder.record()).catch(() => {}), [enqueue, recorder]);

  const stop = useCallback(
    () =>
      enqueue(async () => {
        await recorder.stop();
        discard(recorder.uri);
        await setAudioModeAsync({ allowsRecording: false });
      }).catch(() => {}),
    [enqueue, recorder],
  );

  return { start, pause, resume, stop };
}
