import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { AuthShell, DemoNote, authStyles } from '@/components/AuthShell';
import { Button, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { accountId, CODE_LENGTH, RESEND_AFTER_S } from '@/lib/auth';
import { useStore } from '@/store/useStore';

const ERRORS = {
  wrong: 'That code isn’t right. Check it and try again.',
  expired: 'That code has expired. Send a new one.',
  'too-many': 'Too many tries. Send a new code.',
} as const;

export default function VerifyScreen() {
  const { channel, to } = useLocalSearchParams<{ channel: 'phone' | 'email'; to: string }>();
  const id = channel === 'phone' ? accountId.phone(to) : accountId.email(to);

  const pending = useStore((s) => (s.pendingCode?.accountId === id ? s.pendingCode : null));
  const existing = useStore((s) => s.accounts[id]?.account);
  const sendCode = useStore((s) => s.sendCode);
  const checkCode = useStore((s) => s.checkCode);
  const signIn = useStore((s) => s.signIn);

  const [code, setCode] = useState('');
  const [error, setError] = useState<keyof typeof ERRORS | null>(null);
  const [wait, setWait] = useState(RESEND_AFTER_S);

  // Codes aren't persisted, so after an app reload send a fresh one.
  useEffect(() => {
    if (!pending) sendCode(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const verify = (value: string) => {
    const result = checkCode(id, value);
    if (result !== 'ok') {
      setError(result);
      if (result === 'wrong') setCode('');
      return;
    }
    signIn(existing ?? { id, method: channel === 'phone' ? 'phone' : 'email', identifier: to, createdAt: Date.now() });
  };

  const onChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(digits);
    if (error === 'wrong') setError(null);
    if (digits.length === CODE_LENGTH) verify(digits);
  };

  const resend = () => {
    sendCode(id);
    setCode('');
    setError(null);
    setWait(RESEND_AFTER_S);
  };

  const mustResend = error === 'expired' || error === 'too-many';

  return (
    <AuthShell
      title="Enter your code"
      subtitle={`We sent a ${CODE_LENGTH}-digit code to ${to}.`}
      footer={<Button title="Verify" disabled={code.length < CODE_LENGTH || mustResend} onPress={() => verify(code)} />}>
      {pending && (
        <DemoNote>
          Demo mode, so nothing was actually {channel === 'phone' ? 'texted' : 'emailed'}. Your code is{' '}
          <T style={{ fontWeight: '800', letterSpacing: 2 }}>{pending.code}</T>
        </DemoNote>
      )}

      <TextInput
        value={code}
        onChangeText={onChange}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete={channel === 'phone' ? 'sms-otp' : 'one-time-code'}
        maxLength={CODE_LENGTH}
        autoFocus
        editable={!mustResend}
        placeholder={'•'.repeat(CODE_LENGTH)}
        placeholderTextColor={Colors.inkMuted}
        accessibilityLabel="Verification code"
        style={[authStyles.input, styles.code, !!error && { borderColor: Colors.pass }]}
      />
      {!!error && (
        <T variant="small" style={{ color: Colors.pass }}>
          {ERRORS[error]}
        </T>
      )}

      <Pressable onPress={resend} disabled={wait > 0 && !mustResend} hitSlop={8} accessibilityRole="button">
        <T variant="small" style={{ fontWeight: '700', color: wait > 0 && !mustResend ? Colors.inkMuted : Colors.primary }}>
          {wait > 0 && !mustResend ? `Resend code in ${wait}s` : 'Send a new code'}
        </T>
      </Pressable>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  code: { fontSize: 28, fontWeight: '800', letterSpacing: 12, textAlign: 'center', paddingVertical: 16 },
});
