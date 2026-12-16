/**
 * RESEARCH SPIKE (sprint 2): shared Material Design 3 colour roles.
 *
 * Both test screens use exactly these colours so the comparison is fair.
 * They are generated from a PLACEHOLDER seed colour (Nura's current teal)
 * with `node spike/generate-tokens.mjs "#1F5857"`. The real values come
 * from the new design later; only the seed changes.
 */
import generated from './tokens.generated.json';

export type M3Role = keyof typeof generated.light;
export type M3Colors = Record<M3Role, string>;

export const m3Light: M3Colors = generated.light;
export const m3Dark: M3Colors = generated.dark;
export const seedColor = generated.seed;

/** "#006a69" -> "0 106 105" (the format NativeWind CSS variables need). */
export function hexToRgbChannels(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** camelCase role -> kebab-case class name, e.g. onPrimary -> on-primary */
export const toKebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
