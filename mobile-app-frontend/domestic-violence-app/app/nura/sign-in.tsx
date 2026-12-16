// Setup 5/5 · Sign in (demo: any email and password work)
//
// The error never says which of the two was wrong: "that password does not match" would tell
// someone trying an email (a hacker, or an abuser checking a partner's email) that it has a Nura
// account. The real login and password reset must also answer the same way, in the same time,
// for an email with no account.
import { useState } from 'react';
import { View } from 'react-native';

import { Body, Button, Card, Content, Icon, Muted, Screen, SkeletonLine, Spacer, TextField, Title, TopBar, type IconName } from '@/nura/components/ui';
import { back, startFresh } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';

/** A neutral notice: not green (that means "safe, saved") and not red (that is only for Call 112). */
function Notice({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <View accessibilityRole="alert" className="w-full flex-row items-start gap-3 rounded-xl border border-nura-outline-var bg-nura-surface p-3">
      <Icon name={icon} size={22} />
      <View className="flex-1 gap-1">
        <Body strong>{title}</Body>
        <Muted>{text}</Muted>
      </View>
    </View>
  );
}

export default function SignInScreen() {
  const { takeFailure } = useNura();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // TODO: call the login endpoint in services/api.ts
  const signIn = () => {
    setResetSent(false);
    if (takeFailure('password')) setError(true);
    else startFresh('home');
  };

  return (
    <Screen>
      <TopBar title="Nura" onBack={back} />
      <Content>
        <Title>Welcome back</Title>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            setError(false);
          }}
          placeholder="••••••••"
          secureTextEntry
          autoComplete="password"
        />
        {error && !resetSent && (
          <Notice icon="info" title="We couldn't sign you in." text="The email or password is not right. Check both and try again." />
        )}
        {/* Says the same whether or not the email has an account, so it gives nothing away either. */}
        {resetSent && (
          <Notice icon="mail" title="Check your email" text="If there's an account with this email, we've sent a link to set a new password." />
        )}
        <Button onPress={signIn}>Sign in</Button>
        <Button variant="secondary" onPress={() => startFresh('home')}>
          New here? Create an account
        </Button>
        {/* Always there, so a failed sign-in is never a dead end. TODO: the reset endpoint */}
        {!resetSent && (
          <Button variant="link" onPress={() => setResetSent(true)}>
            Forgot password?
          </Button>
        )}
        <Spacer />
        <Card strong>
          <Body strong className="text-[13px]">
            What Nura stores
          </Body>
          <SkeletonLine width="95%" />
          <SkeletonLine width="65%" />
        </Card>
      </Content>
    </Screen>
  );
}
