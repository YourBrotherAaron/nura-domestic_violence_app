// Record · Camera permission missing
// The way out is a written note: the only way to add to the record that needs no access to the
// phone (no camera, no microphone).
import { StatusMessage } from '@/nura/components';
import { swap } from '@/nura/navigation';

export default function CameraDeniedScreen() {
  return (
    <StatusMessage
      icon="no-photography"
      topTitle="Photo or video"
      title="Nura needs the camera"
      text="Without it, photos and videos cannot be taken. You can still write a note or record your voice."
      primary="Allow camera"
      secondary="Write a note instead"
      // TODO: ask for permission with expo-camera's requestCameraPermissionsAsync()
      onPrimary={() => swap('camera')}
      onSecondary={() => swap('note')}
    />
  );
}
