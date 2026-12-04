import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { AuthField, AuthShell } from '@/components/AuthShell';
import { Button, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { accountId, checkPassword, hashPassword, isValidEmail, MIN_PASSWORD, normalizeEmail } from '@/lib/auth';
import { useStore } from '@/store/useStore';

export default function EmailScreen() {
  const accounts = useStore((s) => s.accounts);
  const signIn = useStore((s) => s.signIn);
  const sendCode = useStore((s) => s.sendCode);

  const [stage, setStage] = useState<'email' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const normalized = normalizeEmail(email);
  const id = accountId.email(normalized);
  const existing = accounts[id]?.account;
  const hasPassword = !!existing?.password;

  const emailCode = () => {
    sendCode(id);
    router.push({ pathname: '/verify', params: { channel: 'email', to: normalized } });
  };

  const submitEmail = () => {
    if (!isValidEmail(email)) return setError('Enter a valid email address.');
    setError(null);
    // An account created with a code has no password yet: log in with a code instead.
    if (existing && !hasPassword) return emailCode();
    setStage('password');
  };

  const submitPassword = async () => {
    setError(null);
    if (!hasPassword && password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`);
    setBusy(true);
    try {
      if (existing?.password) {
        if (!(await checkPassword(password, existing.password))) {
          setError('Wrong password. Try again, or email yourself a code.');
          return;
        }
        signIn(existing);
      } else {
        signIn({ id, method: 'email', identifier: normalized, password: await hashPassword(password), createdAt: Date.now() });
      }
    } catch {
      setError('Couldn’t check your password on this device. Use an email code instead.');
    } finally {
      setBusy(false);
    }
  };

  if (stage === 'email') {
    return (
      <AuthShell
        title="What’s your email?"
        subtitle="We’ll use it to log you in. It’s never shown on your profile."
        footer={<Button title="Continue" disabled={!email.trim()} onPress={submitEmail} />}>
        <AuthField
          label="Email"
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            setError(null);
          }}
          placeholder="you@example.com"
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus
          onSubmitEditing={submitEmail}
          error={error}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={hasPassword ? 'Welcome back' : 'Create a password'}
      subtitle={hasPassword ? `Log in as ${normalized}` : `Creating an account for ${normalized}`}
      onBack={() => {
        setStage('email');
        setPassword('');
        setError(null);
      }}
      footer={
        <>
          <Button
            title={busy ? 'Checking…' : hasPassword ? 'Log in' : 'Create account'}
            disabled={busy || !password}
            onPress={submitPassword}
          />
          <Button title={hasPassword ? 'Forgot it? Email me a code' : 'Skip the password, email me a code'} variant="ghost" onPress={emailCode} />
        </>
      }>
      <AuthField
        label="Password"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          setError(null);
        }}
        placeholder={hasPassword ? 'Your password' : `At least ${MIN_PASSWORD} characters`}
        secureTextEntry={!showPw}
        textContentType={hasPassword ? 'password' : 'newPassword'}
        autoComplete={hasPassword ? 'current-password' : 'new-password'}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus
        onSubmitEditing={submitPassword}
        error={error}
      />
      <Pressable onPress={() => setShowPw((v) => !v)} hitSlop={8} accessibilityRole="button">
        <T variant="small" style={{ color: Colors.primary, fontWeight: '700' }}>
          {showPw ? 'Hide password' : 'Show password'}
        </T>
      </Pressable>
    </AuthShell>
  );
}
