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
  const [showLogin, setShowLogin] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const handleEnterPlatform = async () => {
    const guest = await enterGuestPreview();
    onAuthenticated(guest);
  };

  const handleSubmit = async () => {
    setNotice(null);
    if (!email.trim() || !password.trim()) {
      setNotice({ type: 'error', text: 'Please enter both email and password.' });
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
          setNotice({ type: 'error', text: res.error || 'Invalid credentials.' });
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
            text: 'Account created! Check your email to confirm, or click Enter Platform to explore now.',
          });
          return;
        }
        onAuthenticated(res.user);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={sharedStyles.card}>
          <View style={styles.brandBox}>
            <View style={styles.logoBadge}>
              <Ionicons name="leaf" size={28} color={COLORS.primary} />
            </View>
            <Text style={styles.title}>Siddha Botanical Intelligence</Text>
            <Text style={styles.subtitle}>Ancient Siddha Wisdom Powered by Modern AI.</Text>
          </View>

          <TouchableOpacity style={sharedStyles.primaryBtn} onPress={() => void handleEnterPlatform()}>
            <Ionicons name="leaf" size={18} color="#FFFFFF" />
            <Text style={sharedStyles.primaryBtnText}>Enter Platform</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.noAccountNote}>
            No account required — explore the full platform instantly
          </Text>

          <TouchableOpacity
            style={styles.toggleAuthBtn}
            onPress={() => setShowLogin((v) => !v)}
          >
            <Text style={styles.toggleAuthText}>
              {showLogin ? 'Hide Account Form' : 'Sign in or Register to sync data'}
            </Text>
          </TouchableOpacity>

          {showLogin && (
            <View style={{ marginTop: 14 }}>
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
                  <Text style={[styles.segText, mode === 'register' && styles.segTextActive]}>
                    Create Account
                  </Text>
                </TouchableOpacity>
              </View>

              {mode === 'register' && (
                <View>
                  <Text style={sharedStyles.label}>Full Name</Text>
                  <TextInput
                    style={sharedStyles.input}
                    placeholder="Enter your name"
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
                placeholder="Enter your password"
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
                      borderColor: notice.type === 'error' ? '#FECACA' : COLORS.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: notice.type === 'error' ? COLORS.danger : COLORS.primaryDark,
                      fontWeight: '700',
                      fontSize: 12,
                    }}
                  >
                    {notice.text}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.darkSubmitBtn, loading && { opacity: 0.7 }]}
                onPress={() => void handleSubmit()}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={sharedStyles.primaryBtnText}>
                    {mode === 'login' ? 'Login & Enter' : 'Create Account & Enter'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.syncHint}>
            {isSupabaseConfigured
              ? 'Supabase Cross-Device Cloud Sync Active'
              : 'Local Storage Mode'}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 18 },
  brandBox: { alignItems: 'center', marginBottom: 22 },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.safeSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.text, textAlign: 'center' },
  subtitle: { fontSize: 13, color: COLORS.muted, textAlign: 'center', marginTop: 6, fontWeight: '600' },
  noAccountNote: { fontSize: 12, color: COLORS.muted, textAlign: 'center', marginTop: 12, marginBottom: 16 },
  toggleAuthBtn: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFFFFF',
  },
  toggleAuthText: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  segment: { flexDirection: 'row', backgroundColor: '#E3EBE3', borderRadius: 12, padding: 4, marginBottom: 14 },
  segBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF' },
  segText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  segTextActive: { color: COLORS.text },
  noticeBox: { padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  darkSubmitBtn: {
    backgroundColor: '#2D432D',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncHint: { fontSize: 11, color: COLORS.muted, textAlign: 'center', marginTop: 16 },
});
