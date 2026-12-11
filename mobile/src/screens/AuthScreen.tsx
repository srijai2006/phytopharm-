import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  enterGuestPreview,
  isSupabaseConfigured,
  registerUser,
  SessionUser,
  signInUser,
} from '../lib/supabase';
import { COLORS, sharedStyles } from '../theme';

type Props = {
  onAuthenticated: (user: SessionUser) => void;
};

export function AuthScreen({ onAuthenticated }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const handleSubmit = async () => {
    setNotice(null);
    if (!email.trim() || !password.trim()) {
      setNotice({ type: 'error', text: 'Enter both email and password.' });
      return;
    }
    if (mode === 'register' && (!username.trim() || password.length < 6)) {
      setNotice({ type: 'error', text: 'Enter a username and a password of at least 6 characters.' });
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await signInUser(email, password);
        if (!res.ok || !res.user) {
          setNotice({ type: 'error', text: res.error || 'Sign in failed.' });
          return;
        }
        onAuthenticated(res.user);
      } else {
        const res = await registerUser(username, email, password);
        if (!res.ok || !res.user) {
          setNotice({ type: 'error', text: res.error || 'Registration failed.' });
          return;
        }
        if (res.needsConfirmation) {
          setNotice({
            type: 'success',
            text: 'Account created! Check your inbox to confirm, or explore via Enter Platform below.',
          });
          return;
        }
        onAuthenticated(res.user);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEnterPlatform = async () => {
    const guest = await enterGuestPreview();
    onAuthenticated(guest);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brandBox}>
          <View style={styles.logoBadge}>
            <Ionicons name="leaf" size={32} color="#FFFFFF" />
          </View>
          <Text style={styles.title}>PhytoPharm Bridge</Text>
          <Text style={styles.subtitle}>
            Allopathy-to-Siddha Intelligence & Cross-Device Patient Portal
          </Text>
        </View>

        <View style={sharedStyles.card}>
          <View style={styles.segment}>
            <TouchableOpacity
              style={[styles.segBtn, mode === 'login' && styles.segBtnActive]}
              onPress={() => {
                setMode('login');
                setNotice(null);
              }}
            >
              <Text style={[styles.segText, mode === 'login' && styles.segTextActive]}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, mode === 'register' && styles.segBtnActive]}
              onPress={() => {
                setMode('register');
                setNotice(null);
              }}
            >
              <Text style={[styles.segText, mode === 'register' && styles.segTextActive]}>Register</Text>
            </TouchableOpacity>
          </View>

          {mode === 'register' && (
            <View>
              <Text style={sharedStyles.label}>Full Name / Username</Text>
              <TextInput
                style={sharedStyles.input}
                placeholder="e.g. Ananya Krishnan"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="words"
              />
            </View>
          )}

          <Text style={sharedStyles.label}>Email Address</Text>
          <TextInput
            style={sharedStyles.input}
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={sharedStyles.label}>Password</Text>
          <TextInput
            style={sharedStyles.input}
            placeholder="Minimum 6 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {notice && (
            <View
              style={[
                styles.noticeBox,
                {
                  backgroundColor: notice.type === 'error' ? COLORS.dangerSoft : COLORS.safeSoft,
                  borderColor: notice.type === 'error' ? '#FECACA' : '#A7F3D0',
                },
              ]}
            >
              <Text
                style={{
                  color: notice.type === 'error' ? COLORS.danger : COLORS.primaryDark,
                  fontWeight: '600',
                  fontSize: 13,
                }}
              >
                {notice.text}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[sharedStyles.primaryBtn, loading && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={sharedStyles.primaryBtnText}>
                  {mode === 'login' ? 'Sign In to PhytoPharm' : 'Create Account'}
                </Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.guestBtn} onPress={handleEnterPlatform}>
            <Text style={styles.guestBtnText}>Enter Platform (Explore All Modules)</Text>
          </TouchableOpacity>

          <Text style={styles.syncHint}>
            {isSupabaseConfigured
              ? 'Supabase Cloud Sync Active — Same account works on Web & Mobile.'
              : 'Offline Storage Mode — Set EXPO_PUBLIC_SUPABASE_URL to enable cloud sync.'}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  brandBox: { alignItems: 'center', marginBottom: 24 },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.text },
  subtitle: { fontSize: 13, color: COLORS.muted, textAlign: 'center', marginTop: 4 },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF' },
  segText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  segTextActive: { color: COLORS.primaryDark },
  noticeBox: { padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  guestBtn: {
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  guestBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.primaryDark },
  syncHint: { fontSize: 11, color: COLORS.muted, textAlign: 'center', marginTop: 14 },
});
