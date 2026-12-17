/**
 * Nura colour schemes.
 *
 * Every component uses colour ROLES (primary, action, surface, ...), never hex codes.
 * A scheme fills in a hex value for every role, so switching scheme (or picking the
 * final palette later) only means changing the values in this file.
 *
 * The roles and values match the clickable prototype (destina7/domesticViolencePrototype,
 * src/index.css), which follows Material Design 3 naming.
 *
 *   bg / surface / container / container-high   backgrounds, from back to front
 *   on-surface / on-surface-var                 main text / secondary text
 *   outline / outline-var                       strong border / subtle border
 *   primary (+ container)                       selected states, switches, checks
 *   highlight                                   "strong" cards, selected rows
 *   action (+ hover, ink)                       main buttons / outline button text
 *   error                                       only for danger (Call 112)
 *   inverse                                     toasts / snackbars
 */

export type ColorRoles = {
  bg: string;
  surface: string;
  container: string;
  containerHigh: string;
  onSurface: string;
  onSurfaceVar: string;
  outline: string;
  outlineVar: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  highlight: string;
  action: string;
  onAction: string;
  actionHover: string;
  actionInk: string;
  error: string;
  onError: string;
  inverse: string;
  onInverse: string;
};

export type SchemeId = 'none' | 'recommended' | 'experimental';

/**
 * Colours for a few components that need more than one role, worked out from the roles
 * by `componentColors()` below. Most schemes use the defaults; B · Experimental (dark)
 * overrides some of them, like the prototype does in index.css.
 */
export type ComponentColors = {
  /** the summary card at the top of Home and Saved (elevated, light green tint) */
  summary: string;
  /** the "Saved" chip */
  chipBg: string;
  chipText: string;
  /** main and muted text inside a strong (highlight) card, the summary card and a selected row */
  strongText: string;
  /** the icon on the summary card */
  strongIcon: string;
  /** the font of the main text in those cards: bold where it has the same colour as the subtext */
  strongFont: 'Manrope_600SemiBold' | 'Manrope_700Bold';
  strongMuted: string;
  /** a switch that is on: track and knob */
  switchOn: string;
  switchKnobOn: string;
  /** the moving bars on the voice note screen */
  wave: string;
  /** the camera shutter: the centre and the gap between centre and ring */
  shutterCenter: string;
  shutterGap: string;
  /** the floating glass nav: tinted (B) and plain (A) glass, and its hairline edge */
  glassTinted: string;
  glassPlain: string;
  glassEdge: string;
  /** CSS box-shadow of the glass nav (lifts it off the screen) */
  glassShadow: string;
  /** the cover app: the block behind its greeting, and the ring during a "focus session" (recording) */
  coverBackdrop: string;
  coverFocus: string;
};

export type Scheme = {
  id: SchemeId;
  label: string;
  description: string;
  /** dark scheme: the phone's status bar uses light text */
  dark?: boolean;
  colors: ColorRoles;
  /** colours that differ from the defaults in componentColors() */
  overrides?: Partial<ComponentColors>;
};

export const SCHEMES: Record<SchemeId, Scheme> = {
  none: {
    id: 'none',
    label: 'None',
    description: 'No colour, the greyscale look the prototype was first tested in, kept to compare against.',
    colors: {
      bg: '#fafafa',
      surface: '#fafafa',
      container: '#f0f0f0',
      containerHigh: '#e3e3e3',
      onSurface: '#1a1a1a',
      onSurfaceVar: '#454545',
      outline: '#777777',
      outlineVar: '#c7c7c7',
      primary: '#1a1a1a',
      onPrimary: '#ffffff',
      primaryContainer: '#d4d4d4',
      onPrimaryContainer: '#1a1a1a',
      highlight: '#e3e3e3',
      action: '#1a1a1a',
      onAction: '#ffffff',
      actionHover: '#333333',
      actionInk: '#1a1a1a',
      error: '#1a1a1a',
      onError: '#ffffff',
      inverse: '#2e2e2e',
      onInverse: '#ffffff',
    },
  },
  recommended: {
    id: 'recommended',
    label: 'A · Recommended',
    description:
      'From the trauma-informed colour research: oatmeal background, muted green, blue for buttons, red only for Call 112.',
    colors: {
      bg: '#f5f1ea',
      surface: '#fbf9f5',
      container: '#eee8de',
      containerHigh: '#e4ddd1',
      onSurface: '#26343a',
      onSurfaceVar: '#55676a',
      outline: '#7e8b8c',
      outlineVar: '#ddd5c9',
      primary: '#3e7a63',
      onPrimary: '#ffffff',
      primaryContainer: '#d3e6da',
      onPrimaryContainer: '#1f4a3b',
      highlight: '#e4eee7',
      action: '#3f6690',
      onAction: '#ffffff',
      actionHover: '#375a80',
      actionInk: '#3f6690',
      error: '#b23a3a',
      onError: '#ffffff',
      inverse: '#26343a',
      onInverse: '#f5f1ea',
    },
  },
  experimental: {
    id: 'experimental',
    label: 'B · Experimental',
    description:
      'Dark, after the iPhone Calculator: dark greys, light grey, bright orange for actions, so the orange recording dot on iPhone stands out less.',
    dark: true,
    colors: {
      bg: '#1c1c1e',
      surface: '#2c2c2e',
      container: '#3a3a3c',
      containerHigh: '#58585b',
      onSurface: '#f2f2f7',
      onSurfaceVar: '#aeaeb2',
      outline: '#8e8e93',
      outlineVar: '#3a3a3c',
      primary: '#d1d1d6',
      onPrimary: '#1c1c1e',
      primaryContainer: '#505053',
      onPrimaryContainer: '#f2f2f7',
      highlight: '#444446',
      action: '#ff9f0a',
      onAction: '#1c1c1e',
      actionHover: '#f09000',
      actionInk: '#ff9f0a',
      error: '#c8352c',
      onError: '#ffffff',
      inverse: '#e5e5ea',
      onInverse: '#1c1c1e',
    },
    overrides: {
      // the highlighted cards: a lighter grey with orange text, the main text in bold to tell it from the
      // subtext. The orange is about 4.7:1 here; on a lighter grey than this it drops under 4.5:1.
      summary: '#444446',
      strongText: '#ff9f0a',
      strongMuted: '#ff9f0a',
      strongIcon: '#ff9f0a',
      strongFont: 'Manrope_700Bold',
      // Saved chips: a grey pill with orange text (orange on the lighter grey would be under 4.5:1)
      chipBg: '#3a3a3c',
      chipText: '#ff9f0a',
      // switches on in orange with a white knob, like iOS
      switchOn: '#ff9f0a',
      switchKnobOn: '#ffffff',
      wave: '#ff9f0a',
      // the shutter: an orange ring around a light grey centre, with a dark gap
      shutterCenter: '#aeaeb2',
      shutterGap: '#1c1c1e',
      // on dark, the light rim of the glass drew a bright outline, so it is toned down
      glassEdge: 'rgba(255, 255, 255, 0.10)',
      coverFocus: '#ff9f0a',
      glassShadow: '0px 10px 28px rgba(0, 0, 0, 0.45), 0px 1px 4px rgba(0, 0, 0, 0.3)',
    },
  },
};

/** '#3f6690', 0.4 -> 'rgba(63, 102, 144, 0.4)' */
export const withAlpha = (hex: string, alpha: number) => `rgba(${hexToRgbChannels(hex).split(' ').join(', ')}, ${alpha})`;

/** Mixes two colours, like CSS color-mix(in srgb, a p%, b). */
export const mix = (a: string, b: string, p: number) => {
  const [ra, ga, ba] = hexToRgbChannels(a).split(' ').map(Number);
  const [rb, gb, bb] = hexToRgbChannels(b).split(' ').map(Number);
  const c = (x: number, y: number) => Math.round(x * p + y * (1 - p)).toString(16).padStart(2, '0');
  return `#${c(ra, rb)}${c(ga, gb)}${c(ba, bb)}`;
};

/** The component colours of a scheme: the defaults below, with the scheme's own overrides on top. */
export function componentColors(scheme: Scheme): ComponentColors {
  const c = scheme.colors;
  return {
    summary: mix(c.highlight, c.surface, 0.6),
    chipBg: c.highlight,
    chipText: c.onPrimaryContainer,
    strongText: c.onSurface,
    strongMuted: c.onSurfaceVar,
    strongIcon: c.primary,
    strongFont: 'Manrope_600SemiBold',
    switchOn: c.primary,
    switchKnobOn: c.onPrimary,
    wave: c.primary,
    shutterCenter: c.surface,
    shutterGap: c.surface,
    glassTinted: withAlpha(c.primaryContainer, 0.4),
    glassPlain: withAlpha(c.surface, 0.5),
    glassEdge: 'rgba(255, 255, 255, 0.3)',
    glassShadow: '0px 10px 28px rgba(20, 20, 20, 0.14), 0px 1px 4px rgba(20, 20, 20, 0.08)',
    coverBackdrop: c.primaryContainer,
    coverFocus: '#e8982e',
    ...scheme.overrides,
  };
}

/** The glass nav's tint (Demo controls): A = clear glass, B = tinted with the secondary colour. */
export type NavTint = 'plain' | 'tinted';
export const DEFAULT_NAV_TINT: NavTint = 'plain';

/** The coloured block behind the cover app's greeting (Demo controls). Set to 'off' for the plain version. */
export type CoverBackdrop = 'on' | 'off';
export const DEFAULT_COVER_BACKDROP: CoverBackdrop = 'on';

/** The cover app's look (Demo controls): A = built from the app's own components, B = close to the Figma design. */
export type CoverDesign = 'nura' | 'figma';
export const DEFAULT_COVER_DESIGN: CoverDesign = 'figma';

/** The colours of a new habit in cover design B. Mid tones, so they work in every scheme. */
export const HABIT_COLORS = {
  blue: '#4f7fae',
  green: '#4a8a70',
  ochre: '#b07a35',
  rose: '#b5607a',
  violet: '#8069b0',
  slate: '#66808a',
} as const;
export type HabitColor = keyof typeof HABIT_COLORS;

export const SCHEME_IDS = Object.keys(SCHEMES) as SchemeId[];

/** The scheme the app starts with. Change this one line once the team picks a palette. */
export const DEFAULT_SCHEME: SchemeId = 'recommended';

/** The list of role names, used by tailwind.config.js to create the `nura-*` colour classes. */
export const ROLE_NAMES = Object.keys(SCHEMES.none.colors) as (keyof ColorRoles)[];

export const toKebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** '#3f6690' -> '63 102 144' (the format Tailwind needs for opacity modifiers like bg-nura-action/50) */
export const hexToRgbChannels = (hex: string) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};
