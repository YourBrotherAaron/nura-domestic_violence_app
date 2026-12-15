import { swap } from '@/nura/navigation';
import type { EntryKind } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';

/**
 * Saves a new entry and shows the result screen.
 * With "Not saved" switched on in the demo controls it shows the offline screen instead.
 * TODO: upload through services/api.ts and go to not-saved when the upload fails.
 */
export function useSaveEntry() {
  const { addEntry, takeFailure } = useNura();
  return (kind: EntryKind, seconds = 0) => {
    if (takeFailure('upload')) {
      swap('notSaved', { kind, seconds: String(seconds) });
      return;
    }
    addEntry(kind, seconds);
    swap('saved', { kind });
  };
}
