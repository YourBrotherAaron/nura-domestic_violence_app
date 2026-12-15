import { go } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';
import { Button, ENTRY_ICONS, SectionLabel } from './ui';

/**
 * The three ways to add to the record, pinned at the bottom of Home where the thumb reaches.
 * All three look the same on purpose, so the look of a button never nudges which one people pick.
 */
export function AddEntryActions() {
  const { takeFailure } = useNura();
  return (
    <>
      <SectionLabel>Add to your record</SectionLabel>
      <Button size="large" icon={ENTRY_ICONS.voice} onPress={() => go(takeFailure('mic') ? 'micDenied' : 'voice')}>
        Record your voice
      </Button>
      <Button size="large" icon={ENTRY_ICONS.photo} onPress={() => go(takeFailure('camera') ? 'cameraDenied' : 'camera')}>
        Take a photo or video
      </Button>
      <Button size="large" icon={ENTRY_ICONS.note} onPress={() => go('note')}>
        Write it in your own words
      </Button>
    </>
  );
}
