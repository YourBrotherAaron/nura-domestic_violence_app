// Record · Microphone permission missing
import { StatusMessage } from '@/nura/components';
import { BLOCKED_TEXT, usePermission } from '@/nura/hooks/usePermission';
import { swap } from '@/nura/navigation';

export default function MicDeniedScreen() {
  const { state, allow, opensSettings } = usePermission('mic');
  return (
    <StatusMessage
      icon="mic-off"
      topTitle="Voice note"
      title="Nura needs the microphone"
      text={state === 'blocked' ? `${BLOCKED_TEXT} You can still write a note.` : 'Without it, voice notes cannot be recorded. You can still write a note or take a photo.'}
      primary={opensSettings ? 'Open settings' : 'Allow microphone'}
      secondary="Write a note instead"
      onPrimary={async () => {
        if (await allow()) swap('voice');
      }}
      onSecondary={() => swap('note')}
    />
  );
}
