// Setup 4/4 · Create an account (from "New here? Create an account" on Sign in)
//
// Like sign in, a failure never says why: "this email is already registered" would tell someone
// that the email has a Nura account (decision 3). After creating the account the app signs in
// straight away and stays signed in (decision 2).
import { useState } from 'react';

import { useAuth } from '@/nura/auth/AuthProvider';
import { Notice, OFFLINE_NOTICE } from '@/nura/components';
import { Button, Content, Hint, Screen, TextField, Title, TopBar } from '@/nura/components/ui';
import { back, startFresh, swap } from '@/nura/navigation';

const MIN_PASSWORD = 8;

type Problem = 'failed' | 'offline' | 'missing' | 'short' | null;

export default function RegisterScreen() {
  const { register } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState<Problem>(null);
  const [busy, setBusy] = useState(false);

  const change = (set: (v: string) => void) => (v: string) => {
    set(v);
    setProblem(null);
  };

  const submit = async () => {
    if (busy) return;
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) return setProblem('missing');
    if (password.length < MIN_PASSWORD) return setProblem('short');
    setBusy(true);
    const result = await register(firstName, lastName, email, password);
    setBusy(false);
    if (result === 'ok') startFresh('home');
    else setProblem(result);
  };

  return (
    <Screen>
      <TopBar title="Nura" onBack={back} />
      <Content>
        <Title>Create your account</Title>
        {/* The backend needs a first and last name; a nickname works just as well */}
        <TextField label="First name or nickname" value={firstName} onChangeText={change(setFirstName)} autoComplete="given-name" />
        <TextField label="Last name" value={lastName} onChangeText={change(setLastName)} autoComplete="family-name" />
        <TextField
          label="Email"
          value={email}
          onChangeText={change(setEmail)}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="username"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={change(setPassword)}
          placeholder="At least 8 characters"
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          onSubmitEditing={submit}
        />
        <Hint className="text-left">Use an email that only you can read.</Hint>
        {problem === 'missing' && <Notice icon="info" title="A few details are missing." text="Fill in every field to create your account." />}
        {problem === 'short' && <Notice icon="info" title="That password is too short." text="Use at least 8 characters." />}
        {problem === 'failed' && (
          <Notice icon="info" title="We couldn't create your account." text="Check your details and try again, or sign in if you already have an account." />
        )}
        {problem === 'offline' && <Notice {...OFFLINE_NOTICE} />}
        <Button onPress={submit} disabled={busy}>
          {busy ? 'Creating your account…' : 'Create account'}
        </Button>
        <Button variant="link" onPress={() => swap('signIn')}>
          I already have an account
        </Button>
      </Content>
    </Screen>
  );
}
