// Record · Microphone permission missing
import { StatusMessage } from '@/nura/components';
import { swap } from '@/nura/navigation';

export default function MicDeniedScreen() {
  return (
    <StatusMessage
      icon="mic-off"
      topTitle="Voice note"
      title="Nura needs the microphone"
      text="Without it, voice notes cannot be recorded. You can still write a note or take a photo."
      primary="Allow microphone"
      secondary="Write a note instead"
      // TODO: ask for permission with expo-audio's requestRecordingPermissionsAsync()
      onPrimary={() => swap('voice')}
      onSecondary={() => swap('note')}
    />
  );
}
