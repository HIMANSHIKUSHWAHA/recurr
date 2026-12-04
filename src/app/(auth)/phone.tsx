import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AuthShell, authStyles } from '@/components/AuthShell';
import { Button, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { accountId, isValidPhone, normalizePhone } from '@/lib/auth';
import { useStore } from '@/store/useStore';

export default function PhoneScreen() {
  const sendCode = useStore((s) => s.sendCode);
  const [cc, setCc] = useState('+1');
  const [local, setLocal] = useState('');
  const [touched, setTouched] = useState(false);

  const valid = isValidPhone(cc, local);

  const submit = () => {
    setTouched(true);
    if (!valid) return;
    const e164 = normalizePhone(cc, local);
    sendCode(accountId.phone(e164));
    router.push({ pathname: '/verify', params: { channel: 'phone', to: e164 } });
  };

  return (
    <AuthShell
      title="What’s your number?"
      subtitle="We’ll text you a 6-digit code. Your number is never shown on your profile."
      footer={<Button title="Send code" disabled={local.replace(/\D/g, '').length < 6} onPress={submit} />}>
      <View style={{ gap: 6 }}>
        <T variant="label">Phone number</T>
        <View style={styles.row}>
          <TextInput
            value={cc}
            onChangeText={(v) => setCc('+' + v.replace(/\D/g, '').slice(0, 3))}
            keyboardType="phone-pad"
            accessibilityLabel="Country code"
            style={[authStyles.input, styles.cc]}
          />
          <TextInput
            value={local}
            onChangeText={setLocal}
            placeholder="(555) 123-4567"
            placeholderTextColor={Colors.inkMuted}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            autoFocus
            onSubmitEditing={submit}
            accessibilityLabel="Phone number"
            style={[authStyles.input, { flex: 1 }, touched && !valid && { borderColor: Colors.pass }]}
          />
        </View>
        {touched && !valid && (
          <T variant="small" style={{ color: Colors.pass }}>
            That doesn’t look like a full phone number.
          </T>
        )}
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  cc: { width: 76, textAlign: 'center' },
});
