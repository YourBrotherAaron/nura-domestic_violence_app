// Shared content so both spike screens show exactly the same thing.
export const EVIDENCE_TYPES = [
  { value: 'note', label: 'Note' },
  { value: 'photo', label: 'Photo' },
  { value: 'voice', label: 'Voice' },
] as const;

export const FEELINGS = ['Safe', 'Unsure', 'Scared', 'Hurt'] as const;

export const MAX_NOTE_LENGTH = 500;
