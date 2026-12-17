/**
 * Contrast check for the colour schemes (WCAG 2.2).
 *
 * For every scheme it checks the colour pairs the components really use
 * (text on its background, and borders/controls against the screen),
 * and says whether each pair is readable enough.
 *
 *   Text (body size)        needs 4.5 : 1   WCAG 1.4.3  (level AA)          -> fail
 *   Controls and borders    needs 3   : 1   WCAG 1.4.11 (level AA)          -> fail
 *   Filled button shapes    3 : 1 advised   best practice, not required by WCAG
 *                                            when the label already shows it -> warning
 *   AAA (extra strict)      text needs 7 : 1, shown as a bonus
 *
 * Used by the Demo controls screen (live) and by `npm run audit:contrast` (report).
 */
import { componentColors, type ColorRoles, type ComponentColors, type Scheme } from './schemes';

type Role = keyof ColorRoles;

export type ContrastPair = {
  /** what this pair is in the app, in plain words */
  label: string;
  fg: Role;
  bg: Role;
  /** a component colour used instead of the role (schemes.ts, componentColors), where the app uses one */
  fgUi?: keyof ComponentColors;
  bgUi?: keyof ComponentColors;
  kind: 'text' | 'ui' | 'advice';
};

/** The pairs that appear in the components (see nura/README.md for where each role is used). */
export const CONTRAST_PAIRS: ContrastPair[] = [
  { label: 'Body text on the screen', fg: 'onSurface', bg: 'bg', kind: 'text' },
  { label: 'Muted text on the screen', fg: 'onSurfaceVar', bg: 'bg', kind: 'text' },
  { label: 'Text in cards and rows', fg: 'onSurface', bg: 'surface', kind: 'text' },
  { label: 'Muted text in cards and rows', fg: 'onSurfaceVar', bg: 'surface', kind: 'text' },
  { label: 'Text in strong cards', fg: 'onSurface', fgUi: 'strongText', bg: 'highlight', kind: 'text' },
  { label: 'Muted text in strong cards', fg: 'onSurfaceVar', fgUi: 'strongMuted', bg: 'highlight', kind: 'text' },
  { label: 'Text on the summary card (Home, Saved)', fg: 'onSurface', fgUi: 'strongText', bg: 'highlight', bgUi: 'summary', kind: 'text' },
  { label: 'Active tab label (nav lens)', fg: 'onPrimaryContainer', bg: 'primaryContainer', kind: 'text' },
  { label: 'Primary button label', fg: 'onAction', bg: 'action', kind: 'text' },
  { label: 'Secondary button label', fg: 'actionInk', bg: 'bg', kind: 'text' },
  { label: 'Call 112 button label', fg: 'onError', bg: 'error', kind: 'text' },
  { label: 'Saved chip', fg: 'onPrimaryContainer', fgUi: 'chipText', bg: 'highlight', bgUi: 'chipBg', kind: 'text' },
  { label: 'Try / Call pill and outlined labels on cards', fg: 'actionInk', bg: 'surface', kind: 'text' },
  { label: 'Toast message', fg: 'onInverse', bg: 'inverse', kind: 'text' },
  { label: 'Text field and Back pill borders', fg: 'outline', bg: 'bg', kind: 'ui' },
  { label: 'Switch / checkbox when on', fg: 'primary', bg: 'bg', kind: 'ui' },
  { label: 'Primary button shape', fg: 'action', bg: 'bg', kind: 'advice' },
];

export const MIN_RATIO = { text: 4.5, ui: 3, advice: 3 } as const;
export const AAA_TEXT_RATIO = 7;

/** Relative luminance of a hex colour (WCAG definition). */
export function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio between two colours, from 1 (same) to 21 (black on white). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export type PairResult = ContrastPair & {
  fgHex: string;
  bgHex: string;
  ratio: number;
  needed: number;
  pass: boolean;
  /** text only: also meets the strict AAA level */
  aaa: boolean;
  /** for pairs that miss the target: the closest foreground colour that would pass */
  suggestion?: string;
};

export type SchemeResult = {
  scheme: Scheme;
  pairs: PairResult[];
  passed: number;
  /** below a WCAG AA requirement */
  failed: PairResult[];
  /** below the best-practice advice only */
  warnings: PairResult[];
  /** the weakest pair relative to what it needs */
  weakest: PairResult;
};

export function auditScheme(scheme: Scheme): SchemeResult {
  const ui = componentColors(scheme);
  const pairs = CONTRAST_PAIRS.map((p) => {
    const fgHex = p.fgUi ? ui[p.fgUi] : scheme.colors[p.fg];
    const bgHex = p.bgUi ? ui[p.bgUi] : scheme.colors[p.bg];
    const ratio = contrastRatio(fgHex, bgHex);
    const needed = MIN_RATIO[p.kind];
    const pass = ratio >= needed;
    return {
      ...p,
      fgHex,
      bgHex,
      ratio,
      needed,
      pass,
      aaa: p.kind === 'text' && ratio >= AAA_TEXT_RATIO,
      suggestion: pass ? undefined : suggestColor(fgHex, bgHex, needed),
    };
  });
  const failed = pairs.filter((p) => !p.pass && p.kind !== 'advice');
  const warnings = pairs.filter((p) => !p.pass && p.kind === 'advice');
  const weakest = pairs.reduce((w, p) => (p.ratio / p.needed < w.ratio / w.needed ? p : w));
  return { scheme, pairs, passed: pairs.filter((p) => p.pass).length, failed, warnings, weakest };
}

const toHex = (rgb: number[]) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
const toRgb = (hex: string) => [0, 2, 4].map((i) => parseInt(hex.replace('#', '').slice(i, i + 2), 16));

/**
 * Smallest change to `fg` that reaches the needed ratio: mixes it step by step
 * towards black (on a light background) or white (on a dark one), so the hue stays the same.
 */
export function suggestColor(fg: string, bg: string, needed: number): string | undefined {
  const target = luminance(bg) > 0.18 ? [0, 0, 0] : [255, 255, 255];
  const from = toRgb(fg);
  for (let t = 0.01; t <= 1; t += 0.01) {
    const mixed = toHex(from.map((c, i) => c + (target[i] - c) * t));
    if (contrastRatio(mixed, bg) >= needed) return mixed;
  }
  return undefined;
}

/** "4.52 : 1" */
export const formatRatio = (r: number) => `${r.toFixed(2)} : 1`;
