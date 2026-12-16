// Generates Material Design 3 colour roles from one seed colour, using
// Google's own algorithm (@material/material-color-utilities).
// Run: node spike/generate-tokens.mjs "#1F5857" > spike/tokens.generated.json
import { argbFromHex, hexFromArgb, Hct, SchemeTonalSpot, MaterialDynamicColors } from '@material/material-color-utilities';

const seed = process.argv[2] ?? '#1F5857';
const roles = ['primary','onPrimary','primaryContainer','onPrimaryContainer','secondary','onSecondary','secondaryContainer','onSecondaryContainer','tertiary','onTertiary','tertiaryContainer','onTertiaryContainer','error','onError','errorContainer','onErrorContainer','background','onBackground','surface','onSurface','surfaceVariant','onSurfaceVariant','outline','outlineVariant','shadow','scrim','inverseSurface','inverseOnSurface','inversePrimary','surfaceContainerLowest','surfaceContainerLow','surfaceContainer','surfaceContainerHigh','surfaceContainerHighest'];
const build = (dark) => {
  const s = new SchemeTonalSpot(Hct.fromInt(argbFromHex(seed)), dark, 0);
  return Object.fromEntries(roles.map(r => [r, hexFromArgb(MaterialDynamicColors[r].getArgb(s))]));
};
console.log(JSON.stringify({ seed, light: build(false), dark: build(true) }, null, 2));
