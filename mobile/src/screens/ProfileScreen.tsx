import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PROFILE_TRANSLATIONS } from '../data/siddhaData';
import {
  loadProfile,
  saveProfile,
  sendSmsReminder,
  SessionUser,
  signOutUser,
  UserProfile,
} from '../lib/supabase';
import { ThemeColors } from '../theme';

type Props = {
  user: SessionUser;
  colors: ThemeColors;
  onDarkModeChange: (dark: boolean) => void;
  onSignedOut: () => void;
};

export function ProfileScreen({ user, colors, onDarkModeChange, onSignedOut }: Props) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [smsNumber, setSmsNumber] = useState('');
  const [sendingSms, setSendingSms] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    username: user.username,
    email: user.email,
    contact: '',
    address: '',
    preferred_lang: 'en',
    email_alerts: true,
    sms_alerts: true,
    dark_mode: false,
  });

  useEffect(() => {
    let active = true;
    loadProfile(user)
      .then((p) => {
        if (active) {
          setProfile(p);
          onDarkModeChange(Boolean(p.dark_mode));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, onDarkModeChange]);

  const t = PROFILE_TRANSLATIONS[profile.preferred_lang] || PROFILE_TRANSLATIONS.en;

  const handleSave = async () => {
    setSaving(true);
    try {
      const ok = await saveProfile(user, profile);
      Alert.alert(
        ok ? t.updated : 'Saved Locally',
        ok
          ? 'Profile, language & theme synced across your devices.'
          : 'Updated offline cache; cloud sync will retry later.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReminder = async () => {
    if (!smsNumber.trim()) return;
    setSendingSms(true);
    try {
      const msg = await sendSmsReminder(profile.email, smsNumber.trim(), profile.username);
      Alert.alert(t.smsReminder, msg);
    } finally {
      setSendingSms(false);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    onSignedOut();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <View style={styles.headRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.heading, { color: colors.text }]}>{t.title}</Text>
          <Text style={[styles.sub, { color: colors.muted }]}>{t.subtitle}</Text>
        </View>
        <TouchableOpacity
          style={[styles.logoutPill, { backgroundColor: colors.dangerSoft, borderColor: '#FECACA' }]}
          onPress={() => void handleLogout()}
        >
          <Ionicons name="log-out-outline" size={16} color={colors.danger} />
          <Text style={{ color: colors.danger, fontWeight: '800', fontSize: 12 }}>{t.logout}</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 24 }} />
      ) : (
        <View>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t.identity}</Text>

            <Text style={[styles.label, { color: colors.muted }]}>{t.username}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              value={profile.username}
              onChangeText={(v) => setProfile({ ...profile, username: v })}
            />

            <Text style={[styles.label, { color: colors.muted }]}>{t.email}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              value={profile.email}
              onChangeText={(v) => setProfile({ ...profile, email: v })}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={[styles.label, { color: colors.muted }]}>{t.contact}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              value={profile.contact}
              onChangeText={(v) => setProfile({ ...profile, contact: v })}
              placeholder="+91 9876543210"
              placeholderTextColor={colors.muted}
              keyboardType="phone-pad"
            />

            <Text style={[styles.label, { color: colors.muted }]}>{t.address}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              value={profile.address}
              onChangeText={(v) => setProfile({ ...profile, address: v })}
              placeholder="City, State"
              placeholderTextColor={colors.muted}
            />

            <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={() => void handleSave()} disabled={saving}>
              <Ionicons name="save-outline" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>{saving ? t.saving : t.save}</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t.settings}</Text>

            <Text style={[styles.label, { color: colors.muted }]}>{t.language}</Text>
            <View style={styles.langRow}>
              {[
                ['en', 'English'],
                ['ta', 'தமிழ் (Tamil)'],
              ].map(([code, label]) => (
                <TouchableOpacity
                  key={code}
                  style={[
                    styles.langBtn,
                    { backgroundColor: profile.preferred_lang === code ? colors.primary : colors.inputBg },
                  ]}
                  onPress={() => setProfile({ ...profile, preferred_lang: code })}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: profile.preferred_lang === code ? '#FFFFFF' : colors.muted,
                    }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.switchRow, { borderColor: colors.border }]}>
              <Text style={[styles.switchLabel, { color: colors.text }]}>{t.darkMode}</Text>
              <Switch
                value={profile.dark_mode}
                onValueChange={(v) => {
                  setProfile({ ...profile, dark_mode: v });
                  onDarkModeChange(v);
                }}
                trackColor={{ true: colors.primary }}
              />
            </View>

            <View style={[styles.switchRow, { borderColor: colors.border }]}>
              <Text style={[styles.switchLabel, { color: colors.text }]}>{t.emailAlerts}</Text>
              <Switch
                value={profile.email_alerts}
                onValueChange={(v) => setProfile({ ...profile, email_alerts: v })}
                trackColor={{ true: colors.primary }}
              />
            </View>

            <View style={[styles.switchRow, { borderColor: colors.border }]}>
              <Text style={[styles.switchLabel, { color: colors.text }]}>{t.smsAlerts}</Text>
              <Switch
                value={profile.sms_alerts}
                onValueChange={(v) => setProfile({ ...profile, sms_alerts: v })}
                trackColor={{ true: colors.primary }}
              />
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t.records}</Text>
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 14 }}>
              {`CONS-1 • ${t.consultation} (Current Month)`}
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t.smsReminder}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              placeholder={t.reminderPlaceholder}
              placeholderTextColor={colors.muted}
              value={smsNumber}
              onChangeText={setSmsNumber}
              keyboardType="phone-pad"
            />
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.darkSurface }]}
              onPress={() => void handleReminder()}
              disabled={sendingSms}
            >
              <Ionicons name="send" size={16} color="#FFFFFF" />
              <Text style={styles.btnText}>{sendingSms ? 'Sending...' : t.sendReminder}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  heading: { fontSize: 24, fontWeight: '900' },
  sub: { fontSize: 12, marginTop: 2 },
  logoutPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  card: { borderRadius: 24, padding: 18, borderWidth: 1, marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '900', marginBottom: 10 },
  label: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, marginBottom: 12 },
  langRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  langBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1 },
  switchLabel: { fontSize: 14, fontWeight: '600' },
  btn: { marginTop: 6, borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
