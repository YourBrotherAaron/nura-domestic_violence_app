/**
 * Root of the new Nura front-end (design from the team's wireframes).
 * Everything under /nura shares the colour scheme and the app state.
 * The full route map lives in nura/navigation.ts.
 */
import { Stack } from 'expo-router';

import { AuthProvider } from '@/nura/auth/AuthProvider';
import { Toast } from '@/nura/components/ui';
import { registerNuraStack } from '@/nura/navigation';
import { NuraProvider, useNura } from '@/nura/state/NuraProvider';
import { NuraThemeProvider } from '@/nura/theme/ThemeProvider';

// Tabs and the hidden screens swap without a slide, like a tab bar would.
const NO_ANIMATION = ['index', 'home', 'case', 'resources', 'settings', 'cover'];

function NuraStack() {
  const { toast } = useNura();
  return (
    <>
      <Stack
        screenOptions={{ headerShown: false }}
        screenListeners={({ navigation }) => {
          registerNuraStack(navigation);
          return {};
        }}>
        {NO_ANIMATION.map((name) => (
          <Stack.Screen key={name} name={name} options={{ animation: 'none', gestureEnabled: false }} />
        ))}
      </Stack>
      <Toast text={toast} />
    </>
  );
}

export default function NuraLayout() {
  return (
    <NuraThemeProvider>
      <AuthProvider>
        <NuraProvider>
          <NuraStack />
        </NuraProvider>
      </AuthProvider>
    </NuraThemeProvider>
  );
}
