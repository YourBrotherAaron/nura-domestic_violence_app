/**
 * RESEARCH SPIKE, option B: theme scope for our own M3 components.
 * Sets the CSS variables behind the `m3-*` Tailwind colours, and also exposes
 * the raw hex values for props that classes can't reach (Switch, icons, placeholders).
 */
import { vars } from 'nativewind';
import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

import { hexToRgbChannels, m3Dark, m3Light, toKebab, type M3Colors } from '@/spike/tokens';

const toVars = (c: M3Colors) =>
  vars(Object.fromEntries(Object.entries(c).map(([k, v]) => [`--m3-${toKebab(k)}`, hexToRgbChannels(v)])));

const lightVars = toVars(m3Light);
const darkVars = toVars(m3Dark);

const ColorsContext = createContext<M3Colors>(m3Light);
export const useM3Colors = () => useContext(ColorsContext);

export function M3ThemeScope({
  dark,
  transparent,
  children,
}: {
  dark: boolean;
  /** true for overlays (dialogs) that should not paint the surface colour */
  transparent?: boolean;
  children: ReactNode;
}) {
  return (
    <ColorsContext.Provider value={dark ? m3Dark : m3Light}>
      <View style={[{ flex: 1 }, dark ? darkVars : lightVars]} className={transparent ? undefined : 'bg-m3-surface'}>
        {children}
      </View>
    </ColorsContext.Provider>
  );
}
