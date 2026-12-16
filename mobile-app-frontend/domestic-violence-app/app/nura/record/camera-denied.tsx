// Record · Camera permission missing
// The way out is a written note: the only way to add to the record that needs no access to the
// phone (no camera, no microphone).
import { StatusMessage } from '@/nura/components';
import { BLOCKED_TEXT, usePermission } from '@/nura/hooks/usePermission';
import { swap } from '@/nura/navigation';

export default function CameraDeniedScreen() {
  const { state, allow, opensSettings } = usePermission('camera');
  return (
    <StatusMessage
      icon="no-photography"
      topTitle="Photo or video"
      title="Nura needs the camera"
      text={state === 'blocked' ? `${BLOCKED_TEXT} You can still write a note.` : 'Without it, photos and videos cannot be taken. You can still write a note or record your voice.'}
      primary={opensSettings ? 'Open settings' : 'Allow camera'}
      secondary="Write a note instead"
      onPrimary={async () => {
        if (await allow()) swap('camera');
      }}
      onSecondary={() => swap('note')}
    />
  );
}
