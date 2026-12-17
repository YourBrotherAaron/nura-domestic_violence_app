// Setup 4/4 · Sign in
//
// The error never says which of the two was wrong: "that password does not match" would tell
// someone trying an email (a hacker, or an abuser checking a partner's email) that it has a Nura
// account. The backend answers the same way for every failure too (decision 3).
import { useState } from 'react';

import { useAuth } from '@/nura/auth/AuthProvider';
import { Notice, OFFLINE_NOTICE } from '@/nura/components';
import { Body, Button, Card, Content, Screen, SkeletonLine, Spacer, TextField, Title, TopBar } from '@/nura/components/ui';
import { back, go, startFresh } from '@/nura/navigation';
import { useNura } from '@/nura/state/NuraProvider';

type Problem = 'failed' | 'offline' | 'reset' | null;

export default function SignInScreen() {
  const { takeFailure } = useNura();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState<Problem>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    // Demo controls can force a failure, to show the notice without a real account
    if (takeFailure('password')) return setProblem('failed');
    if (!email.trim() || !password) return setProblem('failed');
    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);
    if (result === 'ok') startFresh('home');
    else setProblem(result);
  };

  return (
    <Screen>
      <TopBar title="Nura" onBack={back} />
      <Content>
        <Title>Welcome back</Title>
        <TextField
          label="Email"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            setProblem(null);
          }}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="username"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            setProblem(null);
          }}
          placeholder="••••••••"
          secureTextEntry
          autoComplete="password"
          textContentType="password"
          onSubmitEditing={submit}
        />
        {problem === 'failed' && (
          <Notice icon="info" title="We couldn't sign you in." text="The email or password is not right. Check both and try again." />
        )}
        {problem === 'offline' && <Notice {...OFFLINE_NOTICE} />}
        {/* Says the same whether or not the email has an account, so it gives nothing away either. */}
        {problem === 'reset' && (
          <Notice icon="mail" title="Check your email" text="If there's an account with this email, we've sent a link to set a new password." />
        )}
        <Button onPress={submit} disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
        <Button variant="secondary" onPress={() => go('register')}>
          New here? Create an account
        </Button>
        {/* Always there, so a failed sign-in is never a dead end. TODO: the reset endpoint (phase 4) */}
        {problem !== 'reset' && (
          <Button variant="link" onPress={() => setProblem('reset')}>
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
