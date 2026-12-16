import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { Button, ErrorNote } from '../components/ui';
import { USE_MOCK } from '../config';
import { useTheme } from '../theme';

const DEMO = ['admin', 'hm', 'vp', 'teacher', 'student', 'parent'];

export default function Login() {
  const t = useTheme();
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!username || !password) { setError('Enter your username and password.'); return; }
    setBusy(true); setError(null);
    try { await signIn(username, password); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };

  const input = [styles.input, { color: t.text, borderColor: t.border, backgroundColor: t.card }];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg, justifyContent: 'center', padding: 24 }}>
      <View style={{ gap: 14, maxWidth: 420, width: '100%', alignSelf: 'center' }}>
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <View style={[styles.logo, { backgroundColor: t.primary }]}><Text style={{ color: '#fff', fontSize: 26, fontWeight: '800' }}>APS</Text></View>
          <Text style={{ fontSize: 26, fontWeight: '700', color: t.text, marginTop: 12 }}>APS Dashboard</Text>
          <Text style={{ color: t.muted, marginTop: 4 }}>Sign in with your school account</Text>
        </View>
        <TextInput style={input} placeholder="Username or email" placeholderTextColor={t.muted} autoCapitalize="none" autoCorrect={false}
          textContentType="username" autoComplete="username" value={username} onChangeText={setUsername} />
        <TextInput style={input} placeholder="Password" placeholderTextColor={t.muted} secureTextEntry textContentType="password"
          autoComplete="password" value={password} onChangeText={setPassword} onSubmitEditing={submit} />
        {error ? <ErrorNote message={error} /> : null}
        <Button label={busy ? 'Signing in…' : 'Sign in'} onPress={submit} disabled={busy} />
        {USE_MOCK ? (
          <View style={{ marginTop: 8 }}>
            <Text style={{ color: t.muted, textAlign: 'center', marginBottom: 8 }}>Demo mode: tap a role (password "demo")</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {DEMO.map((r) => (
                <Pressable key={r} onPress={() => { setUsername(r); setPassword('demo'); }}
                  style={{ borderWidth: 1, borderColor: t.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}>
                  <Text style={{ color: t.text }}>{r}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  logo: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
