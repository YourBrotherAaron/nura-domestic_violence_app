import { askPermission, type PermissionKind } from '@/nura/hooks/usePermission';
import { go } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';
import { Button, ENTRY_ICONS, SectionLabel } from './ui';

/**
 * The three ways to add to the record, pinned at the bottom of Home where the thumb reaches.
 * All three look the same on purpose, so the look of a button never nudges which one people pick.
 */
export function AddEntryActions() {
  const { takeFailure } = useNura();
  // Asks here too, for who skipped it during setup. Once allowed, no pop-up shows.
  const open = async (kind: PermissionKind) => {
    const allowed = !takeFailure(kind) && (await askPermission(kind)) === 'granted';
    if (kind === 'mic') go(allowed ? 'voice' : 'micDenied');
    else go(allowed ? 'camera' : 'cameraDenied');
  };
  return (
    <>
      <SectionLabel>Add to your record</SectionLabel>
      <Button size="large" icon={ENTRY_ICONS.voice} onPress={() => open('mic')}>
        Record your voice
      </Button>
      <Button size="large" icon={ENTRY_ICONS.photo} onPress={() => open('camera')}>
        Take a photo or video
      </Button>
      <Button size="large" icon={ENTRY_ICONS.note} onPress={() => go('note')}>
        Write it in your own words
      </Button>
    </>
  );
}
