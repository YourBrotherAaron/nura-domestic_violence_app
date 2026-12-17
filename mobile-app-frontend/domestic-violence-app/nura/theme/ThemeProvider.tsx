/**
 * Puts the active scheme's colours on the screen.
 *
 * - For NativeWind classes (bg-nura-action, text-nura-on-surface, ...) it sets the
 *   CSS variables behind them with `vars()`.
 * - For props that classes can't reach (icon colours, placeholder text, svg strokes)
 *   it exposes the raw hex values through `useNuraTheme().colors`.
 * - For the few components that mix roles (summary card, Saved chip, glass nav, ...) it
 *   exposes `useNuraTheme().ui`, worked out per scheme in schemes.ts.
 */
import { StatusBar } from 'expo-status-bar';
import { vars } from 'nativewind';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import {
  DEFAULT_COVER_BACKDROP,
  DEFAULT_COVER_DESIGN,
  DEFAULT_NAV_TINT,
  DEFAULT_SCHEME,
  SCHEMES,
  componentColors,
  hexToRgbChannels,
  toKebab,
  type ColorRoles,
  type ComponentColors,
  type CoverBackdrop,
  type CoverDesign,
  type NavTint,
  type SchemeId,
} from './schemes';

type ThemeValue = {
  schemeId: SchemeId;
  setSchemeId: (id: SchemeId) => void;
  colors: ColorRoles;
  ui: ComponentColors;
  dark: boolean;
  navTint: NavTint;
  setNavTint: (t: NavTint) => void;
  coverBackdrop: CoverBackdrop;
  setCoverBackdrop: (b: CoverBackdrop) => void;
  coverDesign: CoverDesign;
  setCoverDesign: (d: CoverDesign) => void;
};

const ThemeContext = createContext<ThemeValue | null>(null);

const toCssVars = (colors: Partial<ColorRoles>) =>
  vars(
    Object.fromEntries(
      Object.entries(colors).map(([role, hex]) => [`--nura-${toKebab(role)}`, hexToRgbChannels(hex)]),
    ),
  );

// Built once, so switching scheme is just picking another object.
const CSS_VARS = Object.fromEntries(
  Object.values(SCHEMES).map((s) => [s.id, toCssVars(s.colors)]),
) as Record<SchemeId, ReturnType<typeof vars>>;
const UI = Object.fromEntries(Object.values(SCHEMES).map((s) => [s.id, componentColors(s)])) as Record<SchemeId, ComponentColors>;

/** CSS variables for the inside of a strong card: its text can differ from the screen's (orange in the dark scheme). */
export const strongCardVars = (ui: ComponentColors) => toCssVars({ onSurface: ui.strongText, onSurfaceVar: ui.strongMuted });

/** The same two variables with the screen's own colours, for a row that switches between selected and not. */
export const plainCardVars = (c: ColorRoles) => toCssVars({ onSurface: c.onSurface, onSurfaceVar: c.onSurfaceVar });

export function NuraThemeProvider({ children }: { children: ReactNode }) {
  const [schemeId, setSchemeId] = useState<SchemeId>(DEFAULT_SCHEME);
  const [navTint, setNavTint] = useState<NavTint>(DEFAULT_NAV_TINT);
  const [coverBackdrop, setCoverBackdrop] = useState<CoverBackdrop>(DEFAULT_COVER_BACKDROP);
  const [coverDesign, setCoverDesign] = useState<CoverDesign>(DEFAULT_COVER_DESIGN);
  const dark = !!SCHEMES[schemeId].dark;
  const value = useMemo(
    () => ({
      schemeId,
      setSchemeId,
      colors: SCHEMES[schemeId].colors,
      ui: UI[schemeId],
      dark,
      navTint,
      setNavTint,
      coverBackdrop,
      setCoverBackdrop,
      coverDesign,
      setCoverDesign,
    }),
    [schemeId, dark, navTint, coverBackdrop, coverDesign],
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={[{ flex: 1 }, CSS_VARS[schemeId]]} className="bg-nura-bg">
        <StatusBar style={dark ? 'light' : 'dark'} />
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useNuraTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useNuraTheme must be used inside <NuraThemeProvider>');
  return ctx;
}
